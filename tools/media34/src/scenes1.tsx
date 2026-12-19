// 场景 01–08
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useF} from './time';
import {AF, C, L, MONO, Stage, Warn, ctime, ease, lerp} from './stage';
import {RH, Row, WSWindow, genRow} from './ws';
import {rngOf} from './util';
import type {Shot} from './shots';

const CW = 13.25; // Menlo 22px 字宽
const tcpLine = (i: number) => {
  const r = rngOf(500 + i), dst = i % 9 === 7 ? '211.94.161.33' : `203.0.113.${10 + (i % 40)}`;
  return `09:41:${String(4 + Math.floor(i / 30)).padStart(2, '0')}.${String(312000 + i * 6113).slice(0, 6)} IP 192.0.2.36.${51540 + (i % 9)} > ${dst}.443: Flags [P.], seq ${1 + i * 517}:${518 + i * 517}, ack 1, win 502, length ${Math.floor(r() * 1400) + 60}`;
};
// tcpdump 终端：暗色半透明面板，scroll 为滚过的行数
export const Term: React.FC<{scroll: number; rows?: number; w?: number; hide?: number[]; fs?: number}> = ({scroll, rows = 18, w = 1560, hide = [], fs = 22}) => {
  const first = Math.floor(scroll), off = (scroll - first) * 36;
  return (
    <div style={{position: 'relative', width: w, height: rows * 36 + 60, background: 'rgba(6,14,28,0.82)', border: `1px solid ${C.dim}`, fontFamily: MONO, fontSize: fs, color: C.white, overflow: 'hidden'}}>
      <div style={{height: 40, lineHeight: '40px', paddingLeft: 18, background: 'rgba(30,44,64,0.9)', fontSize: 18, color: '#9fb3c8'}}>root@probe:~# tcpdump -i en0 -nn 'tcp port 443'</div>
      <div style={{position: 'absolute', top: 50 - off, left: 18}}>
        {Array.from({length: rows + 1}, (_, j) => <div key={j} style={{height: 36, whiteSpace: 'nowrap', opacity: hide.includes(first + j) ? 0.1 : 0.78}}>{tcpLine(first + j)}</div>)}
      </div>
    </div>
  );
};

export const S01: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const ct = ctime(f, [[0, 1], [20, 2.4], [30, 0.05], [70, 0.05]]); // 越滚越快，回车瞬间冻结
  const sc = ct * 0.45, base = Math.floor(sc) + 8;
  const pop = [0, 1, 2, 3].map((i) => ease((f - 30 - i * 3) / 12));
  return (
    <Stage ry={lerp(f, [28, 70], [0, -18])} rx={lerp(f, [28, 70], [0, -4])} z={lerp(f, [0, 70], [0, 90])}>
      <L x={40} y={150}><Term scroll={sc} rows={30} w={1000} fs={15} hide={pop[0] > 0 ? [base, base + 2, base + 4, base + 6] : []} /></L>
      {pop.map((p, i) => p > 0 && (
        <L key={i} x={58} y={150 + 50 + (base + i * 2 - Math.floor(sc)) * 36 - 4} z={p * (90 + i * 70)}>
          <div style={{position: 'relative', fontFamily: MONO, fontSize: 15, color: '#fff', background: 'rgba(10,24,46,0.92)', border: `1px solid ${C.dim}`, padding: '2px 0', width: 960, whiteSpace: 'nowrap'}}>
            {tcpLine(base + i * 2)}
            {i === 0 && <AF x={tcpLine(base).indexOf('.443') * 9 - 8} y={-6} w={4 * 9 + 16} h={36} t0={s.af[0][0]} t1={s.af[0][1]} label="PORT 443" />}
          </div>
        </L>
      ))}
    </Stage>
  );
};

