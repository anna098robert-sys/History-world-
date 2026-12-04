import React, {useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Subtitles} from './components/Subtitles';
import * as S1 from './scenes/Scenes01to03';
import * as S2 from './scenes/Scenes04to07';
import * as S3 from './scenes/Scenes08to11';
import timeline from './timeline.json';

const FPS = timeline.fps;
const sec = (s: number) => Math.round(s * FPS);

// scene id → component (filled in as scenes are built)
const SCENES: Record<string, React.FC> = {
  s01_offer: S1.Scene01Offer,
  s02_hallway: S1.Scene02Hallway,
  s03_request: S1.Scene03Request,
  s04_training: S2.Scene04Training,
  s05_wedding: S2.Scene05Wedding,
  s06_ex: S2.Scene06Ex,
  s07_note: S2.Scene07Note,
  s08_truth: S3.Scene08Truth,
  s09_interrupt: S3.Scene09Interrupt,
  s10_date: S3.Scene10Date,
  s11_twist: S3.Scene11Twist,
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

/** Soft cross-transition at each scene boundary (white bloom with a heart flash). */
const SceneTransition: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let best = 99;
  for (const s of timeline.scenes.slice(1)) best = Math.min(best, Math.abs(t - s.start));
  if (best > 0.22) return null;
  const o = interpolate(best, [0, 0.22], [1, 0]);
  return <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 50%, rgba(255,255,255,1) 0%, rgba(255,214,234,0.9) 60%, rgba(255,160,205,0.8) 100%)', opacity: o, pointerEvents: 'none'}} />;
};

const VO_WINDOWS = timeline.scenes.flatMap((s) => s.lines).map((l) => [l.start, l.end]);
const musicVolume = (frame: number) => {
  const t = frame / FPS;
  const speaking = VO_WINDOWS.some(([a, b]) => t > a - 0.1 && t < b + 0.15);
  const fadeOut = interpolate(t, [timeline.durationSec - 1.5, timeline.durationSec], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (speaking ? 0.2 : 0.42) * fadeOut;
};

export const Amorielle: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {timeline.scenes.map((s) => {
        const C = SCENES[s.id];
        return (
          <Sequence key={s.id} from={sec(s.start)} durationInFrames={sec(s.end) - sec(s.start)} name={s.id}>
            {C ? <C /> : <AbsoluteFill style={{background: '#301028'}} />}
          </Sequence>
        );
      })}
      <SceneTransition />
      <Subtitles />
      {/* audio */}
      <Audio src={staticFile('audio/music.wav')} volume={musicVolume} />
      {timeline.scenes.flatMap((s) => s.lines).map((l) => (
        <Sequence key={l.id} from={sec(l.start)} name={`vo ${l.id}`}>
          <Audio src={staticFile(`audio/vo_${l.id}.wav`)} volume={1} />
        </Sequence>
      ))}
      {timeline.sfx.map((x, i) => (
        <Sequence key={i} from={sec(x.at)} durationInFrames={'len' in x && x.len ? sec(x.len as number) : undefined} name={`sfx ${x.id}`}>
          <Audio src={staticFile(`audio/sfx_${x.id}.wav`)} volume={x.vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
