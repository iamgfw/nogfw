// 声轨（音频先行，画面按它的时间码切）：配乐 mus-poi-v2-40s（原曲从中间剪 22 秒）；口播 intro-voiceover-f-v1 第 4 秒进入，期间配乐压低
// 音效用 assets/audio/sfx/intro-family（Soundza 生成）：AF 对焦（motor + confirm）和子弹时间定格声
import React from 'react';
import {Audio, Sequence, interpolate, staticFile} from 'remotion';
import {FPS, SHOTS, START, TOTAL, toNew} from './shots';

const MASTER = 0.774;
const VO_AT = 4 * FPS, VO_END = VO_AT + Math.ceil(33.92 * FPS); // 口播 intro-voiceover-f-v1，33.92 秒
// 配乐：开头重击不做淡入；旁白期间压到 0.55（前后 10 帧过渡）；结尾用曲子自身的淡出，只在最后 6 帧收到 0
const music = (f: number) => MASTER * 0.85 * interpolate(f, [TOTAL - 4, TOTAL], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
  * interpolate(f, [VO_AT - 10, VO_AT, VO_END, VO_END + 15], [1, 0.55, 0.55, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
// 音效：旁白期间压到 0.7，避免盖住人声
const duck = (at: number) => (at >= VO_AT && at < VO_END ? 0.7 : 1);

const MAP: Record<string, [string[], number]> = { // id → [文件（交替使用）, 音量]
  bullet: [['sfx-bullettime-b'], 0.55],
  motor: [['sfx-af-motor-b'], 0.35], confirm: [['sfx-af-confirm-a', 'sfx-af-confirm-b'], 0.45],
};
const PRE: Record<string, number> = {}; // 峰值提前量（帧）

export const cues = () => {
  const out: {at: number; file: string; vol: number}[] = [];
  const n: Record<string, number> = {};
  const add = (at: number, id: string) => {
    if (!(id in MAP)) return; // 已删除的音效类型跳过，待重新生成替代音效
    const [files, vol] = MAP[id]; n[id] = (n[id] ?? 0) + 1;
    out.push({at: Math.max(0, at - (PRE[id] ?? 0)), file: files[n[id] % files.length], vol});
  };
  SHOTS.forEach((s, i) => {
    // af / sfx 写在原动画帧里，经 map 换算到新帧（与画面同一张映射表）
    s.af.forEach(([t0, t1]) => { add(START[i] + toNew(s, t0), 'motor'); add(START[i] + toNew(s, t1), 'confirm'); });
    s.sfx.forEach(([t, id]) => add(START[i] + toNew(s, t), id));
  });
  return out.sort((a, b) => a.at - b.at);
};

export const SoundTrack: React.FC = () => (
  <>
    <Audio src={staticFile('audio/mus-poi-v2-40s.wav')} volume={music} />
    <Sequence from={VO_AT} layout="none"><Audio src={staticFile('audio/vo-intro.mp3')} volume={MASTER * 1.15} /></Sequence>
    {cues().map((c, i) => (
      <Sequence key={i} from={c.at} durationInFrames={100} layout="none"><Audio src={staticFile(`audio/${c.file}.wav`)} volume={MASTER * c.vol * duck(c.at)} /></Sequence>
    ))}
  </>
);