const Pkt: React.FC<{label: string; w: number}> = ({label, w}) => (
  <div style={{position: 'relative', width: w, height: 54}}>
    {[3, 2, 1].map((k) => <div key={k} style={{position: 'absolute', left: -k * 46, top: 0, width: w, height: 54, borderRadius: 27, border: `2px solid ${C.white}`, opacity: 0.09 * k}} />)}
    <div style={{position: 'absolute', inset: 0, borderRadius: 27, background: 'rgba(10,24,46,0.95)', border: `2px solid ${C.white}`, color: '#fff', fontFamily: MONO, fontSize: 26, lineHeight: '50px', textAlign: 'center'}}>{label}</div>
  </div>
);
export const S02: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const ct = ctime(f, [[0, 1], [12, 0.04], [70, 0.04]]);
  const P: [string, number, number, number, number, number][] = [['SYN', 210, 170, 330, 120, 7], ['SYN, ACK', 270, 610, 630, -70, -7], ['ACK', 190, 250, 930, 160, 7]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 0.22, left: -20, top: 90}}><Term scroll={f * 0.3} rows={32} w={1120} fs={15} /></AbsoluteFill>
      <Stage ry={lerp(f, [0, 70], [20, -20])} rx={-4} z={40}>
        <L x={110} y={210} z={0}><div style={{width: 6, height: 900, background: C.dim}} /><div style={{fontFamily: MONO, fontSize: 24, color: C.white, marginTop: 10}}>192.0.2.36</div></L>
        <L x={940} y={210} z={0}><div style={{width: 6, height: 900, background: C.dim}} /><div style={{fontFamily: MONO, fontSize: 24, color: C.white, marginTop: 10, marginLeft: -150}}>203.0.113.10</div></L>
        {P.map(([lab, w, x, y, z, v], i) => (
          <L key={lab} x={x + (ct - 12) * v} y={y} z={z}>
            <Pkt label={lab} w={w} />
            <AF x={-12} y={-10} w={w + 24} h={74} t0={s.af[i][0]} t1={s.af[i][1]} label={['[S]', '[S.]', '[.]'][i]} seed={i * 3} />
          </L>
        ))}
      </Stage>
    </AbsoluteFill>
  );
};

// 03：DNS 解析，88.88.88.88 只在这一镜
const DNSQ = 40;
const dnsRow = (i: number): Row => i === DNSQ ? {k: 'UDP', src: '192.0.2.36', dst: '88.88.88.88', proto: 'DNS', len: 74, info: 'Standard query 0x5a1c A api.example.com'}
  : i === DNSQ + 1 ? {k: 'UDP', src: '88.88.88.88', dst: '192.0.2.36', proto: 'DNS', len: 106, info: 'Standard query response 0x5a1c A api.example.com A 203.0.113.10'}
  : i === DNSQ + 2 ? {k: 'SYN', src: '192.0.2.36', dst: '203.0.113.10', proto: 'TCP', len: 74, info: '51544 → 443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460'}
  : genRow(3)(i);
export const S03: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const p = Math.min(1, f / 40), scroll = (DNSQ - 7) * (1 - Math.pow(1 - p, 3));
  return (
    <Stage rx={lerp(f, [0, 80], [10, 6])} ry={lerp(f, [0, 80], [-9, 4])} z={lerp(f, [0, 80], [0, 90])}>
      <L x={40} y={140}>
        <WSWindow rows={28} rowAt={dnsRow} scroll={scroll} filter="ip.addr == 192.0.2.36" no0={1180}>
          <AF x={370} y={7 * RH} w={170} h={RH} t0={s.af[0][0]} t1={s.af[0][1]} label="DNS 88.88.88.88" />
          <AF x={190} y={8 * RH} w={170} h={RH} t0={s.af[1][0]} t1={s.af[1][1]} label="RESPONSE" seed={5} />
        </WSWindow>
        {f >= s.af[1][1] + 2 && <div style={{marginTop: 18, fontFamily: MONO, fontSize: 22, color: C.yellow, letterSpacing: 2}}>
          {'DNS RESOLVE  api.example.com → A 203.0.113.10'.slice(0, (f - s.af[1][1] - 2) * 4)}</div>}
      </L>
    </Stage>
  );
};

