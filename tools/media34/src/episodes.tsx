import React from "react";
import {AbsoluteFill, interpolate, useCurrentFrame} from "remotion";
import {AudioTrack, Bg, BigText, BrickWall, DIM, FONT, HL, Ladder, LogoImg, NumberCard,
  RED, TIMING, TypeText, W, Y, ease, pop, prog} from "./shared";

/* ---------- 样本 1 删库那一夜 ---------- */
export const Ep1: React.FC = () => {
  const frame = useCurrentFrame();
  const s = TIMING[1].starts, card = TIMING[1].card;
  const delP = ease(prog(frame, s[1] + 0.2, s[1] + 1.0));
  const wallP = prog(frame, s[2] + 1.6, s[3]);
  const ladderN = Math.floor(ease(prog(frame, s[3] + 0.4, s[3] + 2.2)) * 7);
  const nameP = pop(frame, s[4] + 0.3);
  const inCard = frame / 25 >= card;
  return (
    <AbsoluteFill>
      <Bg dark={frame / 25 < s[1] ? 0.72 : 0} />
      <AudioTrack ep={1} lines={5} sfx={[{at: s[1] + 0.55, src: "hit.wav", vol: 0.4},
        {at: s[3] + 0.4, src: "swoosh.wav", vol: 0.25}, {at: card, src: "beep.wav", vol: 0.2}]} />
      {frame / 25 < s[1] && <TypeText text="警察让他删了库。" t0={s[0]} cps={8.5} size={92} top={600} />}
      {/* 仓库卡被删 + 备份砖垒起 */}
      {frame / 25 >= s[1] && frame / 25 < s[3] && (
        <>
          <BigText t0={s[1]} until={s[2]} size={70}>那天晚上，<HL>全世界</HL>都在备份</BigText>
          <BigText t0={s[2]} until={s[3]} size={70}>我是修墙的。<br />以为删掉源头，梯子就没了</BigText>
          <div style={{position: "absolute", left: 150, right: 190, top: 470, borderRadius: 22,
            background: "rgba(16,24,38,.94)", border: "2px solid rgba(140,175,215,.4)",
            padding: "34px 40px", opacity: 1 - wallP * 0.75,
            transform: `scale(${1 - delP * 0.06}) rotate(${-delP * 1.6}deg)`,
            filter: `grayscale(${delP * 0.55})`}}>
            <div style={{fontFamily: FONT, fontSize: 46, color: W}}>clowwindy / shadowsocks</div>
            {[0.92, 0.7, 0.82, 0.55].map((w, i) => (
              <div key={i} style={{height: 20, borderRadius: 6, marginTop: 22, width: `${w * 100}%`,
                background: i % 2 ? "rgba(110,190,140,.5)" : "rgba(130,170,220,.45)",
                opacity: 1 - delP * (0.4 + i * 0.15)}} />
            ))}
            <div style={{position: "absolute", right: 26, top: 110, fontFamily: FONT, fontSize: 64,
              fontWeight: 700, color: RED, border: `6px solid ${RED}`, borderRadius: 12, padding: "2px 22px",
              transform: `rotate(-12deg) scale(${pop(frame, s[1] + 0.55, 0.22)})`, opacity: pop(frame, s[1] + 0.55, 0.22)}}>已删除</div>
          </div>
          {/* 备份块垒起 */}
          <div style={{position: "absolute", left: 130, top: 900}}>
            {Array.from({length: 18}).map((_, i) => {
              const p = pop(frame, s[1] + 0.9 + i * 0.13, 0.28);
              const col = i % 6, row = Math.floor(i / 6);
              return <div key={i} style={{position: "absolute", left: col * 128, top: -row * 84,
                width: 112, height: 70, borderRadius: 10, opacity: p,
                transform: `scale(${p})`,
                background: "linear-gradient(180deg,#8a6d1f,#5e4a12)",
                border: `2px solid ${Y}`, display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: FONT, fontSize: 34, color: Y}}>+1</div>;
            })}
          </div>
        </>
      )}
      {/* 梯子变多 */}
      {frame / 25 >= s[3] && frame / 25 < s[4] && (
        <>
          <BigText t0={s[3]} size={78}>结果第二天，<br />梯子比删之前<HL>还多</HL></BigText>
          {Array.from({length: 7}).map((_, i) => i < ladderN && (
            <Ladder key={i} x={70 + i * 128} y={640 + (i % 2) * 60} h={430 - (i % 3) * 50}
              rungs={6} color={i === 3 ? Y : "#d8b84a"} opacity={0.95} tilt={i % 2 ? 3 : -3} />
          ))}
        </>
      )}
      {/* 名字 */}
      {frame / 25 >= s[4] && !inCard && (
        <AbsoluteFill style={{alignItems: "center", justifyContent: "center", paddingBottom: 160}}>
          <LogoImg src="img/ss.png" style={{width: 300, height: 300, opacity: nameP,
            transform: `scale(${0.8 + 0.2 * nameP})`}} />
          <div style={{fontFamily: FONT, fontSize: 84, color: W, marginTop: 44, opacity: nameP}}>clowwindy</div>
          <div style={{fontFamily: FONT, fontSize: 96, fontWeight: 700, color: Y, marginTop: 12,
            opacity: pop(frame, s[4] + 1.9)}}>Shadowsocks</div>
        </AbsoluteFill>
      )}
      {inCard && <NumberCard code="CT-0033" t0={card} sub="完整故事在主页第一集" />}
    </AbsoluteFill>
  );
};

