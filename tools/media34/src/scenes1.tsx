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
  const first = Math.floor(scroll), off = (scroll - first) * 34;
  return (
    <div style={{position: 'relative', width: w, height: rows * 34 + 60, background: 'rgba(6,14,28,0.82)', border: `1px solid ${C.dim}`, fontFamily: MONO, fontSize: fs, color: C.white, overflow: 'hidden'}}>
      <div style={{height: 40, lineHeight: '40px', paddingLeft: 18, background: 'rgba(30,44,64,0.9)', fontSize: 18, color: '#9fb3c8'}}>root@probe:~# tcpdump -i en0 -nn 'tcp port 443'</div>
      <div style={{position: 'absolute', top: 50 - off, left: 18}}>
        {Array.from({length: rows + 1}, (_, j) => <div key={j} style={{height: 34, whiteSpace: 'nowrap', opacity: hide.includes(first + j) ? 0.1 : 0.78}}>{tcpLine(first + j)}</div>)}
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
    <Stage ry={lerp(f, [28, 70], [0, -34])} rx={lerp(f, [28, 70], [0, -6])} z={lerp(f, [0, 70], [0, 160])}>
      <L x={60} y={180}><Term scroll={sc} w={1320} fs={19} hide={pop[0] > 0 ? [base, base + 2, base + 4, base + 6] : []} /></L>
      {pop.map((p, i) => p > 0 && (
        <L key={i} x={78} y={180 + 50 + (base + i * 2 - Math.floor(sc)) * 34 - 4} z={p * (140 + i * 110)}>
          <div style={{position: 'relative', fontFamily: MONO, fontSize: 19, color: '#fff', background: 'rgba(10,24,46,0.92)', border: `1px solid ${C.dim}`, padding: '2px 0', width: 1260, whiteSpace: 'nowrap'}}>
            {tcpLine(base + i * 2)}
            {i === 0 && <AF x={tcpLine(base).indexOf('.443') * 11.45 - 8} y={-6} w={4 * 11.45 + 16} h={40} t0={s.af[0][0]} t1={s.af[0][1]} label="PORT 443" />}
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
  const P: [string, number, number, number, number, number][] = [['SYN', 190, 330, 330, 140, 11], ['SYN, ACK', 250, 760, 520, -90, -11], ['ACK', 170, 470, 720, 220, 11]];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{opacity: 0.22, left: -80, top: 40}}><Term scroll={f * 0.3} rows={26} /></AbsoluteFill>
      <Stage ry={lerp(f, [0, 70], [38, -38])} rx={-6} z={60}>
        <L x={120} y={250} z={0}><div style={{width: 6, height: 600, background: C.dim}} /><div style={{fontFamily: MONO, fontSize: 24, color: C.white, marginTop: 10}}>192.0.2.36</div></L>
        <L x={1300} y={250} z={0}><div style={{width: 6, height: 600, background: C.dim}} /><div style={{fontFamily: MONO, fontSize: 24, color: C.white, marginTop: 10, marginLeft: -120}}>203.0.113.10</div></L>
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
    <Stage rx={lerp(f, [0, 80], [16, 10])} ry={lerp(f, [0, 80], [-16, 6])} z={lerp(f, [0, 80], [0, 170])}>
      <L x={80} y={150}>
        <WSWindow rows={16} rowAt={dnsRow} scroll={scroll} filter="ip.addr == 192.0.2.36" no0={1180}>
          <AF x={450} y={7 * RH} w={200} h={RH} t0={s.af[0][0]} t1={s.af[0][1]} label="DNS 88.88.88.88" />
          <AF x={240} y={8 * RH} w={200} h={RH} t0={s.af[1][0]} t1={s.af[1][1]} label="RESPONSE" seed={5} />
        </WSWindow>
        {f >= s.af[1][1] + 2 && <div style={{marginTop: 18, fontFamily: MONO, fontSize: 26, color: C.yellow, letterSpacing: 2}}>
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
  const cam = 920 * ease(f / 38) + lerp(f, [38, 80], [0, 60]); // 推进穿过外层，AF 前停在 TLS 卡
  return (
    <Stage ry={lerp(f, [0, 80], [26, -6])} rx={-4} z={cam}>
      {LAYERS.map((n, i) => {
        const z = -i * 230, eff = z + cam, tls = i === 4;
        return (
          <L key={n} x={tls ? 180 : 60 + i * 80} y={tls ? 300 : 150 + i * 40} z={z} ry={-8} o={tls ? 1 : lerp(f, [i * 7 + 6, i * 7 + 20], [0.6, 0])}>
            <div style={{position: 'relative', width: 1080, height: tls ? 460 : 320, background: 'rgba(14,34,64,0.92)', border: `2px solid ${tls ? C.white : '#4d6380'}`, fontFamily: MONO, padding: '22px 30px', boxSizing: 'border-box', boxShadow: '0 20px 60px rgba(0,0,0,0.5)'}}>
              <div style={{fontSize: 30, color: tls ? '#fff' : '#9fb3c8', marginBottom: 18}}>› {n}</div>
              {tls && TLS.map((t, j) => <div key={j} style={{fontSize: 26, lineHeight: '44px', color: C.white, whiteSpace: 'pre'}}>{t}</div>)}
              {tls && <AF x={30 + 15.6 * 15} y={62 + 3 * 44} w={15.6 * 11 + 10} h={40} t0={s.af[0][0]} t1={s.af[0][1]} label="SNI" />}
              {tls && <AF x={30 + 15.6 * 17} y={62 + 5 * 44} w={15.6 * 2 + 20} h={40} t0={s.af[1][0]} t1={s.af[1][1]} label="ALPN h2" seed={4} />}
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
      <Stage ry={lerp(f, [8, 85], [10, -6])} rx={6} z={lerp(f, [8, 85], [0, 120])}>
        <L x={80 + x} y={170}>
          <WSWindow rows={15} rowAt={R5} scroll={lerp(f, [0, 10], [4, 0])} filter="tls || tcp" no0={2310} tint={(i) => (i === 6 && f >= red ? 'rgba(224,36,44,0.35)' : undefined)}>
            <AF x={240} y={6 * RH} w={200} h={RH} t0={t0} t1={t1} label="65.49.2.178" red={6} />
          </WSWindow>
          <div style={{position: 'absolute', left: 760, top: 128 + 6 * RH - 70}}><Warn x={0} y={0} at={red + 2} /></div>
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
    <Stage z={lerp(f, [0, 65], [-200, 520])} rz={lerp(f, [30, 65], [0, -15])} rx={8}>
      <L x={50} y={150}>
        {Array.from({length: 10}, (_, r) => (
          <div key={r} style={{position: 'relative', height: 78, fontFamily: MONO, fontSize: 38, whiteSpace: 'pre'}}>
            <span style={{color: '#5f7186'}}>{(r * 16).toString(16).padStart(4, '0')}  </span>
            {Array.from({length: 16}, (_, c) => <span key={c} style={{position: 'absolute', left: 160 + c * 72, color: hot(r, c) ? '#fff' : C.white, opacity: hot(r, c) ? 1 : 0.3}}>{hex(r, c)}</span>)}
          </div>
        ))}
        <AF x={150} y={78 - 6} w={72 * 3} h={64} t0={s.af[0][0]} t1={s.af[0][1]} label="RECORD 16 03 01 · HANDSHAKE" />
        <AF x={150 + 72 * 6} y={78 * 4 - 6} w={72 * 2} h={64} t0={s.af[1][0]} t1={s.af[1][1]} label="EXT 00 00 · SNI" seed={7} />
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
    <Stage rx={lerp(f, [0, 60], [22, -8])} z={80}>
      {FAN.map((t, i) => {
        const a = lerp(f, [0, 14], [0, -24 + i * 12]);
        const h = hits[i];
        return (
          <L key={i} x={360} y={260} style={{transformOrigin: '400px 640px', transform: `rotate(${a}deg)`}}>
            <div style={{position: 'relative', width: 740, height: 64, background: 'rgba(255,255,255,0.55)', fontFamily: MONO, fontSize: 28, lineHeight: '64px', paddingLeft: 24, color: '#10161f', opacity: h ? 1 : 0.6, whiteSpace: 'nowrap'}}>
              {t}
              {h && <AF x={10} y={6} w={t.length * 16.9 + 20} h={52} t0={s.af[h[1]][0]} t1={s.af[h[1]][1]} label={h[2]} seed={h[3]} />}
            </div>
          </L>
        );
      })}
      {f >= 21 && <L x={180} y={860}><div style={{fontFamily: MONO, fontSize: 32, color: C.yellow, letterSpacing: 2, whiteSpace: 'nowrap'}}>{ja4.slice(0, Math.ceil((f - 21) * 3))}</div></L>}
    </Stage>
  );
};

export const S08: React.FC<{s: Shot}> = () => {
  const f = useF();
  const sc = ctime(f, [[0, 0.6], [20, 2.6], [60, 2.6]]);
  return (
    <AbsoluteFill style={{filter: 'blur(1.2px)'}}>
      <Stage ry={-8} rx={6}>
        <L x={lerp(f, [0, 60], [120, -300])} y={110}><WSWindow w={1560} rows={26} rowAt={genRow(8)} scroll={sc} filter="tcp || udp" no0={4021} /></L>
      </Stage>
      {Array.from({length: 14}, (_, i) => <div key={i} style={{position: 'absolute', left: 0, top: 80 + i * 70, width: 1440, height: 3, background: '#fff', opacity: 0.05 + 0.04 * Math.sin(i * 3 + f)}} />)}
    </AbsoluteFill>
  );
};
