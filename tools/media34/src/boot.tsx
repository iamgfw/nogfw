// 片头（仿 TRAFFIC EYE 初始化）：直接叠在背景层（最早两张）上逐字打出 BLOCKING......，光标闪烁；不加黑底
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {useF} from './time';
import {C, MONO} from './stage';
import type {Shot} from './shots';

const MSG = 'BLOCKING......';

export const S00: React.FC<{s: Shot}> = () => {
  const f = useF();
  const n = Math.max(0, Math.min(MSG.length, Math.floor((f - 4) / 2) + 1)); // 第 4 帧起每 2 帧一个字，第 30 帧打完
  const rf = useCurrentFrame(); // 闪烁用真实帧，不受时间映射影响
  const cursor = rf % 12 < 7;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 60, top: 50, fontFamily: MONO, fontSize: 20, letterSpacing: 4, color: C.red, opacity: rf % 20 < 13 ? 1 : 0.3}}>● REC</div>
      <div style={{position: 'absolute', width: '100%', top: 510, textAlign: 'center', fontFamily: MONO, fontSize: 30, letterSpacing: 8, color: C.white, whiteSpace: 'pre'}}>
        {f >= 4 ? MSG.slice(0, n) : ''}<span style={{opacity: cursor ? 1 : 0}}>▌</span>
      </div>
    </AbsoluteFill>
  );
};