/* ---------- 样本 2 不要钱的梯子 ---------- */
export const Ep2: React.FC = () => {
  const frame = useCurrentFrame();
  const s = TIMING[2].starts, card = TIMING[2].card;
  const stampP = pop(frame, s[0] + 0.55, 0.22);
  const yearP = ease(prog(frame, s[1] + 0.2, s[1] + 2.0));
  const year = Math.round(2003 + yearP * 23);
  const qP = prog(frame, s[3] + 0.05, s[3] + 0.85);
  const inCard = frame / 25 >= card;
  const bills = ["服务器", "带宽", "维护的人"];
  return (
    <AbsoluteFill>
      <Bg />
      <AudioTrack ep={2} lines={5} sfx={[{at: s[0] + 0.55, src: "hit.wav", vol: 0.45},
        {at: s[3] + 0.2, src: "swoosh.wav", vol: 0.25}, {at: card, src: "beep.wav", vol: 0.2}]} />
      {frame / 25 < s[1] && (
        <>
          <BigText t0={s[0]} size={84} top={210}>这把梯子<HL>不要钱</HL></BigText>
          <div style={{position: "absolute", left: 190, right: 230, top: 560, borderRadius: 26,
            background: "linear-gradient(180deg,#1d6fb8,#155a96)", padding: "44px 0", textAlign: "center",
            fontFamily: FONT, fontSize: 72, color: "#fff", fontWeight: 700,
            boxShadow: "0 18px 50px rgba(0,0,0,.5)"}}>⬇ 免费下载</div>
          <LogoImg src="img/dove.png" style={{position: "absolute", left: 400, top: 380, width: 210, height: 210}} />
          <div style={{position: "absolute", left: 560, top: 700, fontFamily: FONT, fontSize: 120,
            fontWeight: 700, color: RED, border: `8px solid ${RED}`, borderRadius: 16, padding: "0 34px",
            transform: `rotate(-14deg) scale(${stampP})`, opacity: stampP,
            background: "rgba(255,77,77,.08)"}}>免费</div>
        </>
      )}
      {frame / 25 >= s[1] && frame / 25 < s[2] && (
        <>
          <BigText t0={s[1]} size={80} top={230}><HL>二十三年</HL>了<br />一直不要钱</BigText>
          <div style={{position: "absolute", left: 0, right: 120, top: 640, textAlign: "center",
            fontFamily: FONT, fontSize: 190, fontWeight: 700, color: W}}>{year}</div>
          <div style={{position: "absolute", left: 170, right: 250, top: 920, height: 16, borderRadius: 8,
            background: "rgba(140,175,215,.25)"}}>
            <div style={{height: "100%", width: `${yearP * 100}%`, borderRadius: 8, background: Y}} />
          </div>
        </>
      )}
      {frame / 25 >= s[2] && frame / 25 < s[3] && (
        <>
          <BigText t0={s[2]} size={74} top={200}>这些，都要钱</BigText>
          {bills.map((b, i) => {
            const p = pop(frame, s[2] + 0.25 + i * 1.25, 0.3);
            return (
              <div key={b} style={{position: "absolute", left: 140, right: 220, top: 480 + i * 190,
                borderRadius: 20, background: "rgba(16,24,38,.94)", border: "2px solid rgba(140,175,215,.4)",
                padding: "30px 40px", display: "flex", justifyContent: "space-between", alignItems: "center",
                opacity: p, transform: `translateX(${(1 - p) * -70}px)`}}>
                <span style={{fontFamily: FONT, fontSize: 58, color: W}}>{b}</span>
                <span style={{fontFamily: FONT, fontSize: 58, color: Y}}>{"¥".repeat(i + 2)}</span>
              </div>
            );
          })}
        </>
      )}
      {frame / 25 >= s[3] && frame / 25 < s[4] && (
        <>
          <BigText t0={s[3]} size={84} top={240}>那谁在替你<HL>付账</HL>？</BigText>
          <svg width={560} height={560} style={{position: "absolute", left: 230, top: 520}}>
            <circle cx={280} cy={280} r={238} fill="none" stroke={Y} strokeWidth={13}
              strokeLinecap="round" strokeDasharray={1496}
              strokeDashoffset={1496 * (1 - ease(qP))} transform="rotate(-90 280 280)" />
            <text x={280} y={390} textAnchor="middle" fontFamily={FONT} fontSize={320}
              fontWeight={700} fill={Y} opacity={pop(frame, s[3] + 0.22)}>?</text>
          </svg>
        </>
      )}
      {frame / 25 >= s[4] && !inCard && (
        <>
          <BigText t0={s[4]} size={80} top={300}>我是修墙的<br />这笔账，我们<HL>查了很久</HL></BigText>
          <LogoImg src="img/freegate-ui.png" style={{position: "absolute", left: 150, top: 660,
            width: 700, borderRadius: 18, border: "2px solid rgba(140,175,215,.45)",
            opacity: ease(prog(frame, s[4] + 0.4, s[4] + 1.0))}} />
        </>
      )}
      {inCard && <NumberCard code="CT-0006" t0={card} />}
    </AbsoluteFill>
  );
};

