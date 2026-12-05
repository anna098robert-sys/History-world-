import React, {useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import * as A from './scenes/VScenesA';
import * as B from './scenes/VScenesB';
import timeline from './timeline.json';

const FPS = timeline.fps;
const sec = (s: number) => Math.round(s * FPS);

const SCENES: Record<string, React.FC> = {
  s01_hook: A.S01Hook,
  s02_meet: A.S02Meet,
  s03_clues: A.S03Clues,
  s04_reveal: A.S04Reveal,
  s05_danger: B.S05Danger,
  s06_ending: B.S06Ending,
  s07_cliff: B.S07Cliff,
  s08_outro: B.S08Outro,
};

const useFonts = () => {
  const [handle] = useState(() => delayRender('fonts'));
  useState(() => {
    const fonts = [
      new FontFace('Fredoka', `url(${staticFile('fonts/Fredoka-600.woff2')}) format('woff2')`, {weight: '600'}),
      new FontFace('Fredoka', `url(${staticFile('fonts/Fredoka-700.woff2')}) format('woff2')`, {weight: '700'}),
      new FontFace('GreatVibes', `url(${staticFile('fonts/GreatVibes.woff2')}) format('woff2')`),
    ];
    Promise.all(fonts.map((ft) => ft.load().then((l) => document.fonts.add(l))))
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
    return null;
  });
};

/** Dark dip-to-black between scenes (moody, not bright). */
const SceneTransition: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let best = 99;
  for (const s of timeline.scenes.slice(1)) best = Math.min(best, Math.abs(t - s.start));
  if (best > 0.25) return null;
  return <AbsoluteFill style={{background: '#06040e', opacity: interpolate(best, [0, 0.25], [0.95, 0]), pointerEvents: 'none'}} />;
};

const VO = timeline.scenes.flatMap((s) => s.lines).map((l) => [l.start, l.end]);
/** Music ducks smoothly under every spoken line. */
const musicVolume = (frame: number) => {
  const t = frame / FPS;
  let duck = 0;
  for (const [a, b] of VO) {
    const d = interpolate(t, [a - 0.35, a - 0.05, b + 0.1, b + 0.5], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    duck = Math.max(duck, d);
  }
  const fadeOut = interpolate(t, [timeline.durationSec - 2, timeline.durationSec], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (0.5 - duck * 0.3) * fadeOut;
};

export const Amorielle: React.FC = () => {
  useFonts();
  return (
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
      {/* no subtitles in this episode */}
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
};
