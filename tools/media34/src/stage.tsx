// 底层：配色、子弹时间（变速 + 3D 舞台）、AF 对焦框、居中代号翻牌、警告
import React from 'react';
import {AbsoluteFill, interpolate} from 'remotion';
import {useF} from './time';

export const C = {white: '#cbdbe3', yellow: '#e8c547', red: '#e0242c', redHi: '#ff5a5a', dim: '#3b4a5c', panel: 'rgba(8,18,34,0.82)', ink: '#10161f'};
export const MONO = "Menlo, 'Roboto Mono', monospace";
export const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const lerp = (f: number, a: number[], b: number[]) => interpolate(f, a, b, cl);
export const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

// 子弹时间：按 [帧, 速度] 关键点积分出"内容时间"（帧），速度 1 = 正常，0.05 = 冻结
export const ctime = (f: number, keys: [number, number][]) => {
  let t = 0;
  for (let i = 0; i < f; i++) t += lerp(i, keys.map((k) => k[0]), keys.map((k) => k[1]));
  return t;
};

// 3D 舞台：摄像机绕中心旋转；子元素用 <L z> 放在不同纵深，旋转时产生视差
export const Stage: React.FC<{rx?: number; ry?: number; rz?: number; z?: number; s?: number; children: React.ReactNode}> = ({rx = 0, ry = 0, rz = 0, z = 0, s = 1, children}) => (
  <AbsoluteFill style={{perspective: 1500, perspectiveOrigin: '50% 50%'}}>
    <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d',
      transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`}}>{children}</div>
  </AbsoluteFill>
);
export const L: React.FC<{x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number; o?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o = 1, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: o, transformStyle: 'preserve-3d',
    transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`, ...style}}>{children}</div>
);

// AF 对焦框：t0 开始搜索（白色虚线框偏移、放大、来回找），t1 合焦（黄色四角落定 + 白闪 + 标签）
// red：合焦后第几帧转红（可选）
export const AF: React.FC<{x: number; y: number; w: number; h: number; t0: number; t1: number; label?: string; red?: number; seed?: number; f?: number}> = ({x, y, w, h, t0, t1, label, red, seed = 1, f: fo}) => {
  const f = fo ?? useF();
  if (f < t0) return null;
  const p = Math.min(1, (f - t0) / Math.max(1, t1 - t0));
  const locked = f >= t1;
  const isRed = red !== undefined && f >= t1 + red;
  const col = isRed ? C.red : C.yellow;
  const k = Math.min(14, w / 4, h / 2.5);
  if (!locked) {
    const d = (1 - p) * 60, ph = (f - t0) * 1.3 + seed;
    const sc = 1.45 - 0.4 * p;
    return <div style={{position: 'absolute', left: x + Math.cos(ph) * d - (w * (sc - 1)) / 2, top: y + Math.sin(ph * 0.7) * d * 0.6 - (h * (sc - 1)) / 2,
      width: w * sc, height: h * sc, border: `2px dashed ${C.white}`, opacity: 0.55 + 0.3 * Math.sin(f * 2.1)}} />;
  }
  const g = f - t1, s = lerp(g, [0, 3], [1.18, 1]);
  const flash = g < 2;
  const corner = (st: React.CSSProperties) => <div style={{position: 'absolute', width: k, height: k, borderColor: flash ? '#fff' : col, borderStyle: 'solid', borderWidth: 0, ...st}} />;
  const tag = label ? label.slice(0, Math.ceil(g * 2.5)) : '';
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `scale(${s})`}}>
      {corner({left: 0, top: 0, borderLeftWidth: 3, borderTopWidth: 3})}
      {corner({right: 0, top: 0, borderRightWidth: 3, borderTopWidth: 3})}
      {corner({left: 0, bottom: 0, borderLeftWidth: 3, borderBottomWidth: 3})}
      {corner({right: 0, bottom: 0, borderRightWidth: 3, borderBottomWidth: 3})}
      <div style={{position: 'absolute', left: w / 2 - 3, top: h / 2 - 3, width: 6, height: 6, borderRadius: 3, background: col}} />
      {tag && <div style={{position: 'absolute', left: -1, top: -30, background: col, color: isRed ? '#fff' : '#050c1b', fontFamily: MONO, fontSize: 18,
        fontWeight: 700, padding: '2px 8px', whiteSpace: 'nowrap', letterSpacing: 1}}>{tag}</div>}
    </div>
  );
};

// 居中代号翻牌（分体翻页）：seq = [[翻到的帧, 代号]]；color 决定发光色
export const CodeFlip: React.FC<{seq: [number, string][]; color: string; glow: number; fade?: [number, number]}> = ({seq, color, glow, fade}) => {
  const f = useF();
  let i = 0;
  seq.forEach(([at], j) => { if (f >= at) i = j; });
  const [at, cur] = seq[i];
  const prev = i > 0 ? seq[i - 1][1] : cur;
  const g = f - at, flipping = i > 0 && g < 4;
  const op = fade ? lerp(f, [fade[0], fade[1]], [1, 0]) : 1;
  const W = 340, H = 150, num = (n: string, half: 'top' | 'bot', rot = 0) => (
    <div style={{position: 'absolute', left: 0, width: W, height: H / 2, top: half === 'top' ? 0 : H / 2, overflow: 'hidden', background: '#060d18',
      transformOrigin: half === 'top' ? '50% 100%' : '50% 0%', transform: `perspective(600px) rotateX(${rot}deg)`, backfaceVisibility: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, width: W, top: half === 'top' ? 0 : -H / 2, height: H, display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: MONO, fontSize: 108, fontWeight: 700, letterSpacing: 6, color: color === C.red ? C.redHi : color}}>{n}</div>
    </div>
  );
  if (op <= 0) return null;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: op}}>
      <div style={{position: 'relative', width: W, height: H + 40, filter: `drop-shadow(0 0 ${8 + 22 * glow}px ${color}) drop-shadow(0 0 ${40 * glow}px ${color})`}}>
        <div style={{fontFamily: MONO, fontSize: 20, letterSpacing: 10, color: C.white, textAlign: 'center', height: 40}}>SYSTEM</div>
        <div style={{position: 'relative', width: W, height: H, border: `3px solid ${color}`, background: '#060d18'}}>
          {num(cur, 'top', 0)}{num(flipping ? prev : cur, 'bot', 0)}
          {flipping && g < 2 && num(prev, 'top', lerp(g, [0, 2], [0, -90]))}
          {flipping && g >= 2 && num(cur, 'bot', lerp(g, [2, 4], [90, 0]))}
          <div style={{position: 'absolute', left: 0, top: H / 2 - 1, width: W, height: 3, background: '#000'}} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Warn: React.FC<{x: number; y: number; at: number}> = ({x, y, at}) => {
  const f = useF();
  if (f < at) return null;
  const blink = (f - at) % 10 < 7 ? 1 : 0.35;
  return (
    <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 10, opacity: blink, transform: `scale(${lerp(f - at, [0, 3], [1.3, 1])})`}}>
      <svg width="46" height="40"><path d="M23,2L44,38H2Z" fill={C.red} /><text x="23" y="34" fill="#fff" fontSize="26" fontWeight="700" textAnchor="middle" fontFamily="Arial">!</text></svg>
      <div style={{background: C.red, color: '#fff', fontFamily: MONO, fontSize: 24, fontWeight: 700, padding: '3px 12px', letterSpacing: 3}}>WARNING</div>
    </div>
  );
};
