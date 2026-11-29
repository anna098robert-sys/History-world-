// Shared helpers: camera keyframes, speech bubbles, location / year cards.
import React from 'react';
import {C, clamp, ease, easeIn, easeOut, lerp, prog, backOut} from './lib';
import {HAND, Txt} from './fx';

export type Cue = (text: string, frac?: number) => number;
export type ShotProps = {t: number; D: number; cue: Cue};

// ------------------------------------------------------------------ helpers
/** camera keyframes [tStart, cx, cy, z] with eased transitions of `tr` seconds */
export const camAt = (t: number, keys: [number, number, number, number][], tr = 0.9) => {
  let [, cx, cy, z] = keys[0];
  for (let i = 1; i < keys.length; i++) {
    const [ts, x, y, zz] = keys[i];
    const k = ease(prog(t, ts - tr / 2, ts + tr / 2));
    cx = lerp(cx, x, k);
    cy = lerp(cy, y, k);
    z = lerp(z, zz, k);
  }
  return {cx, cy, z};
};
export const fadeWin = (t: number, a: number, b: number, f = 0.25) => clamp(Math.min((t - a) / f, (b - t) / f));

export const Bubble: React.FC<{x: number; y: number; w: number; h: number; text: string; size?: number; tail?: [number, number]; a?: number; think?: boolean; font?: string; color?: string}> = ({
  x, y, w, h, text, size = 46, tail = [-40, 60], a = 1, think, font = HAND, color = C.ink,
}) => {
  if (a <= 0) return null;
  const lines = text.split('\n');
  const k = backOut(clamp(a), 1.8);
  return (
    <g opacity={clamp(a * 3)} transform={`translate(${x},${y}) scale(${Math.max(0.001, k)}) translate(${-x},${-y})`}>
      {think ? (
        <g>
          <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill="#fff" stroke={C.ink} strokeWidth={6} />
          {[18, 12, 8].map((r, i) => (
            <circle key={i} cx={x + tail[0] * ((i + 1) / 3.5) * 1.6} cy={y + (h / 2) * 0.8 + tail[1] * ((i + 1) / 3.5)} r={r} fill="#fff" stroke={C.ink} strokeWidth={5} />
          ))}
        </g>
      ) : (
        <g>
          <path d={`M${x - 30},${y + h / 2 - 12} L${x + tail[0]},${y + h / 2 + tail[1]} L${x + 25},${y + h / 2 - 12} Z`} fill="#fff" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={Math.min(h / 2, 40)} fill="#fff" stroke={C.ink} strokeWidth={6} />
          <path d={`M${x - 27},${y + h / 2 - 4} L${x + tail[0] * 0.95},${y + h / 2 + tail[1] * 0.95} L${x + 22},${y + h / 2 - 4} Z`} fill="#fff" />
        </g>
      )}
      {lines.map((l, i) => (
        <Txt key={i} x={x} y={y + (i - (lines.length - 1) / 2) * size * 1.1} size={size} color={color} font={font} outline={0} shadow={false}>{l}</Txt>
      ))}
    </g>
  );
};

/** top-left location / date card */
export const LocCard: React.FC<{t: number; place: string; date: string; dur?: number}> = ({t, place, date, dur = 4.5}) => {
  if (t < 0 || t > dur + 0.6) return null;
  const k = easeOut(prog(t, 0, 0.5)) - easeIn(prog(t, dur, dur + 0.5));
  const x = lerp(-820, 50, k);
  return (
    <g>
      <rect x={x} y={44} width={760} height={140} rx={18} fill="rgba(10,10,20,0.82)" />
      <rect x={x} y={44} width={14} height={140} fill={C.red} />
      <Txt x={x + 40} y={90} size={42} anchor="start" outline={0}>{place}</Txt>
      <Txt x={x + 40} y={146} size={50} anchor="start" outline={0} color={C.gold}>{date}</Txt>
    </g>
  );
};

/** a big rubber-stamp year in the top right */
export const YearStamp: React.FC<{t: number; year: string; x?: number; y?: number; hold?: number}> = ({t, year, x = 1620, y = 140, hold = 999}) => {
  if (t < 0) return null;
  const k = t < 0.3 ? lerp(2.2, 1, easeOut(t / 0.3)) : 1;
  const a = t < hold ? clamp(t / 0.1) : 1 - prog(t, hold, hold + 0.3);
  if (a <= 0) return null;
  return (
    <g transform={`translate(${x},${y}) rotate(-6) scale(${k})`} opacity={a}>
      <rect x={-210} y={-72} width={420} height={144} rx={16} fill="rgba(255,248,230,0.92)" stroke={C.red} strokeWidth={10} />
      <Txt x={0} y={4} size={110} color={C.red} outline={0} shadow={false}>{year}</Txt>
    </g>
  );
};

