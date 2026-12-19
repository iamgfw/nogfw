import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, registerRoot, staticFile} from 'remotion';
import {FPS, SHOTS, START, TOTAL, toOld, type Shot} from './shots';
import {TimeMap} from './time';
import {Background, Grade} from './fx';
import {S01, S02, S03, S04, S05, S06, S07, S08} from './scenes1';
import {S09, S10, S13, S14, S15, S16} from './scenes2';
import {S00} from './boot';
const SCENES: Record<string, React.FC<{s: Shot}>> = {
  '00': S00, '01': S01, '02': S02, '03': S03, '04': S04, '05': S05, '06': S06, '07': S07, '08': S08,
  '09': S09, '10': S10, '13': S13, '14': S14, '15': S15, '16': S16,
};
export const PacketFocus: React.FC = () => (
  <AbsoluteFill>
    <Grade>
      <Background />
      {SHOTS.map((s, i) => {
        const Scene = SCENES[s.id];
        return <Sequence key={s.id} from={START[i]} durationInFrames={s.dur}><TimeMap fn={(f) => toOld(s, f)}><Scene s={s} /></TimeMap></Sequence>;
      })}
    </Grade>
    <Audio src={staticFile('audio/source.m4a')} volume={1} />
  </AbsoluteFill>
);
const Root: React.FC = () => <Composition id="PacketFocus" component={PacketFocus} durationInFrames={TOTAL} fps={FPS} width={1080} height={1440} />;
registerRoot(Root);
