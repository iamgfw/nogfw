#!/usr/bin/env python3
"""生成入口：输入 JSON -> 逐帧生成 -> 合成 mp4。

占位实现：画面为程序化绘制的占位场景，用于打通流程与验证一拍二帧率纪律。
正式场景在此入口内按 scene.type 扩展，接口不变：输入 JSON，输出 mp4。

一拍二纪律：唯一画面 12fps，输出时间轴 24fps，每帧保持 2 帧。
"""
import argparse
import json
import math
import os
import random
import shutil
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw, ImageFont

UNIQUE_FPS = 12          # 一拍二：每秒 12 张唯一画面
TIMELINE_FPS = 24        # 输出时间轴帧率（每帧保持 2 帧）

# 粘土占位配色（骨架级，风格定版后按 channel.yaml palette 回填）
CLAY = {
    "sky": (168, 205, 220),
    "ground": (196, 164, 120),
    "brick": (178, 96, 72),
    "brick_dark": (150, 76, 56),
    "mortar": (226, 214, 196),
    "ladder": (222, 178, 92),
    "figure": (84, 110, 140),
    "skin": (232, 190, 150),
    "text": (52, 44, 38),
    "subtitle_bg": (30, 28, 26),
}


def find_font(size):
    """找一个 CJK 字体；Actions 上由 fonts-noto-cjk 提供。"""
    candidates = [
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc",
        "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
    ]
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def jitter(rng, amp=2.0):
    """粘土手工抖动：每张唯一帧带微小随机偏移（定格感来源之一）。"""
    return rng.uniform(-amp, amp)