// 04：用户认可的分层卡片（深色卡片 + SNI / ALPN）
const LAYERS = ['Frame 1194: 583 bytes on wire', 'Ethernet II, Src: Netgear_1e:c6:bc', 'Internet Protocol Version 4, Src: 192.0.2.36', 'Transmission Control Protocol, Dst Port: 443', 'Transport Layer Security · Client Hello'];
const TLS = ['Handshake Protocol: Client Hello', 'Version: TLS 1.2 (0x0303)', 'Extension: server_name', '  Server Name: cert.org.cn', 'Extension: application_layer_protocol_negotiation', '  ALPN Protocol: h2'];
export const S04: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const cam = 620 * ease(f / 38) + lerp(f, [38, 80], [0, 40]); // 推进穿过外层，AF 前停在 TLS 卡
  return (
    <Stage ry={lerp(f, [0, 80], [15, -4])} rx={-3} z={cam}>
      {LAYERS.map((n, i) => {
        const z = -i * 230, eff = z + cam, tls = i === 4;
        return (
          <L key={n} x={tls ? 40 : 20 + i * 18} y={tls ? 430 : 180 + i * 62} z={z} ry={-5} o={tls ? 1 : lerp(f, [i * 7 + 6, i * 7 + 20], [0.6, 0])}>
            <div style={{position: 'relative', width: 1000, height: tls ? 560 : 390, background: 'rgba(14,34,64,0.92)', border: `2px solid ${tls ? C.white : '#4d6380'}`, fontFamily: MONO, padding: '22px 30px', boxSizing: 'border-box', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
              <div style={{fontSize: 28, color: tls ? '#fff' : '#9fb3c8', marginBottom: 18}}>› {n}</div>
              {tls && TLS.map((t, j) => <div key={j} style={{fontSize: 25, lineHeight: '52px', color: C.white, whiteSpace: 'pre'}}>{t}</div>)}
              {tls && <AF x={30 + 15 * 15} y={62 + 3 * 52} w={15 * 11 + 10} h={44} t0={s.af[0][0]} t1={s.af[0][1]} label="SNI" />}
              {tls && <AF x={30 + 15 * 17} y={62 + 5 * 52} w={15 * 2 + 20} h={44} t0={s.af[1][0]} t1={s.af[1][1]} label="ALPN h2" seed={4} />}
            </div>
          </L>
        );
      })}
    </Stage>
  );
};

// 05：65.49.2.178 只在这一镜；合焦后 6 帧转红，弹出 WARNING
const R5 = (i: number): Row => i === 6 ? {k: 'TCP', src: '65.49.2.178', dst: '192.0.2.36', proto: 'TLSv1.2', len: 1290, info: 'Application Data'}
  : i === 7 ? {k: 'TCP', src: '192.0.2.36', dst: '65.49.2.178', proto: 'TCP', len: 66, info: '52011 → 443 [ACK] Seq=1 Ack=1225 Win=501'} : genRow(5)(i);
export const S05: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const [t0, t1] = s.af[0], red = t1 + 6;
  const x = lerp(f, [0, 8], [1100, 0]);
  return (
    <AbsoluteFill style={{filter: f < 8 ? `blur(${lerp(f, [0, 8], [10, 0])}px)` : undefined}}>
      <Stage ry={lerp(f, [8, 85], [6, -4])} rx={4} z={lerp(f, [8, 85], [0, 70])}>
        <L x={40 + x} y={140}>
          <WSWindow rows={28} rowAt={R5} scroll={lerp(f, [0, 10], [4, 0])} filter="tls || tcp" no0={2310} tint={(i) => (i === 6 && f >= red ? 'rgba(224,36,44,0.35)' : undefined)}>
            <AF x={190} y={6 * RH} w={170} h={RH} t0={t0} t1={t1} label="65.49.2.178" red={6} />
          </WSWindow>
          <div style={{position: 'absolute', left: 610, top: 128 + 6 * RH - 70}}><Warn x={0} y={0} at={red + 2} /></div>
        </L>
      </Stage>
    </AbsoluteFill>
  );
};

