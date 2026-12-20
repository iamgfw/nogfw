import React from "react";
import {AbsoluteFill, Audio, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from "remotion";

export const FPS = 25;
export const Y = "#ffd23f";
export const W = "#f5f2e8";
export const DIM = "#9fb3c8";
export const RED = "#ff4d4d";
export const FONT = "WenYuan, sans-serif";

export const TIMING: Record<number, {starts: number[]; card: number; total: number; frames: number}> = {
  1: {starts: [0.5, 2.309, 6.208, 10.838, 14.214], card: 18.454, total: 21.054, frames: 527},
  2: {starts: [0.5, 2.257, 5.215, 10.08, 11.968], card: 15.842, total: 18.442, frames: 462},
  3: {starts: [0.5, 3.145, 7.906, 11.7], card: 15.104, total: 17.704, frames: 443},
  4: {starts: [0.5, 2.022, 7.07, 10.681, 13.692], card: 17.436, total: 20.036, frames: 501},
};

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
// progress 0..1 between t0 and t1 seconds
export const prog = (frame: number, t0: number, t1: number) =>
  clamp01((frame / FPS - t0) / (t1 - t0));
export const ease = (v: number) => 1 - Math.pow(1 - v, 3);
export const pop = (frame: number, t0: number, dur = 0.35) => {
  const p = prog(frame, t0, t0 + dur);
  return p <= 0 ? 0 : ease(p) + Math.sin(p * Math.PI) * 0.12 * (1 - p);
};

export const Bg: React.FC<{dark?: number}> = ({dark = 0}) => {
  const frame = useCurrentFrame();
  const drift = (frame / FPS) * 6;
  return (
    <AbsoluteFill style={{background: "#070b12", overflow: "hidden"}}>
      <div style={{position: "absolute", inset: -80, background:
        "radial-gradient(ellipse 900px 700px at 30% 22%, rgba(38,64,96,.55), transparent 65%)," +
        "radial-gradient(ellipse 800px 900px at 78% 82%, rgba(24,44,70,.5), transparent 65%)," +
        "linear-gradient(180deg,#0a111d 0%,#070b12 55%,#05080e 100%)"}} />
      <div style={{position: "absolute", inset: -120,
        backgroundImage: "linear-gradient(rgba(120,160,200,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(120,160,200,.07) 1px, transparent 1px)",
        backgroundSize: "90px 90px", transform: `translateY(${drift % 90}px)`}} />
      {Array.from({length: 42}).map((_, i) => {
        const x = (i * 263) % 1080, y = (i * 389) % 1440;
        const tw = 0.25 + 0.55 * Math.abs(Math.sin(frame / 18 + i * 1.7));
        return <div key={i} style={{position: "absolute", left: x, top: y, width: 3, height: 3,
          borderRadius: 2, background: "#cfe4ff", opacity: tw * 0.5}} />;
      })}
      <div style={{position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 46%, transparent 52%, rgba(0,0,0,.55) 100%)"}} />
      {dark > 0 && <AbsoluteFill style={{background: "#000", opacity: dark}} />}
    </AbsoluteFill>
  );
};

export const BigText: React.FC<{
  t0: number; until?: number; size?: number; top?: number; children: React.ReactNode;
}> = ({t0, until, size = 76, top = 150, children}) => {
  const frame = useCurrentFrame();
  const p = ease(prog(frame, t0, t0 + 0.32));
  const out = until ? 1 - prog(frame, until - 0.22, until) : 1;
  if (p <= 0 || out <= 0) return null;
  return (
    <div style={{position: "absolute", left: 70, right: 150, top, textAlign: "center",
      fontFamily: FONT, fontSize: size, lineHeight: 1.28, color: W, fontWeight: 700,
      opacity: p * out, transform: `translateY(${(1 - p) * 26}px)`,
      textShadow: "0 4px 24px rgba(0,0,0,.7)"}}>{children}</div>
  );
};

export const HL: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span style={{color: Y}}>{children}</span>
);

export const TypeText: React.FC<{text: string; t0: number; cps?: number; size?: number; top?: number; color?: string}> =
({text, t0, cps = 7, size = 88, top = 560, color = Y}) => {
  const frame = useCurrentFrame();
  const n = Math.floor((frame / FPS - t0) * cps);
  if (n < 0) return null;
  const shown = text.slice(0, Math.min(text.length, n));
  const blink = Math.floor(frame / 8) % 2 === 0;
  return (
    <div style={{position: "absolute", left: 60, right: 140, top, textAlign: "center",
      fontFamily: FONT, fontSize: size, fontWeight: 700, color, lineHeight: 1.3,
      textShadow: "0 4px 28px rgba(0,0,0,.8)"}}>
      {shown}<span style={{opacity: blink ? 1 : 0}}>|</span>
    </div>
  );
};

export const Ladder: React.FC<{x: number; y: number; h: number; rungs: number; color?: string; opacity?: number; tilt?: number}> =
({x, y, h, rungs, color = Y, opacity = 1, tilt = 0}) => (
  <svg width={150} height={h + 20} style={{position: "absolute", left: x, top: y, opacity,
    transform: `rotate(${tilt}deg)`, transformOrigin: "50% 100%", overflow: "visible"}}>
    <line x1={28} y1={h} x2={48} y2={6} stroke={color} strokeWidth={11} strokeLinecap="round" />
    <line x1={122} y1={h} x2={102} y2={6} stroke={color} strokeWidth={11} strokeLinecap="round" />
    {Array.from({length: rungs}).map((_, i) => {
      const t = rungs === 1 ? 0.5 : i / (rungs - 1);
      const yy = h - 14 - t * (h - 34);
      const lx = 28 + (48 - 28) * (1 - yy / h), rx = 122 + (102 - 122) * (1 - yy / h);
      return <line key={i} x1={lx} y1={yy} x2={rx} y2={yy} stroke={color} strokeWidth={9} strokeLinecap="round" />;
    })}
  </svg>
);

export const BrickWall: React.FC<{rows: number; t0: number; top?: number; opacity?: number}> =
({rows, t0, top = 760, opacity = 1}) => {
  const frame = useCurrentFrame();
  const bw = 196, bh = 74;
  return (
    <div style={{position: "absolute", left: 46, top, opacity}}>
      {Array.from({length: rows}).map((_, r) => (
        <div key={r} style={{display: "flex", marginLeft: r % 2 ? -bw / 2 : 0}}>
          {Array.from({length: 6}).map((_, c) => {
            const idx = r * 6 + c;
            const p = ease(prog(frame, t0 + idx * 0.055, t0 + idx * 0.055 + 0.3));
            return <div key={c} style={{width: bw - 8, height: bh - 8, margin: 4, borderRadius: 8,
              background: `linear-gradient(180deg, ${r % 2 ? "#3d4c63" : "#46586f"}, #26334a)`,
              border: "2px solid rgba(160,190,225,.35)",
              opacity: p, transform: `translateY(${(1 - p) * -46}px) scale(${0.7 + 0.3 * p})`}} />;
          })}
        </div>
      ))}
    </div>
  );
};

export const NumberCard: React.FC<{code: string; t0: number; until?: number; sub?: string}> =
({code, t0, until, sub}) => {
  const frame = useCurrentFrame();
  const p = pop(frame, t0, 0.3);
  const out = until ? 1 - prog(frame, until - 0.18, until) : 1;
  if (p <= 0 || out <= 0) return null;
  return (
    <AbsoluteFill style={{alignItems: "center", justifyContent: "center", opacity: out}}>
      <div style={{fontFamily: FONT, fontSize: 118, fontWeight: 700, color: Y, letterSpacing: 6,
        transform: `scale(${0.82 + 0.18 * p})`, textShadow: "0 0 44px rgba(255,210,63,.45)"}}>{code}</div>
      {sub && <div style={{fontFamily: FONT, fontSize: 40, color: DIM, marginTop: 26, opacity: ease(prog(frame, t0 + 0.35, t0 + 0.7))}}>{sub}</div>}
    </AbsoluteFill>
  );
};

export const AudioTrack: React.FC<{ep: number; lines: number; sfx?: {at: number; src: string; vol?: number}[]}> =
({ep, lines, sfx = []}) => {
  const {durationInFrames} = useVideoConfig();
  const t = TIMING[ep];
  return (
    <>
      <Audio src={staticFile(`bgm${ep}.mp3`)} loop volume={(f) =>
        0.17 * clamp01(f / 12) * clamp01((durationInFrames - f) / 38)} />
      {Array.from({length: lines}).map((_, i) => (
        <Sequence key={i} from={Math.round(t.starts[i] * FPS)}>
          <Audio src={staticFile(`voice/e${ep}-${i + 1}.mp3`)} volume={0.78} />
        </Sequence>
      ))}
      {sfx.map((s, i) => (
        <Sequence key={`s${i}`} from={Math.round(s.at * FPS)}>
          <Audio src={staticFile(s.src)} volume={s.vol ?? 0.32} />
        </Sequence>
      ))}
    </>
  );
};

export const LogoImg: React.FC<{src: string; style?: React.CSSProperties}> = ({src, style}) => (
  <Img src={staticFile(src)} style={style} />
);