/* ---------- 样本 3 第一把梯子 ---------- */
export const Ep3: React.FC = () => {
  const frame = useCurrentFrame();
  const s = TIMING[3].starts, card = TIMING[3].card;
  const tools = [
    {name: "自由之门", img: "img/dove.png", light: false},
    {name: "无界", img: "img/ultrasurf.png", light: true},
    {name: "Shadowsocks", img: "img/ss.png", light: false},
  ];
  const inCard = frame / 25 >= card;
  return (
    <AbsoluteFill>
      <Bg />
      <AudioTrack ep={3} lines={4} sfx={[{at: s[1] + 0.2, src: "beep.wav", vol: 0.18},
        {at: s[1] + 1.6, src: "beep.wav", vol: 0.18}, {at: s[1] + 3.0, src: "beep.wav", vol: 0.18},
        {at: card, src: "swoosh.wav", vol: 0.25}]} />
      {frame / 25 < s[1] && (
        <TypeText text={"你手里第一把梯子，\n是什么？"} t0={s[0]} cps={9.5} size={88} top={540} color={W} />
      )}
      {frame / 25 >= s[1] && frame / 25 < s[3] && (
        <>
          {frame / 25 < s[2]
            ? <BigText t0={s[1]} size={76} top={170}>你的第一把，是哪把？</BigText>
            : <BigText t0={s[2]} size={72} top={170}>每把背后，都有一个<br /><HL>我们没删掉的人</HL></BigText>}
          {tools.map((t, i) => {
            const p = pop(frame, s[1] + 0.2 + i * 1.4, 0.35);
            const glow = frame / 25 >= s[2] ? 0.55 + 0.45 * Math.sin(frame / 9 + i * 2) : 1;
            return (
              <div key={t.name} style={{position: "absolute", left: 130, right: 210, top: 430 + i * 225,
                height: 195, borderRadius: 22, background: t.light ? "#e8eef4" : "rgba(16,24,38,.94)",
                border: `3px solid rgba(255,210,63,${0.35 + 0.5 * glow})`,
                boxShadow: `0 0 ${34 * glow}px rgba(255,210,63,.35)`,
                display: "flex", alignItems: "center", gap: 36, padding: "0 44px",
                opacity: p, transform: `translateY(${(1 - p) * 60}px) scale(${0.94 + 0.06 * p})`}}>
                <LogoImg src={t.img} style={{width: t.light ? 300 : 140, height: 140, objectFit: "contain"}} />
                <span style={{fontFamily: FONT, fontSize: t.name.length > 5 ? 54 : 68, fontWeight: 700,
                  color: t.light ? "#16324a" : W}}>{t.name}</span>
              </div>
            );
          })}
        </>
      )}
      {frame / 25 >= s[3] && !inCard && (
        <AbsoluteFill style={{alignItems: "center", justifyContent: "center", paddingBottom: 180}}>
          <Ladder x={465} y={330} h={430} rungs={7} />
          <div style={{fontFamily: FONT, fontSize: 72, color: W, marginTop: 520,
            opacity: ease(prog(frame, s[3], s[3] + 0.4))}}>我是修墙的</div>
          <div style={{fontFamily: FONT, fontSize: 92, fontWeight: 700, color: Y, marginTop: 24,
            opacity: pop(frame, s[3] + 1.3)}}>我欠大家一个梯子</div>
        </AbsoluteFill>
      )}
      {inCard && (
        <AbsoluteFill style={{alignItems: "center", justifyContent: "center"}}>
          <Ladder x={465} y={400} h={400} rungs={7} />
          <div style={{fontFamily: FONT, fontSize: 96, fontWeight: 700, color: Y, marginTop: 500,
            opacity: pop(frame, card)}}>我欠大家一个梯子</div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/* ---------- 样本 4 修墙的人 ---------- */
export const Ep4: React.FC = () => {
  const frame = useCurrentFrame();
  const s = TIMING[4].starts, card = TIMING[4].card;
  const stamps = ["IP", "域名", "协议"];
  const rungP = ease(prog(frame, s[2] + 0.3, s[2] + 2.6));
  const inCard = frame / 25 >= card;
  return (
    <AbsoluteFill>
      <Bg />
      <AudioTrack ep={4} lines={5} sfx={[{at: s[1] + 1.2, src: "hit.wav", vol: 0.35},
        {at: s[1] + 2.2, src: "hit.wav", vol: 0.35}, {at: s[1] + 3.2, src: "hit.wav", vol: 0.35},
        {at: card, src: "beep.wav", vol: 0.18}, {at: card + 0.85, src: "beep.wav", vol: 0.18},
        {at: card + 1.7, src: "beep.wav", vol: 0.2}]} />
      {frame / 25 < s[1] && (
        <>
          <BrickWall rows={7} t0={0.15} top={620} />
          <BigText t0={s[0]} size={104} top={300}><HL>我是修墙的。</HL></BigText>
        </>
      )}
      {frame / 25 >= s[1] && frame / 25 < s[2] && (
        <>
          <BigText t0={s[1]} size={78} top={190}><HL>二十六年</HL>，我们封过</BigText>
          <BrickWall rows={4} t0={s[1]} top={880} opacity={0.9} />
          {stamps.map((t, i) => {
            const p = pop(frame, s[1] + 1.2 + i * 1.0, 0.2);
            return (
              <div key={t} style={{position: "absolute", left: 120 + i * 285, top: 520 + (i % 2) * 90,
                fontFamily: FONT, fontSize: 84, fontWeight: 700, color: RED,
                border: `7px solid ${RED}`, borderRadius: 16, padding: "6px 36px",
                transform: `rotate(${-10 + i * 7}deg) scale(${p})`, opacity: p,
                background: "rgba(255,77,77,.07)"}}>{t}</div>
            );
          })}
        </>
      )}
      {frame / 25 >= s[2] && frame / 25 < s[3] && (
        <>
          <BigText t0={s[2]} size={78} top={190}>每封一次，梯子就<br />换一种<HL>活法</HL></BigText>
          <BrickWall rows={4} t0={s[2] - 2} top={920} opacity={0.95} />
          <div style={{position: "absolute", left: 430, top: 920 - rungP * 420, opacity: 1}}>
            <Ladder x={0} y={0} h={330 + rungP * 420} rungs={Math.max(2, Math.round(2 + rungP * 7))} />
          </div>
        </>
      )}
      {frame / 25 >= s[3] && frame / 25 < s[4] && (
        <>
          <BigText t0={s[3]} size={78} top={210}>有些人，我们到现在<br /><HL>也没删掉</HL></BigText>
          {[0, 1, 2].map((i) => {
            const p = ease(prog(frame, s[3] + 0.3 + i * 0.45, s[3] + 0.9 + i * 0.45));
            return (
              <svg key={i} width={210} height={430} style={{position: "absolute",
                left: 170 + i * 270, top: 600, opacity: p}}>
                <circle cx={105} cy={80} r={58} fill="#2c3e57" stroke={Y} strokeWidth={4} />
                <path d="M25 430 L40 210 Q105 160 170 210 L185 430 Z" fill="#22334c" stroke={Y} strokeWidth={4} />
              </svg>
            );
          })}
          <div style={{position: "absolute", left: 300, top: 560, fontFamily: FONT, fontSize: 150,
            fontWeight: 700, color: RED, transform: "rotate(-12deg)",
            opacity: interpolate(frame / 25, [s[3] + 1.5, s[3] + 2.1], [0.9, 0.12],
              {extrapolateLeft: "clamp", extrapolateRight: "clamp"})}}>✕</div>
        </>
      )}
      {frame / 25 >= s[4] && !inCard && (
        <>
          <BigText t0={s[4]} size={82} top={380}>他们的故事<br />我<HL>一个一个</HL>讲给你听</BigText>
          <Ladder x={465} y={760} h={380} rungs={6} opacity={ease(prog(frame, s[4] + 0.5, s[4] + 1.2))} />
        </>
      )}
      {inCard && (
        <>
          <NumberCard code="CT-0005" t0={card} until={card + 0.85} />
          <NumberCard code="CT-0006" t0={card + 0.85} until={card + 1.7} />
          <NumberCard code="CT-0033" t0={card + 1.7} />
        </>
      )}
    </AbsoluteFill>
  );
};