def draw_scene(width, height, t, seg, seg_t):
    """绘制一帧占位粘土场景。t=全片时间，seg_t=段内进度 0..1。"""
    rng = random.Random(int(t * UNIQUE_FPS) * 7919)
    img = Image.new("RGB", (width, height), CLAY["sky"])
    d = ImageDraw.Draw(img, "RGBA")
    s = width / 1920.0  # 以 1080p 为基准缩放

    # 地面（微缩布景台面）
    ground_y = int(height * 0.82)
    d.rectangle([0, ground_y, width, height], fill=CLAY["ground"])
    for _ in range(60):  # 台面颗粒
        x, y = rng.uniform(0, width), rng.uniform(ground_y, height)
        r = rng.uniform(2, 6) * s
        d.ellipse([x - r, y - r, x + r, y + r], fill=(180, 148, 104, 90))

    # 粘土砖墙：随段内进度逐块垒起
    wall_x0, wall_x1 = int(width * 0.52), int(width * 0.86)
    brick_w, brick_h = int(118 * s), int(54 * s)
    rows = 9
    total_bricks = rows * max(1, (wall_x1 - wall_x0) // brick_w)
    shown = int(total_bricks * min(1.0, seg_t * 1.15))
    n = 0
    for row in range(rows):
        y1 = ground_y - row * brick_h
        offset = (brick_w // 2) if row % 2 else 0
        x = wall_x0 - offset
        while x < wall_x1 and n < shown:
            jx, jy = jitter(rng, 2.5 * s), jitter(rng, 2.0 * s)
            color = CLAY["brick"] if (row + n) % 3 else CLAY["brick_dark"]
            d.rounded_rectangle(
                [x + jx + 3 * s, y1 - brick_h + jy + 3 * s,
                 x + jx + brick_w - 3 * s, y1 + jy - 3 * s],
                radius=int(10 * s), fill=color)
            # 指纹式高光
            d.ellipse([x + jx + brick_w * 0.2, y1 - brick_h * 0.75,
                       x + jx + brick_w * 0.45, y1 - brick_h * 0.45],
                      fill=(255, 230, 210, 36))
            x += brick_w
            n += 1

    # 梯子：后半段靠上墙
    if seg_t > 0.45:
        p = min(1.0, (seg_t - 0.45) / 0.3)
        lx0 = width * (0.30 + 0.10 * p)
        top_x = wall_x0 + 30 * s
        top_y = ground_y - rows * brick_h - 10 * s
        lean = p  # 0=直立搬运，1=靠墙
        tx = lx0 + (top_x - lx0) * lean
        ty = ground_y - (ground_y - top_y) * (0.55 + 0.45 * lean)
        rail = 46 * s
        for dx in (-rail / 2, rail / 2):
            d.line([lx0 + dx, ground_y, tx + dx, ty],
                   fill=CLAY["ladder"], width=max(2, int(13 * s)))
        for i in range(1, 8):
            f = i / 8
            cx = lx0 + (tx - lx0) * f
            cy = ground_y + (ty - ground_y) * f
            d.line([cx - rail / 2, cy, cx + rail / 2, cy],
                   fill=CLAY["ladder"], width=max(2, int(10 * s)))

    # 维护者小人（粘土圆头小人，推梯姿态随帧微晃）
    bob = math.sin(t * UNIQUE_FPS * 0.9) * 4 * s
    fx, fy = width * 0.24, ground_y
    body_h, body_w = 150 * s, 86 * s
    d.rounded_rectangle([fx - body_w / 2, fy - body_h + bob,
                         fx + body_w / 2, fy + bob],
                        radius=int(34 * s), fill=CLAY["figure"])
    head_r = 52 * s
    d.ellipse([fx - head_r, fy - body_h - head_r * 1.7 + bob,
               fx + head_r, fy - body_h + head_r * 0.3 + bob],
              fill=CLAY["skin"])
    for ex in (-18 * s, 18 * s):  # 眼睛
        d.ellipse([fx + ex - 6 * s, fy - body_h - head_r * 0.95 + bob,
                   fx + ex + 6 * s, fy - body_h - head_r * 0.95 + 12 * s + bob],
                  fill=(40, 36, 32))

    # 标题字（段标题）
    title = seg.get("title", "")
    if title:
        font = find_font(int(64 * s))
        tw = d.textlength(title, font=font)
        d.text(((width - tw) / 2 + jitter(rng, 1.5 * s), height * 0.07),
               title, font=font, fill=CLAY["text"])

    # 烧录字幕（一行制，底带低透明）——L5 永远最上层
    subtitle = seg.get("subtitle", "")
    if subtitle:
        font = find_font(int(44 * s))
        tw = d.textlength(subtitle, font=font)
        pad_x, pad_y = 28 * s, 14 * s
        x0 = (width - tw) / 2 - pad_x
        y1 = height - 36 * s
        y0 = y1 - 44 * s - pad_y * 2
        d.rounded_rectangle([x0, y0, x0 + tw + pad_x * 2, y1],
                            radius=int(12 * s),
                            fill=CLAY["subtitle_bg"] + (165,))
        d.text(((width - tw) / 2, y0 + pad_y), subtitle,
               font=font, fill=(245, 240, 230))

    # 人设水印占位：左下角小圆（正式版换头像图）
    wr = 34 * s
    d.ellipse([36 * s, height - 36 * s - wr * 2, 36 * s + wr * 2,
               height - 36 * s], fill=CLAY["figure"] + (200,),
              outline=(245, 240, 230), width=max(1, int(3 * s)))
    return img


def load_input(path):
    with open(path, encoding="utf-8") as f:
        board = json.load(f)
    segments = board["segments"]
    if not segments:
        raise ValueError("segments 为空")
    for seg in segments:
        if seg["end"] <= seg["start"]:
            raise ValueError(f"段时长非法: {seg}")
    return board


def main():
    ap = argparse.ArgumentParser(description="生成入口（骨架）")
    ap.add_argument("--input", required=True, help="输入 JSON")
    ap.add_argument("--out", required=True, help="输出 mp4 路径")
    ap.add_argument("--episode", default="EP000", help="内部集号（仅日志/文件名）")
    ap.add_argument("--scene", default="all", help="只渲某场 id，默认 all")
    ap.add_argument("--width", type=int, default=1920)
    ap.add_argument("--height", type=int, default=1080)
    ap.add_argument("--audio", default="", help="口播/BGM 混音文件；缺省生成占位音床")
    ap.add_argument("--upscale2160", action="store_true",
                    help="额外产出 2160p 拉升上传版（同名 .2160p.mp4）")
    args = ap.parse_args()

    board = load_input(args.input)
    segments = board["segments"]
    if args.scene != "all":
        segments = [s for s in segments if s.get("id") == args.scene]
        if not segments:
            sys.exit(f"scene 不存在: {args.scene}")
    t0 = min(s["start"] for s in segments)
    duration = max(s["end"] for s in segments) - t0
    n_frames = int(round(duration * UNIQUE_FPS))
    print(f"[build] {args.episode} scene={args.scene} 时长={duration:.2f}s "
          f"唯一帧={n_frames} @ {UNIQUE_FPS}fps -> 时间轴 {TIMELINE_FPS}fps "
          f"{args.width}x{args.height}")

    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    tmp = tempfile.mkdtemp(prefix="nogfw-")
    try:
        for i in range(n_frames):
            t = t0 + i / UNIQUE_FPS
            seg = next((s for s in segments if s["start"] <= t < s["end"]),
                       segments[-1])
            seg_t = (t - seg["start"]) / (seg["end"] - seg["start"])
            frame = draw_scene(args.width, args.height, t, seg,
                               max(0.0, min(1.0, seg_t)))
            frame.save(os.path.join(tmp, f"frame_{i:06d}.png"))
        # 音频：有混音文件用之；否则占位音床（低音量正弦+响度归一到 -14 LUFS）
        if args.audio:
            audio_in = ["-i", args.audio]
            audio_filter = "[1:a]loudnorm=I=-14:TP=-1:LRA=11[a]"
        else:
            audio_in = ["-f", "lavfi", "-i",
                        f"sine=frequency=196:sample_rate=48000:"
                        f"duration={duration:.3f}"]
            audio_filter = ("[1:a]volume=0.25,"
                            "loudnorm=I=-14:TP=-1:LRA=11[a]")
        cmd = [
            "ffmpeg", "-y", "-framerate", str(UNIQUE_FPS),
            "-i", os.path.join(tmp, "frame_%06d.png"),
            *audio_in,
            "-filter_complex",
            f"[0:v]fps={TIMELINE_FPS},format=yuv420p[v];{audio_filter}",
            "-map", "[v]", "-map", "[a]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "18",
            "-r", str(TIMELINE_FPS),
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
            "-t", f"{duration:.3f}", "-movflags", "+faststart",
            args.out,
        ]
        subprocess.run(cmd, check=True, capture_output=True, text=True)
        print(f"[build] 完成 -> {args.out}")
        if args.upscale2160:
            up = args.out.replace(".mp4", ".2160p.mp4")
            subprocess.run(
                ["ffmpeg", "-y", "-i", args.out, "-vf",
                 "scale=3840:2160:flags=lanczos", "-c:v", "libx264",
                 "-preset", "medium", "-crf", "18", "-c:a", "copy", up],
                check=True, capture_output=True, text=True)
            print(f"[build] 2160p 拉升版 -> {up}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
