#!/usr/bin/env python3
"""检查：规格 + 黑帧/冻结/静音(含亚秒孔洞)/响度，输出 JSON。

对应自审清单的程序化部分：
- blackdetect / freezedetect / silencedetect 全片跑
- 音频孔洞高敏扫描：35ms 级亚秒孔洞单独一档
- ebur128 集成响度与真峰值（-14 LUFS、真峰值 <= -1 dB）
放行标准：无阻断项才放行。阻断判定见 evaluate()，阈值可调。
注意一拍二：唯一画面 12fps、每帧保持 2 帧，冻结检测时长阈值
必须 >> 1/12s，否则会把定格纪律误报为冻结（默认 2.0s）。
"""
import argparse
import json
import re
import subprocess
import sys


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    out = run(["ffprobe", "-v", "quiet", "-print_format", "json",
               "-show_format", "-show_streams", path])
    if out.returncode != 0:
        raise RuntimeError(f"ffprobe 失败: {out.stderr.strip()}")
    data = json.loads(out.stdout)
    video = next((s for s in data["streams"] if s["codec_type"] == "video"), {})
    audio = next((s for s in data["streams"] if s["codec_type"] == "audio"), {})
    fps = 0.0
    rate = video.get("avg_frame_rate", "0/1")
    num, _, den = rate.partition("/")
    if float(den or 1):
        fps = float(num) / float(den or 1)
    return {
        "duration_s": round(float(data["format"].get("duration", 0)), 3),
        "width": video.get("width"),
        "height": video.get("height"),
        "fps": round(fps, 3),
        "video_codec": video.get("codec_name"),
        "audio_codec": audio.get("codec_name"),
        "sample_rate": audio.get("sample_rate"),
        "size_bytes": int(data["format"].get("size", 0)),
    }


def ffmpeg_filter_log(path, vf=None, af=None):
    cmd = ["ffmpeg", "-i", path]
    if vf:
        cmd += ["-vf", vf]
    if af:
        cmd += ["-af", af]
    cmd += ["-f", "null", "-"]
    return run(cmd).stderr


def parse_segments(log, start_key, end_key, dur_key):
    segs, cur = [], {}
    for line in log.splitlines():
        m = re.search(rf"{start_key}:\s*([\d.]+)", line)
        if m:
            cur = {"start": float(m.group(1))}
        m = re.search(rf"{end_key}:\s*([\d.]+)", line)
        if m and cur:
            cur["end"] = float(m.group(1))
        m = re.search(rf"{dur_key}:\s*([\d.]+)", line)
        if m and cur:
            cur["duration"] = round(float(m.group(1)), 3)
            segs.append(cur)
            cur = {}
    return segs


def loudness(path):
    log = ffmpeg_filter_log(path, af="ebur128=peak=true")
    summary = log.rsplit("Summary:", 1)[-1]
    def grab(pattern):
        m = re.search(pattern, summary)
        return float(m.group(1)) if m else None
    return {
        "integrated_lufs": grab(r"I:\s*(-?[\d.]+)\s*LUFS"),
        "true_peak_dbtp": grab(r"Peak:\s*(-?[\d.]+)\s*dBFS"),
        "lra_lu": grab(r"LRA:\s*([\d.]+)\s*LU"),
    }


def evaluate(spec, checks, args):
    """阻断项判定。返回 (blocking, warnings) 两个字符串列表。"""
    blocking, warnings = [], []
    if args.expect_width and spec["width"] != args.expect_width:
        blocking.append(f"宽度 {spec['width']} != 期望 {args.expect_width}")
    if args.expect_height and spec["height"] != args.expect_height:
        blocking.append(f"高度 {spec['height']} != 期望 {args.expect_height}")
    if args.expect_fps and abs(spec["fps"] - args.expect_fps) > 0.1:
        blocking.append(f"帧率 {spec['fps']} != 期望 {args.expect_fps}")
    if args.expect_duration and abs(spec["duration_s"] - args.expect_duration) > 0.25:
        blocking.append(
            f"时长 {spec['duration_s']}s != 期望 {args.expect_duration}s")
    for seg in checks["black_segments"]:
        if seg["duration"] > 0.5:
            blocking.append(f"黑帧段 {seg['start']:.2f}s 起 {seg['duration']}s")
    for seg in checks["freeze_segments"]:
        if seg["duration"] > 2.5:
            blocking.append(f"冻结段 {seg['start']:.2f}s 起 {seg['duration']}s")
    for seg in checks["silence_segments"]:
        if seg["duration"] > 1.0:
            blocking.append(f"静音段 {seg['start']:.2f}s 起 {seg['duration']}s")
    holes = [s for s in checks["audio_holes"] if s["duration"] >= 0.035]
    if holes:
        warnings.append(f"亚秒音频孔洞 {len(holes)} 处（逐条判定是否设计留白）")
    loud = checks["loudness"]
    if loud["integrated_lufs"] is not None and \
            abs(loud["integrated_lufs"] - (-14.0)) > 1.5:
        blocking.append(f"集成响度 {loud['integrated_lufs']} LUFS 偏离 -14±1.5")
    if loud["true_peak_dbtp"] is not None and loud["true_peak_dbtp"] > -1.0:
        blocking.append(f"真峰值 {loud['true_peak_dbtp']} dBTP > -1")
    return blocking, warnings


def main():
    ap = argparse.ArgumentParser(description="视频 QC（JSON 报告）")
    ap.add_argument("video")
    ap.add_argument("--out", default="", help="报告 JSON 输出路径（缺省只打 stdout）")
    ap.add_argument("--expect-width", type=int, default=0)
    ap.add_argument("--expect-height", type=int, default=0)
    ap.add_argument("--expect-fps", type=float, default=0)
    ap.add_argument("--expect-duration", type=float, default=0)
    args = ap.parse_args()

    spec = probe(args.video)
    black_log = ffmpeg_filter_log(
        args.video, vf="blackdetect=d=0.1:pix_th=0.10")
    freeze_log = ffmpeg_filter_log(
        args.video, vf="freezedetect=n=-60dB:d=2.0")
    silence_log = ffmpeg_filter_log(
        args.video, af="silencedetect=noise=-50dB:d=0.5")
    hole_log = ffmpeg_filter_log(
        args.video, af="silencedetect=noise=-45dB:d=0.035")
    checks = {
        "black_segments": parse_segments(
            black_log, "black_start", "black_end", "black_duration"),
        "freeze_segments": parse_segments(
            freeze_log, "freeze_start", "freeze_end", "freeze_duration"),
        "silence_segments": parse_segments(
            silence_log, "silence_start", "silence_end", "silence_duration"),
        "audio_holes": parse_segments(
            hole_log, "silence_start", "silence_end", "silence_duration"),
        "loudness": loudness(args.video),
    }
    blocking, warnings = evaluate(spec, checks, args)
    report = {
        "video": args.video,
        "spec": spec,
        "checks": checks,
        "blocking": blocking,
        "warnings": warnings,
        "pass": not blocking,
    }
    text = json.dumps(report, ensure_ascii=False, indent=2)
    print(text)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(text + "\n")
    sys.exit(0 if report["pass"] else 1)


if __name__ == "__main__":
    main()
