// 场景 09–16
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useF} from './time';
import {AF, C, CodeFlip, L, MONO, Stage, ctime, lerp} from './stage';
import {RH, Row, WSWindow, genRow} from './ws';
import {Shake, Shatter} from './fx';
import {BLACK_AT, FINAL_FLIPS, RED_HOLD, type Shot} from './shots';

// RST 场景的包列表：第 9、13 行是 [RST, ACK]（深红）
const R9 = (i: number): Row => i === 9 ? {k: 'RST', src: '192.0.2.36', dst: '203.0.113.44', proto: 'TCP', len: 74, info: '60522 → 443 [RST, ACK] Seq=931 Ack=2429 Win=0 Len=0'}
  : i === 13 ? {k: 'RST', src: '192.0.2.36', dst: '203.0.113.44', proto: 'TCP', len: 74, info: '60533 → 443 [RST, ACK] Seq=1 Ack=1 Win=0 Len=0'}
  : i === 8 ? {k: 'FIN', src: '203.0.113.44', dst: '192.0.2.36', proto: 'TCP', len: 74, info: '443 → 60522 [FIN, ACK] Seq=2428 Ack=931'}
  : i === 11 ? {k: 'TCP', src: '211.94.161.7', dst: '192.0.2.36', proto: 'TLSv1.2', len: 660, info: 'Application Data'} : genRow(9)(i);
const RSTWin: React.FC<{scroll: number; children?: React.ReactNode}> = ({scroll, children}) => (
  <AbsoluteFill><L x={80} y={150}><WSWindow rows={15} rowAt={R9} scroll={scroll} filter="tcp.flags.reset == 1 || tls" no0={4630}>{children}</WSWindow></L></AbsoluteFill>
);

export const S09: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const scroll = lerp(f, [0, 10], [0, 3]); // RST 行滑到第 6 行
  const p = lerp(f, [22, 27, 40, 52], [0, 1, 1, 0]), flash = lerp(f, [22, 23, 27], [0, 0.95, 0]);
  return (
    <Shake at={[22]}>
      <Shatter p={p} flash={flash}>
        <RSTWin scroll={scroll}><AF x={820} y={(9 - 3) * RH} w={500} h={RH} t0={s.af[0][0]} t1={s.af[0][1]} label="RST ①" red={0} /></RSTWin>
      </Shatter>
    </Shake>
  );
};

export const S10: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const p = f < 16 ? 0 : lerp(f, [16, 24], [0, 1.25]) + Math.max(0, f - 24) * 0.004; // 炸开后冻结，极慢漂移
  const flash = lerp(f, [16, 17, 21], [0, 0.95, 0]);
  return (
    <Shake at={[16]}>
      <Stage ry={lerp(f, [24, 70], [0, -30])} rx={lerp(f, [24, 70], [0, 8])}>
        <Shatter p={p} flash={flash}>
          <RSTWin scroll={7}><AF x={820} y={(13 - 7) * RH} w={500} h={RH} t0={s.af[0][0]} t1={s.af[0][1]} label="RST ②" red={0} /></RSTWin>
        </Shatter>
      </Stage>
    </Shake>
  );
};

// 数据流背景：横向流线 + 移动的包
const Streams: React.FC<{t: number; n?: number; hi?: number}> = ({t, n = 18, hi}) => (
  <AbsoluteFill>
    {Array.from({length: n}, (_, i) => {
      const y = 60 + i * (960 / n), sp = 6 + (i * 7) % 11;
      return (
        <div key={i} style={{position: 'absolute', left: 0, top: y, width: 1440, height: i === hi ? 3 : 1, background: i === hi ? C.yellow : C.dim, opacity: i === hi ? 1 : 0.6}}>
          {Array.from({length: 4}, (_, k) => <div key={k} style={{position: 'absolute', top: -5, left: ((t * sp + k * 420 + i * 137) % 1720) - 140, width: 90, height: 11, borderRadius: 6, background: i === hi ? C.yellow : '#7f93a8', opacity: 0.7}} />)}
          {i % 4 === 1 && <div style={{position: 'absolute', top: -26, left: (i * 211) % 1200, fontFamily: MONO, fontSize: 16, color: C.white, opacity: 0.35}}>17 03 03 00 {40 + i}</div>}
        </div>
      );
    })}
  </AbsoluteFill>
);

