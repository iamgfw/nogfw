// Wireshark 窗口：按真实软件外观重画（不用截图）
// 默认着色规则：SYN/FIN 灰、TCP/TLS 淡紫、UDP/DNS 淡蓝、HTTP 淡绿、ARP 米黄、RST 深红底浅黄字
// 白底压到 α≈0.55、行色 α≈0.62，叠在暗色背景上贴合配色；RST 保持 0.92 够醒目
import React from 'react';
import {MONO} from './stage';
import {rngOf} from './util';

export type Row = {k: 'SYN' | 'FIN' | 'TCP' | 'UDP' | 'HTTP' | 'ARP' | 'RST'; src: string; dst: string; proto: string; len: number; info: string};
const COLOR: Record<Row['k'], [string, string, number]> = {
  SYN: ['#a0a0a0', '#10161f', 0.66], FIN: ['#a0a0a0', '#10161f', 0.66], TCP: ['#e7e6ff', '#10161f', 0.6], UDP: ['#daeeff', '#10161f', 0.6],
  HTTP: ['#e4ffc7', '#10161f', 0.6], ARP: ['#faf0d7', '#10161f', 0.6], RST: ['#a40000', '#fffc9c', 0.92],
};
export const RH = 36; // 行高
export const COLS = [0, 76, 190, 370, 540, 640, 720]; // No. Time Source Destination Protocol Length Info 的 x
const HEAD = ['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Length', 'Info'];
const TOP = 34 + 34 + 32 + 28; // 标题栏 + 工具栏 + 过滤栏 + 列头

// rowAt(i) 给出第 i 行；scroll 为已滚过的行数（可为小数，连续滚动）
export const WSWindow: React.FC<{w?: number; rows: number; rowAt: (i: number) => Row; scroll?: number; filter: string; no0?: number; t0?: number;
  title?: string; tint?: (i: number) => string | undefined; children?: React.ReactNode}> = ({w = 1000, rows, rowAt, scroll = 0, filter, no0 = 1191, t0 = 44.0042, title = '*Ethernet 0', tint, children}) => {
  const first = Math.floor(scroll), off = (scroll - first) * RH;
  const H = TOP + rows * RH + 26;
  const txt = (s: string | number, x: number, c = '#10161f', wmax?: number) => (
    <div style={{position: 'absolute', left: x + 8, top: 0, height: RH, lineHeight: `${RH}px`, color: c, whiteSpace: 'nowrap', overflow: 'hidden', width: wmax}}>{s}</div>);
  return (
    <div style={{position: 'relative', width: w, height: H, fontFamily: MONO, fontSize: 16, background: 'rgba(255,255,255,0.55)', boxShadow: '0 30px 80px rgba(0,0,0,0.55)', overflow: 'hidden'}}>
      {/* 标题栏 */}
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: 34, background: 'rgba(240,240,240,0.86)', color: '#10161f', fontSize: 16, lineHeight: '34px', paddingLeft: 40}}>
        <div style={{position: 'absolute', left: 12, top: 9, width: 16, height: 16, borderRadius: 8, background: '#2f9e44'}} />{title}
        <div style={{position: 'absolute', right: 18, top: 0, letterSpacing: 26}}>—▢✕</div>
      </div>
      {/* 工具栏：图标位 */}
      <div style={{position: 'absolute', left: 0, top: 34, width: w, height: 34, background: 'rgba(246,246,246,0.7)'}}>
        {Array.from({length: 14}, (_, i) => <div key={i} style={{position: 'absolute', left: 14 + i * 34 + (i > 4 ? 14 : 0), top: 8, width: 20, height: 18,
          background: i === 1 ? 'rgba(200,40,40,0.8)' : i === 2 ? 'rgba(60,160,80,0.8)' : 'rgba(90,100,115,0.55)', borderRadius: 3}} />)}
      </div>
      {/* 显示过滤器：语法正确时为绿色 */}
      <div style={{position: 'absolute', left: 6, top: 70, width: w - 12, height: 28, background: 'rgba(175,255,175,0.82)', border: '1px solid rgba(0,0,0,0.25)', lineHeight: '28px', paddingLeft: 34, color: '#10161f', fontSize: 16}}>
        <div style={{position: 'absolute', left: 8, top: 6, width: 14, height: 16, background: '#3c6fc4'}} />{filter}
      </div>
      {/* 列头 */}
      <div style={{position: 'absolute', left: 0, top: 100, width: w, height: 28, background: 'rgba(250,250,250,0.88)', borderBottom: '1px solid rgba(0,0,0,0.2)'}}>
        {HEAD.map((h, i) => <div key={h} style={{position: 'absolute', left: COLS[i] + 8, lineHeight: '28px', color: '#10161f', fontSize: 16}}>{h}</div>)}
      </div>
      {/* 包列表 */}
      <div style={{position: 'absolute', left: 0, top: TOP, width: w, height: rows * RH, overflow: 'hidden'}}>
        {Array.from({length: rows + 1}, (_, j) => {
          const i = first + j, r = rowAt(i), [bg, fg, a] = COLOR[r.k];
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: j * RH - off, width: w, height: RH}}>
              <div style={{position: 'absolute', inset: 0, background: bg, opacity: a}} />
              {tint?.(i) && <div style={{position: 'absolute', inset: 0, background: tint(i)}} />}
              {txt(no0 + i, COLS[0], fg)}{txt((t0 + i * 0.0061).toFixed(6), COLS[1], fg)}{txt(r.src, COLS[2], fg, 172)}{txt(r.dst, COLS[3], fg, 162)}
              {txt(r.proto, COLS[4], fg)}{txt(r.len, COLS[5], fg)}{txt(r.info, COLS[6], fg, w - COLS[6] - 10)}
            </div>
          );
        })}
        {children}
      </div>
      {/* 状态栏 */}
      <div style={{position: 'absolute', left: 0, bottom: 0, width: w, height: 26, background: 'rgba(240,240,240,0.86)', color: '#10161f', fontSize: 13, lineHeight: '26px', paddingLeft: 12}}>
        ● wireshark_Ethernet0.pcapng　　　Packets: {(217673 + Math.floor(scroll * 7)).toLocaleString('en-US')} · Displayed: {(1921 + Math.floor(scroll)).toLocaleString('en-US')}　　　Profile: Default
      </div>
    </div>
  );
};
export const WS_TOP = TOP;