export const S06: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const hex = (r: number, c: number) => (r === 1 && c < 3 ? ['16', '03', '01'][c] : r === 4 && (c === 6 || c === 7) ? '00' : ((r * 37 + c * 11 + 5) % 256).toString(16).padStart(2, '0'));
  const hot = (r: number, c: number) => (r === 1 && c < 3) || (r === 4 && (c === 6 || c === 7));
  return (
    <Stage z={lerp(f, [0, 65], [-120, 340])} rz={lerp(f, [30, 65], [0, -8])} rx={5}>
      <L x={30} y={180}>
        {Array.from({length: 16}, (_, r) => (
          <div key={r} style={{position: 'relative', height: 64, fontFamily: MONO, fontSize: 32, whiteSpace: 'pre'}}>
            <span style={{color: '#5f7186'}}>{(r * 16).toString(16).padStart(4, '0')}  </span>
            {Array.from({length: 16}, (_, c) => <span key={c} style={{position: 'absolute', left: 130 + c * 54, color: hot(r, c) ? '#fff' : C.white, opacity: hot(r, c) ? 1 : 0.3}}>{hex(r, c)}</span>)}
          </div>
        ))}
        <AF x={120} y={64 - 6} w={54 * 3} h={56} t0={s.af[0][0]} t1={s.af[0][1]} label="RECORD 16 03 01 · HANDSHAKE" />
        <AF x={120 + 54 * 6} y={64 * 4 - 6} w={54 * 2} h={56} t0={s.af[1][0]} t1={s.af[1][1]} label="EXT 00 00 · SNI" seed={7} />
      </L>
    </Stage>
  );
};

const FAN = ['Extension: server_name', 'Extension: ALPN (h2)', 'supported_versions: TLS 1.3 (0x0304)', 'key_share: x25519', 'Cipher Suite: TLS_AES_128_GCM_SHA256'];
export const S07: React.FC<{s: Shot}> = ({s}) => {
  const f = useF();
  const ja4 = 'JA4  5YyX5Lqs5biC5pyd6Ziz5Yy66KOV5rCR6Lev55SyM+WPtw==';
  const hits: Record<number, [number, number, string, number]> = {1: [0, 0, 'ALPN', 2], 2: [0, 1, 'VERSION', 3], 4: [0, 2, 'CIPHER', 4]};
  return (
    <Stage rx={lerp(f, [0, 60], [12, -5])} z={50}>
      {FAN.map((t, i) => {
        const a = lerp(f, [0, 14], [0, -7 + i * 3.5]);
        const h = hits[i];
        return (
          <L key={i} x={90} y={230 + i * 150} style={{transformOrigin: '450px 39px', transform: `rotate(${a}deg)`}}>
            <div style={{position: 'relative', width: 900, height: 78, background: 'rgba(255,255,255,0.55)', fontFamily: MONO, fontSize: 27, lineHeight: '78px', paddingLeft: 24, color: '#10161f', opacity: h ? 1 : 0.6, whiteSpace: 'nowrap'}}>
              {t}
              {h && <AF x={10} y={10} w={t.length * 16.2 + 20} h={58} t0={s.af[h[1]][0]} t1={s.af[h[1]][1]} label={h[2]} seed={h[3]} />}
            </div>
          </L>
        );
      })}
      {f >= 21 && <L x={70} y={1060}><div style={{fontFamily: MONO, fontSize: 25, color: C.yellow, letterSpacing: 2, whiteSpace: 'nowrap'}}>{ja4.slice(0, Math.ceil((f - 21) * 3))}</div></L>}
    </Stage>
  );
};

export const S08: React.FC<{s: Shot}> = () => {
  const f = useF();
  const sc = ctime(f, [[0, 0.6], [20, 2.6], [60, 2.6]]);
  return (
    <AbsoluteFill style={{filter: 'blur(1.2px)'}}>
      <Stage ry={-5} rx={4}>
        <L x={lerp(f, [0, 60], [40, -60])} y={120}><WSWindow w={1000} rows={32} rowAt={genRow(8)} scroll={sc} filter="tcp || udp" no0={4021} /></L>
      </Stage>
      {Array.from({length: 14}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, top: 80 + i * 92, width: 1080, height: 3, background: '#fff', opacity: 0.05 + 0.04 * Math.sin(i * 3 + f)}} />)}
    </AbsoluteFill>
  );
};
