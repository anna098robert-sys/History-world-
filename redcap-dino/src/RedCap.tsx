import React from 'react';
import {AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import * as A from './scenes/ScenesA';
import * as B from './scenes/ScenesB';
import timeline from './timeline.json';

const FPS = timeline.fps;
const sec = (s: number) => Math.round(s * FPS);

const SCENES: Record<string, React.FC> = {
  s01_hook: A.S01Hook,
  s02_museum: A.S02Museum,
  s03_arrival: A.S03Arrival,
  s04_spike: A.S04Spike,
  s05_raptors: B.S05Raptors,
  s06_trex: B.S06TRex,
  s07_sunset: B.S07Sunset,
  s08_return: B.S08Return,
};

/** Quick dip between scenes. */
const SceneTransition: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let best = 99;
  for (const s of timeline.scenes.slice(1)) best = Math.min(best, Math.abs(t - s.start));
  if (best > 0.2) return null;
  return <AbsoluteFill style={{background: '#0a0805', opacity: interpolate(best, [0, 0.2], [0.9, 0]), pointerEvents: 'none'}} />;
};

const VO = timeline.scenes.flatMap((s) => s.lines).map((l) => [l.start, l.end]);
const musicVolume = (frame: number) => {
  const t = frame / FPS;
  let duck = 0;
  for (const [a, b] of VO) duck = Math.max(duck, interpolate(t, [a - 0.3, a - 0.05, b + 0.1, b + 0.45], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const fade = interpolate(t, [timeline.durationSec - 2, timeline.durationSec], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (0.55 - duck * 0.3) * fade;
};

/** RED CAP HISTORY — no subtitles, no text, no logos. */
export const RedCap: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {timeline.scenes.map((s) => {
      const C = SCENES[s.id];
      return (
        <Sequence key={s.id} from={sec(s.start)} durationInFrames={sec(s.end) - sec(s.start)} name={s.id}>
          <C />
        </Sequence>
      );
    })}
    <SceneTransition />
    <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
    {timeline.scenes.flatMap((s) => s.lines).map((l) => (
      <Sequence key={l.id} from={sec(l.start)} name={`vo ${l.id}`}>
        <Audio src={staticFile(`audio/vo_${l.id}.wav`)} volume={1} />
      </Sequence>
    ))}
    {timeline.sfx.map((x, i) => (
      <Sequence key={i} from={Math.max(0, sec(x.at))} durationInFrames={'len' in x && x.len ? sec(x.len as number) : undefined} name={`sfx ${x.id}`}>
        <Audio src={staticFile(`audio/sfx_${x.id}.wav`)} volume={x.vol} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