// 11：I/O Graph —— RST 之后流量出现突发尖峰；子弹时间定格后环绕，AF 锁定尖峰（替换原抛鞋镜头）
const IO = Array.from({length: 120}, (_, i) => 18 + 10 * Math.sin(i * 0.31) + 6 * Math.sin(i * 1.7) + (i > 70 && i < 78 ? [40, 120, 260, 300, 210, 110, 60, 30][i - 70] : 0));
export const S11: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const ct = ctime(f, [[0, 1], [22, 0.04], [80, 0.04]]);
  const n = Math.min(120, Math.floor(60 + ct * 2.6)), W = 1120, H = 520, sx = W / 119, sy = (v: number) => H - 30 - v * 1.5;
  const path = IO.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${(i * sx).toFixed(1)},${sy(v).toFixed(1)}`).join('');
  const pk = 73;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 0.3}}><Streams t={ct} /></AbsoluteFill>
      <Stage ry={lerp(f, [20, 80], [0, -32])} rx={lerp(f, [20, 80], [4, 12])} z={lerp(f, [0, 80], [0, 140])}>
        <L x={70} y={190}>
          <div style={{position: 'relative', width: W + 60, height: H + 110, background: 'rgba(255,255,255,0.55)', fontFamily: MONO, boxShadow: '0 30px 80px rgba(0,0,0,0.55)'}}>
            <div style={{height: 34, lineHeight: '34px', paddingLeft: 14, background: 'rgba(240,240,240,0.86)', fontSize: 16, color: '#10161f'}}>Wireshark · I/O Graphs · wireshark_Ethernet0.pcapng</div>
            <div style={{position: 'absolute', left: 30, top: 50}}>
              <svg width={W} height={H}>
                {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M0,${sy(k * 80)}H${W}`} stroke="rgba(0,0,0,0.15)" />)}
                <path d={`${path}L${((n - 1) * sx).toFixed(1)},${H - 30}L0,${H - 30}Z`} fill="rgba(31,95,191,0.15)" />
                <path d={path} stroke="#1f5fbf" strokeWidth={3} fill="none" />
                <text x={6} y={18} fontSize={16} fill="#10161f">Packets/s</text>
              </svg>
              {n > pk && <AF x={pk * sx - 70} y={sy(300) - 20} w={140} h={H - 30 - sy(300) + 20} t0={s.af[0][0]} t1={s.af[0][1]} label="BURST · RST" red={0} />}
            </div>
            <div style={{position: 'absolute', left: 30, bottom: 14, fontSize: 16, color: '#10161f'}}>All Packets ☑　　TCP Errors ☑　　Interval: 100 ms</div>
          </div>
        </L>
      </Stage>
    </AbsoluteFill>
  );
};

const card = (lines: string[], w: number) => (
  <div style={{position: 'relative', width: w, background: 'rgba(255,255,255,0.55)', fontFamily: MONO, fontSize: 30, color: '#10161f', padding: '14px 18px', boxShadow: '0 30px 80px rgba(0,0,0,0.5)'}}>
    {lines.map((t, i) => <div key={i} style={{height: 50, lineHeight: '50px', whiteSpace: 'pre'}}>{t}</div>)}
  </div>
);
export const S13: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  return (
    <Stage ry={14 * Math.sin((f / 60) * Math.PI * 2)} rx={4} z={lerp(f, [0, 60], [0, 120])}>
      <L x={40} y={170} z={-120} ry={16}>{card(['› Transport Layer Security', '  Handshake Protocol: Client Hello', '  Extension: server_name', '    Server Name: cert.org.cn'], 700)}</L>
      <L x={500} y={430} z={80} ry={-12}>
        {card(['› Certificate (commonName=api.example.com)', '  version: v3 (2)', '  subject: rdnSequence (1)', '    id-at-commonName=api.example.com', '  issuer: rdnSequence (1)', '    id-at-commonName=R11'], 900)}
        <AF x={18 + 18.06 * 21} y={14 + 3 * 50 + 4} w={18.06 * 15 + 10} h={42} t0={s.af[0][0]} t1={s.af[0][1]} label="CN" />
        <AF x={18 + 18.06 * 21} y={14 + 5 * 50 + 4} w={18.06 * 3 + 16} h={42} t0={s.af[1][0]} t1={s.af[1][1]} label="ISSUER" seed={6} />
      </L>
      {f >= s.af[0][1] && <L x={0} y={0} z={-20}><svg width="1440" height="1080"><path d="M700,380C760,420,720,470,780,500" stroke={C.yellow} strokeWidth={3} strokeDasharray="10 8" fill="none" opacity={lerp(f, [s.af[0][1], s.af[0][1] + 6], [0, 1])} /></svg></L>}
    </Stage>
  );
};

