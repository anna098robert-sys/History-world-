import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import timeline from '../timeline.json';

/**
 * Synchronised English subtitles. Markup from the script: *word* = pink,
 * _word_ = yellow, everything else white. The word being spoken gets a
 * little lift. A coloured name tag shows who is talking.
 */
const NAME: Record<string, [string, string]> = {
  noah: ['Noah', '#4a7bff'],
  noah_vo: ['Noah', '#4a7bff'],
  emma: ['Emma', '#ff4f9a'],
  jake: ['Jake', '#3aa35a'],
  mia: ['Mia', '#9a52e0'],
  daniel: ['Daniel', '#3a3a4a'],
  olivia: ['Olivia', '#d8a83a'],
};

type Tok = {w: string; color: string; i: number};
const tokenize = (text: string): Tok[] => {
  const out: Tok[] = [];
  let mode: 'w' | 'p' | 'y' = 'w';
  let i = 0;
  for (const raw of text.split(/\s+/)) {
    let w = raw;
    let m: 'w' | 'p' | 'y' = mode;
    const startP = w.startsWith('*');
    const startY = w.startsWith('_');
    if (startP) m = 'p';
    if (startY) m = 'y';
    w = w.replace(/^[*_]/, '');
    const endP = /\*[^\w]*$/.test(w);
    const endY = /_[^\w]*$/.test(w);
    w = w.replace(/[*_]/g, '');
    out.push({w, color: m === 'p' ? '#ff6fb5' : m === 'y' ? '#ffd84a' : '#ffffff', i: i++});
    mode = (startP || m === 'p') && !endP ? 'p' : (startY || m === 'y') && !endY ? 'y' : 'w';
    if (endP || endY) mode = 'w';
  }
  return out;
};

const LINES = timeline.scenes.flatMap((s) => s.lines);

export const Subtitles: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / timeline.fps;
  const line = LINES.find((l) => t >= l.start - 0.05 && t < l.end + 0.35);
  if (!line) return null;
  const toks = tokenize(line.text);
  const local = (t - line.start) * timeline.fps;
  const pop = interpolate(local, [0, 4, 7], [0.85, 1.05, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fade = interpolate(t, [line.end + 0.2, line.end + 0.35], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // approximate word timing proportional to word length
  const weights = toks.map((k) => 1.5 + k.w.length);
  const total = weights.reduce((a, b) => a + b, 0);
  let acc = 0;
  const p = (t - line.start) / Math.max(0.1, line.end - line.start);
  const activeIdx = toks.findIndex((_, i) => {
    acc += weights[i] / total;
    return p < acc;
  });
  const [name, col] = NAME[line.who] ?? ['', '#fff'];
  const narr = line.who === 'noah_vo';
  return (
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: fade, transform: `scale(${pop})`, pointerEvents: 'none'}}>
      <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 30, color: '#fff', background: col, padding: '2px 18px', borderRadius: 20, border: '4px solid #1a1220', marginBottom: 8, fontStyle: narr ? 'italic' : 'normal'}}>
        {narr ? `${name} (thinking)` : name}
      </div>
      <div style={{maxWidth: 1500, textAlign: 'center', fontFamily: 'Fredoka', fontWeight: 700, fontSize: 60, lineHeight: 1.2, fontStyle: narr ? 'italic' : 'normal'}}>
        {toks.map((k, i) => (
          <span
            key={i}
            style={{
              color: k.color,
              WebkitTextStroke: '10px #1a1220',
              paintOrder: 'stroke fill',
              textShadow: '0 6px 0 rgba(0,0,0,0.3)',
              display: 'inline-block',
              margin: '0 9px',
              transform: i === activeIdx ? 'translateY(-5px) scale(1.06)' : 'none',
            }}
          >
            {k.w}
          </span>
        ))}
      </div>
    </div>
  );
};
