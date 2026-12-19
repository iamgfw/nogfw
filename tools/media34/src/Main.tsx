import React from 'react';
import {AbsoluteFill, Composition, Sequence, registerRoot} from 'remotion';
import {BLACK_AT, FPS, SHOTS, START, TOTAL, toOld, type Shot} from './shots';
import {TimeMap} from './time';
import {Background, Grade} from './fx';
import {S01, S02, S03, S04, S05, S06, S07, S08} from './scenes1';
import {S09, S10, S11, S13, S14, S15, S16} from './scenes2';
import {S00} from './boot';
import {SoundTrack} from './sound';

const SCENES: Record<string, React.FC<{s: Shot}>> = {
  '00': S00, '01': S01, '02': S02, '03': S03, '04': S04, '05': S05, '06': S06, '07': S07, '08': S08,
  '09': S09, '10': S10, '11': S11, '13': S13, '14': S14, '15': S15, '16': S16,
};

// 1080x1440 canvas; inner stage keeps its 1440x1080 design coordinates,
// scaled by 0.75 to 1080x810 and centered vertically (315px top/bottom).
export const Media34: React.FC = () => (
  <AbsoluteFill>
    <Grade>
      <Background />
      <div style={{position: 'absolute', left: 0, top: 315, width: 1440, height: 1080, transform: 'scale(0.75)', transformOrigin: 'top left'}}>
        {SHOTS.map((s, i) => {
          const Scene = SCENES[s.id];
          return <Sequence key={s.id} from={START[i]} durationInFrames={s.dur}><TimeMap fn={(f) => toOld(s, f)}><Scene s={s} /></TimeMap></Sequence>;
        })}
      </div>
      <Sequence from={START[SHOTS.length - 1] + BLACK_AT} durationInFrames={TOTAL - START[SHOTS.length - 1] - BLACK_AT}>
        <AbsoluteFill style={{background: '#000'}} />
      </Sequence>
    </Grade>
    <SoundTrack />
  </AbsoluteFill>
);

const Root: React.FC = () => <Composition id="Media34" component={Media34} durationInFrames={TOTAL} fps={FPS} width={1080} height={1440} />;
registerRoot(Root);