// 通用流量：混合协议的随机行；211.94.161.x 零星出现，作为普通流量
export const genRow = (seed: number) => (i: number): Row => {
  const r = rngOf(seed * 1000 + i), k = r();
  const peer = r() < 0.07 ? `211.94.161.${Math.floor(r() * 200) + 2}` : `203.0.113.${Math.floor(r() * 200) + 10}`;
  const port = 50000 + Math.floor(r() * 9000);
  if (k < 0.38) return {k: 'TCP', src: '192.0.2.36', dst: peer, proto: 'TLSv1.3', len: 80 + Math.floor(r() * 1400), info: 'Application Data'};
  if (k < 0.55) return {k: 'TCP', src: peer, dst: '192.0.2.36', proto: 'TCP', len: 66, info: `443 → ${port} [ACK] Seq=${Math.floor(r() * 9000)} Ack=${Math.floor(r() * 900)}`};
  if (k < 0.66) return {k: 'UDP', src: '192.0.2.36', dst: '192.0.2.1', proto: 'DNS', len: 70 + Math.floor(r() * 30), info: `Standard query 0x${Math.floor(r() * 65535).toString(16)} A cdn${Math.floor(r() * 9)}.example.net`};
  if (k < 0.74) return {k: 'SYN', src: '192.0.2.36', dst: peer, proto: 'TCP', len: 74, info: `${port} → 443 [SYN] Seq=0 Win=64240 Len=0 MSS=1460`};
  if (k < 0.81) return {k: 'HTTP', src: '192.0.2.36', dst: `198.51.100.${Math.floor(r() * 90) + 5}`, proto: 'HTTP', len: 220 + Math.floor(r() * 90), info: 'GET /status HTTP/1.1'};
  if (k < 0.87) return {k: 'FIN', src: peer, dst: '192.0.2.36', proto: 'TCP', len: 66, info: `443 → ${port} [FIN, ACK] Seq=${Math.floor(r() * 9000)}`};
  if (k < 0.93) return {k: 'ARP', src: 'Netgear_1e:c6:bc', dst: 'Broadcast', proto: 'ARP', len: 42, info: `Who has 192.0.2.${Math.floor(r() * 60) + 2}? Tell 192.0.2.1`};
  return {k: 'TCP', src: peer, dst: '192.0.2.36', proto: 'TLSv1.2', len: 105, info: 'Encrypted Alert'};
};