export const S14: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const sc = f * 0.35, first = Math.floor(sc), off = (sc - first) * 36;
  const blob = (i: number) => Array.from({length: 46}, (_, j) => String.fromCharCode(((i * 29 + j * 13) % 90) + 36)).join('').replace(/[<>&]/g, '.');
  return (
    <Stage rx={6} ry={lerp(f, [0, 65], [-12, 10])} z={lerp(f, [0, 65], [0, 130])}>
      <L x={90} y={110}>
        <div style={{position: 'relative', width: 1260, height: 820, background: 'rgba(255,255,255,0.55)', fontFamily: MONO, overflow: 'hidden', boxShadow: '0 30px 80px rgba(0,0,0,0.55)'}}>
          <div style={{height: 34, lineHeight: '34px', paddingLeft: 14, background: 'rgba(240,240,240,0.86)', fontSize: 16, color: '#10161f'}}>Wireshark · Follow TLS Stream (tcp.stream eq 7) · wireshark_Ethernet0.pcapng</div>
          <div style={{position: 'absolute', top: 44 - off, left: 10, right: 10}}>
            {Array.from({length: 20}, (_, j) => { const i = first + j, cli = i % 3 !== 2;
              return <div key={i} style={{height: 34, marginBottom: 2, lineHeight: '34px', fontSize: 20, paddingLeft: 8, whiteSpace: 'pre', background: cli ? 'rgba(251,237,237,0.75)' : 'rgba(237,237,251,0.75)', color: cli ? '#7f0000' : '#00007f'}}>{blob(i)}  17 03 03 00 {40 + (i % 50)}</div>; })}
          </div>
          <div style={{position: 'absolute', left: 0, bottom: 0, width: '100%', height: 64, background: 'rgba(240,240,240,0.9)', fontSize: 18, color: '#10161f', lineHeight: '64px', paddingLeft: 16}}>
            Entire conversation (48 kB) ▾　　Show data as ASCII ▾　　<span style={{position: 'relative', border: '1px solid #888', padding: '4px 10px'}}>Stream 7<AF x={-8} y={10} w={110} h={44} t0={s.af[0][0]} t1={s.af[0][1]} label="STREAM 7" /></span>
          </div>
        </div>
      </L>
    </Stage>
  );
};

export const S15: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const t = ctime(f, [[0, 0.05], [8, 0.05], [30, 1], [55, 1]]) * 2.5;
  return (
    <Stage s={lerp(f, [0, 55], [2.3, 0.9])} rz={lerp(f, [0, 55], [-2, -8])} ry={lerp(f, [0, 55], [0, 14])}>
      <Streams t={t} n={36} hi={18} />
      <L x={90} y={60 + 18 * (960 / 36) - 24}><AF x={0} y={0} w={1260} h={48} t0={s.af[0][0]} t1={s.af[0][1]} label="FLOW · PROFILED" /></L>
    </Stage>
  );
};

// 16：系统代号只在这一镜，画面正中从 001 连续翻到 009；005 停顿并发红光，009 卡配乐最重一击发黄光，随后黑场
export const S16: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const redOn = f >= RED_HOLD[0] && f < RED_HOLD[1];
  const Y = FINAL_FLIPS[FINAL_FLIPS.length - 1][0]; // 009 翻到的帧
  const color = redOn ? C.red : f >= Y ? C.yellow : C.white;
  const glow = redOn ? 0.75 + 0.25 * Math.sin((f - RED_HOLD[0]) * 0.5) : f >= Y ? lerp(f, [Y, Y + 6], [0.4, 1]) : 0.15;
  if (f >= BLACK_AT) return <AbsoluteFill style={{background: '#000'}} />;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 0.35}}><Streams t={f * 0.6} n={24} /></AbsoluteFill>
      {redOn && <AbsoluteFill style={{background: 'radial-gradient(circle at center, rgba(224,36,44,0.22) 0%, rgba(0,0,0,0) 45%)'}} />}
      <CodeFlip seq={FINAL_FLIPS} color={color} glow={glow} />
    </AbsoluteFill>
  );
};
