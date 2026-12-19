// 背景层（卫星图交叉淡化）、整体调色、震屏、碎屏
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {lerp, rngOf} from './util';
import {useF} from './time';
import {TOTAL} from './shots';

// 29 张卫星图按截图时间排序（public/bg/00–28）。片头打字期间只用最早两张（00 → 01），打完（第 75 帧）进第 3 张，
// 其余 02–28 均分到片尾；每次切换从切点起交叉淡化 XF 帧；全片缓慢推近
const N = 29, XF = 15, TYPED = 75;
const BOUNDS = [0, 38, ...Array.from({length: N - 2}, (_, k) => TYPED + (k * (TOTAL - TYPED)) / (N - 2))]; // 第 i 张的开始帧
export const Background: React.FC = () => {
  const f = useCurrentFrame();
  let k = 0;
  BOUNDS.forEach((b, i) => { if (f >= b) k = i; });
  const into = f - BOUNDS[k];
  const layers: [number, number][] = k > 0 && into < XF ? [[k - 1, 1], [k, into / XF]] : [[k, 1]];
  const zoom = 1.04 + 0.08 * (f / TOTAL);
  return (
    <AbsoluteFill style={{background: '#02060d'}}>
      {layers.map(([i, o]) => (
        <AbsoluteFill key={i} style={{opacity: o}}>
          <Img src={staticFile(`bg/${String(i).padStart(2, '0')}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`}} />
        </AbsoluteFill>
      ))}
      {/* 压暗到约 35%，偏冷蓝 */}
      <AbsoluteFill style={{background: '#06142a', opacity: 0.62, mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{background: 'rgba(4,12,26,0.45)'}} />
    </AbsoluteFill>
  );
};

// 整体调色：降饱和、暗角、颗粒（延续 POI DNA）
export const Grade: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{filter: 'saturate(0.7) contrast(1.08)'}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.75) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.09, mixBlendMode: 'screen'}}>
        <svg width="1080" height="1440"><filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 30} /></filter>
          <rect width="1080" height="1440" filter="url(#gr)" /></svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 震屏：at 帧起 dur 帧随机位移，振幅衰减
export const Shake: React.FC<{at: number[]; dur?: number; amp?: number; children: React.ReactNode}> = ({at, dur = 6, amp = 28, children}) => {
  const f = useF();
  let dx = 0, dy = 0;
  at.forEach((a) => {
    const g = f - a;
    if (g >= 0 && g < dur) { const r = rngOf(a * 31 + g); const k = amp * (1 - g / dur); dx += (r() - 0.5) * 2 * k; dy += (r() - 0.5) * 2 * k; }
  });
  return <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px)`}}>{children}</AbsoluteFill>;
};

// 碎屏：把画面按 12 块三角形切开，at 帧白闪 + 炸开；p(f) 给出 0–1 的炸开程度（可冻结 / 复位）
const SHARDS = (() => {
  const cx = 860, cy = 470, pts: [number, number][] = [[0, 0], [450, 0], [980, 0], [1440, 0], [1440, 420], [1440, 1080], [1050, 1080], [520, 1080], [0, 1080], [0, 560]];
  const extra: [number, number][] = [[760, 0], [1440, 760], [220, 1080], [0, 250]];
  const all = [...pts, ...extra].sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
  return all.map((p, i) => [[cx, cy], p, all[(i + 1) % all.length]] as [number, number][]);
})();
export const Shatter: React.FC<{p: number; flash: number; children: React.ReactNode}> = ({p, flash, children}) => (
  <AbsoluteFill style={{transformStyle: 'preserve-3d', perspective: 1400}}>
    {SHARDS.map((tri, i) => {
      const r = rngOf(i * 13 + 7);
      const mx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3 - 860, my = (tri[0][1] + tri[1][1] + tri[2][1]) / 3 - 470;
      const d = Math.hypot(mx, my) || 1;
      const tx = (mx / d) * (120 + r() * 220) * p, ty = (my / d) * (90 + r() * 160) * p, tz = (r() * 500 - 150) * p;
      return (
        <AbsoluteFill key={i} style={{clipPath: `polygon(${tri.map(([x, y]) => `${x}px ${y}px`).join(',')})`,
          transform: `translate3d(${tx}px, ${ty}px, ${tz}px) rotateZ(${(r() - 0.5) * 30 * p}deg) rotateX(${(r() - 0.5) * 40 * p}deg)`}}>
          {children}
        </AbsoluteFill>
      );
    })}
    {p > 0.02 && <svg width="1440" height="1080" style={{position: 'absolute', opacity: Math.min(1, p * 3)}}>
      {SHARDS.map((t, i) => <path key={i} d={`M${t[0][0]},${t[0][1]}L${t[1][0]},${t[1][1]}`} stroke="#fff" strokeWidth={2} opacity={0.6} />)}</svg>}
    <AbsoluteFill style={{background: '#fff', opacity: flash}} />
  </AbsoluteFill>
);
