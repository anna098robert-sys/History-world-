// Giza, around 2500 BC — the hero in a tunic, pyramids, the stone interior, torch light and darkness.
import React from 'react';
import {C, W, H, blinkAt, clamp, easeOut, mixHex, rng} from './lib';
import {Doodle, DoodleProps} from './Hero';
import {Glow} from './fx';

export const feet = (yFeet: number, s: number) => yFeet - 456 * s;
export const Fill: React.FC<{c: string; a: number}> = ({c, a}) => (a > 0.001 ? <rect x={0} y={0} width={W} height={H} fill={c} opacity={clamp(a)} /> : null);
export const runArms = (t: number, sp = 3): Partial<DoodleProps> => {
  const sw = Math.sin(t * sp * 2 * Math.PI);
  return {walk: t * sp, larm: [0.9 * sw, 0.9], rarm: [0.9 * sw, -0.9]};
};

/** the hero: same doodle + red cap, in a beige tunic with a brown belt and sandals */
const TUNIC = (
  <g>
    <path d="M-66,300 L-74,340 L74,340 L66,300 Z" fill="#e2d2a8" stroke={C.ink} strokeWidth={5} />
    <rect x={-60} y={196} width={120} height={18} rx={4} fill="#7a4a22" stroke={C.ink} strokeWidth={4} />
    <rect x={-10} y={198} width={20} height={14} fill="#c89a3a" stroke={C.ink} strokeWidth={2} />
  </g>
);
export const Hero: React.FC<DoodleProps> = (p) => <Doodle blink={blinkAt(p.x * 0.013 + (p.walk ?? 0))} body="#e8dab4" bodyExtra={TUNIC} shoe="#a8703a" {...p} />;

// ------------------------------------------------------------------ outside
export const DesertSky: React.FC<{id: string; warm?: number}> = ({id, warm = 0}) => (
  <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={mixHex('#5aa8e8', '#e8803a', warm)} /><stop offset="1" stopColor={mixHex('#fbe6b8', '#ffd08a', warm)} />
    </linearGradient></defs>
    <rect x={-3000} y={-3000} width={9000} height={8000} fill={`url(#${id})`} />
    <circle cx={1600} cy={lerpN(180, 520, warm)} r={80} fill="#fff6c8" />
    <Glow id={`sun${id}`} x={1600} y={lerpN(180, 520, warm)} r={300} color="#fff2b0" a={0.5} />
  </g>
);
const lerpN = (a: number, b: number, k: number) => a + (b - a) * k;

/** a pyramid: (x, y) = base centre, half-width w; casing = smooth white limestone (0..1 finished) */
export const Pyramid: React.FC<{x: number; y: number; w: number; h?: number; casing?: number; entrance?: boolean; dark?: number}> = ({x, y, w, h, casing = 1, entrance, dark = 0}) => {
  const hh = h ?? w * 0.95;
  const lit = mixHex(mixHex('#d8b878', '#f2ead8', casing), '#3a3028', dark);
  const shade = mixHex(mixHex('#b08a50', '#cfc4ae', casing), '#2a2420', dark);
  return (
    <g>
      <path d={`M${x - w},${y} L${x},${y - hh} L${x},${y} Z`} fill={lit} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M${x},${y - hh} L${x + w},${y} L${x},${y} Z`} fill={shade} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
      {casing < 1 && Array.from({length: 12}).map((_, i) => {
        const f = (i + 1) / 13;
        return <line key={i} x1={x - w * (1 - f)} y1={y - hh * f} x2={x + w * (1 - f)} y2={y - hh * f} stroke={C.ink} strokeWidth={2} opacity={0.35 * (1 - casing)} />;
      })}
      {entrance && <g>
        <path d={`M${x - 46},${y - hh * 0.2} L${x},${y - hh * 0.2 - 50} L${x + 46},${y - hh * 0.2} Z`} fill={shade} stroke={C.ink} strokeWidth={5} />
        <rect x={x - 30} y={y - hh * 0.2} width={60} height={56} fill="#1a1410" stroke={C.ink} strokeWidth={5} />
      </g>}
    </g>
  );
};

export const Sand: React.FC<{y: number; warm?: number}> = ({y, warm = 0}) => (
  <g>
    <rect x={-3000} y={y} width={9000} height={2000} fill={mixHex('#e8c88a', '#e8a868', warm)} stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 18}).map((_, i) => <path key={i} d={`M${-1000 + i * 260},${y + 60 + (i % 4) * 70} q60,-24 120,0`} fill="none" stroke="#c8a060" strokeWidth={5} />)}
  </g>
);

export const Nile: React.FC<{y: number; t: number}> = ({y, t}) => (
  <g>
    <path d={`M-2000,${y} C-600,${y - 30} 800,${y + 40} 3000,${y - 10} L3000,${y + 70} C800,${y + 110} -600,${y + 40} -2000,${y + 60} Z`} fill="#3a8ac8" stroke={C.ink} strokeWidth={5} />
    {Array.from({length: 10}).map((_, i) => <path key={i} d={`M${-1600 + i * 450 + ((t * 30) % 450)},${y + 30} q20,-8 40,0`} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6} />)}
    {[-1400, -900, 1500, 2200].map((x) => <Palm key={x} x={x} y={y + 6} s={0.8} />)}
  </g>
);

export const Palm: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-8,0 C-14,-80 4,-160 10,-220 L22,-220 C16,-160 6,-80 12,0 Z" fill="#8a5a2a" stroke={C.ink} strokeWidth={5} />
    {[-140, -100, -60, 60, 100, 140].map((a) => <path key={a} d={`M16,-220 q${a * 0.6},${-30 - Math.abs(a) * 0.2} ${a},${30 + Math.abs(a) * 0.2}`} fill="none" stroke="#3a8a3a" strokeWidth={16} strokeLinecap="round" />)}
  </g>
);

/** limestone block on a wooden sledge */
export const Sledge: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-170,0 L170,0 C200,0 210,-20 196,-30 L-196,-30 Z" fill="#8a5a2a" stroke={C.ink} strokeWidth={6} />
    <rect x={-150} y={-190} width={300} height={160} fill="#e8dcc0" stroke={C.ink} strokeWidth={6} />
    <path d="M-150,-190 L-110,-220 L190,-220 L150,-190 Z" fill="#f6efe0" stroke={C.ink} strokeWidth={6} />
    <path d="M150,-190 L190,-220 L190,-60 L150,-30 Z" fill="#cfc4ae" stroke={C.ink} strokeWidth={6} />
  </g>
);

/** a worker in a white kilt (no cap) */
const HAIR = ['#1a1410', '#2a1e14', '#3a2a1a'];
export const Worker: React.FC<DoodleProps & {seed?: number}> = ({seed = 0, ...p}) => (
  <Doodle cap={false} body={['#c89a6a', '#b88a5a', '#d8aa7a'][seed % 3]} blink={blinkAt(seed * 0.9 + p.x * 0.001, seed)}
    front={seed % 2 ? <path d="M-100,-30 C-100,-120 100,-130 100,-30 C60,-70 -60,-70 -100,-30 Z" fill={HAIR[seed % 3]} stroke={C.ink} strokeWidth={6} />
      : <path d="M-104,-20 C-110,-130 110,-130 104,-20 L120,60 L80,40 L80,-30 L-80,-30 L-80,40 L-120,60 Z" fill="#f2ead8" stroke={C.ink} strokeWidth={6} />}
    bodyExtra={<path d="M-62,220 L62,220 L70,320 L-70,320 Z" fill="#f6efe0" stroke={C.ink} strokeWidth={5} />} {...p} />
);

export const Donkey: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; load?: boolean}> = ({x, y, s = 1, t, flip, load = true}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    {[-60, -30, 40, 70].map((lx, i) => <line key={lx} x1={lx} y1={-50} x2={lx + Math.sin(t * 7 + i * 1.6) * 12} y2={0} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />)}
    <ellipse cx={0} cy={-80} rx={100} ry={44} fill="#9a8a7a" stroke={C.ink} strokeWidth={6} />
    <path d="M80,-100 L130,-170 L170,-150 L130,-90 Z" fill="#9a8a7a" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={168} cy={-152} rx={34} ry={22} fill="#9a8a7a" stroke={C.ink} strokeWidth={6} />
    <path d="M130,-176 L120,-230 L142,-180 Z M146,-176 L150,-232 L160,-178 Z" fill="#9a8a7a" stroke={C.ink} strokeWidth={5} />
    <circle cx={160} cy={-160} r={4} fill={C.ink} />
    {load && <g><rect x={-60} y={-150} width={50} height={60} fill="#c8a060" stroke={C.ink} strokeWidth={4} /><rect x={0} y={-150} width={50} height={60} fill="#c8a060" stroke={C.ink} strokeWidth={4} /></g>}
  </g>
);

// ------------------------------------------------------------------ inside
const BLOCK = '#c8b08a';
/** a wall of stone blocks between x0..x1, y0..y1; granite = red Aswan granite */
export const BlockWall: React.FC<{x0: number; x1: number; y0: number; y1: number; granite?: boolean; seed?: number}> = ({x0, x1, y0, y1, granite, seed = 1}) => {
  const R = rng(seed);
  const rows: React.ReactNode[] = [];
  const bh = granite ? 120 : 90;
  for (let y = y0, r = 0; y < y1; y += bh, r++) {
    let x = x0 - (r % 2) * 80;
    while (x < x1) {
      const bw = (granite ? 220 : 160) + Math.round(R() * 60);
      const c = granite ? ['#9a4a3a', '#a85a48', '#8a4234'][Math.floor(R() * 3)] : [BLOCK, '#bca480', '#d2bc96'][Math.floor(R() * 3)];
      rows.push(<rect key={`${r}-${x}`} x={x} y={y} width={bw} height={bh} fill={c} stroke={C.ink} strokeWidth={4} />);
      if (granite && R() < 0.5) rows.push(<circle key={`d${r}-${x}`} cx={x + R() * bw} cy={y + R() * bh} r={3} fill="#3a1a14" opacity={0.6} />);
      x += bw;
    }
  }
  return <g>{rows}</g>;
};

/** flickering torch flame at its tip (local 0,0 = handle grip) */
export const Torch: React.FC<{t: number; lit?: number}> = ({t, lit = 1}) => {
  const fl = 1 + 0.15 * Math.sin(t * 13) + 0.08 * Math.sin(t * 29);
  return (
    <g>
      <line x1={0} y1={30} x2={0} y2={-70} stroke="#6a3a1a" strokeWidth={10} strokeLinecap="round" />
      <rect x={-12} y={-90} width={24} height={26} rx={6} fill="#5a3a1a" stroke={C.ink} strokeWidth={3} />
      {lit > 0 && <g opacity={lit}>
        <path d={`M0,${-90 - 56 * fl} C26,-120 22,-96 0,-92 C-22,-96 -26,-120 0,${-90 - 56 * fl} Z`} fill="#ffb03a" stroke={C.ink} strokeWidth={3} />
        <path d={`M0,${-96 - 30 * fl} C12,-112 10,-100 0,-98 C-10,-100 -12,-112 0,${-96 - 30 * fl} Z`} fill="#fff2a0" />
      </g>}
      {lit <= 0 && [0, 1, 2].map((k) => <circle key={k} cx={Math.sin(t * 2 + k) * 10} cy={-100 - ((t * 30 + k * 20) % 60)} r={8} fill="#888" opacity={0.4} />)}
    </g>
  );
};

/** darkness with a pool of torch light at (x, y) — world coordinates, put it last inside the camera */
export const Dark: React.FC<{x: number; y: number; r?: number; a?: number; t?: number; id: string; color?: string}> = ({x, y, r = 520, a = 0.96, t = 0, id, color = '#05030a'}) => {
  const rr = r * (1 + 0.04 * Math.sin(t * 11) + 0.03 * Math.sin(t * 23));
  return (
    <g>
      <defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={Math.max(rr, 1)}>
        <stop offset="0" stopColor={color} stopOpacity={0} />
        <stop offset="0.35" stopColor={color} stopOpacity={0.08 * a} />
        <stop offset="1" stopColor={color} stopOpacity={a} />
      </radialGradient></defs>
      <rect x={-6000} y={-6000} width={14000} height={14000} fill={`url(#${id})`} />
      <circle cx={x} cy={y} r={rr * 0.45} fill="#ffb050" opacity={0.08} />
    </g>
  );
};

/** heavy stone slab (portcullis) in a doorway; drop = 0 (raised) .. 1 (closed) */
export const Slab: React.FC<{x: number; y: number; w?: number; h?: number; drop: number; granite?: boolean}> = ({x, y, w = 280, h = 380, drop, granite = true}) => (
  <g>
    <rect x={x - w / 2 - 30} y={y - h - 40} width={w + 60} height={h + 40} fill="#1a1410" stroke={C.ink} strokeWidth={6} />
    <g transform={`translate(0,${-h * (1 - easeOut(clamp(drop)) ** 1)})`}>
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill={granite ? '#8a4234' : BLOCK} stroke={C.ink} strokeWidth={7} />
      <path d={`M${x - w / 2 + 20},${y - h + 40} L${x + w / 2 - 40},${y - h + 30} M${x - w / 2 + 30},${y - h * 0.5} L${x + w / 2 - 20},${y - h * 0.55}`} stroke="#5a2a20" strokeWidth={4} />
      {Array.from({length: 18}).map((_, i) => <circle key={i} cx={x - w / 2 + 20 + (i * 37) % (w - 40)} cy={y - h + 30 + (i * 53) % (h - 60)} r={3} fill="#3a1a14" opacity={0.6} />)}
    </g>
    <rect x={x - w / 2 - 50} y={y - h - 70} width={w + 100} height={40} fill={BLOCK} stroke={C.ink} strokeWidth={6} />
  </g>
);

/** dust burst from (x, y) along the floor, u = 0..1 */
export const DustBurst: React.FC<{x: number; y: number; u: number; s?: number; seed?: number}> = ({x, y, u, s = 1, seed = 2}) => {
  if (u <= 0 || u >= 1) return null;
  const R = rng(seed);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {Array.from({length: 14}).map((_, i) => {
        const dir = R() > 0.5 ? 1 : -1;
        const d = 80 + R() * 340;
        return <circle key={i} cx={dir * d * easeOut(u)} cy={-20 - R() * 120 * u} r={(30 + R() * 50) * (0.6 + u)} fill={['#c8b08a', '#b8a07a', '#d8c4a0'][i % 3]} opacity={(1 - u) * 0.85} />;
      })}
    </g>
  );
};

/** falling grit from the ceiling (screen space), a = intensity */
export const Grit: React.FC<{t: number; a: number; x0?: number; x1?: number}> = ({t, a, x0 = 0, x1 = W}) => {
  if (a <= 0) return null;
  const R = rng(7);
  return (
    <g opacity={clamp(a)}>
      {Array.from({length: 50}).map((_, i) => {
        const x = x0 + R() * (x1 - x0);
        const y = ((R() * H + t * (300 + R() * 300)) % H);
        return <rect key={i} x={x} y={y} width={4} height={8} fill="#c8b08a" />;
      })}
    </g>
  );
};

export const Motes: React.FC<{t: number; x: number; y: number; w: number; h: number; n?: number}> = ({t, x, y, w, h, n = 30}) => {
  const R = rng(3);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const mx = x + ((R() * w + Math.sin(t * 0.7 + i) * 20) % w);
        const my = y + ((R() * h - t * 12 + h * 10) % h);
        return <circle key={i} cx={mx} cy={my} r={2 + R() * 3} fill="#fff6d0" opacity={0.7} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ treasures, sarcophagus, mouse
export const Chest: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-110} y={-110} width={220} height={110} fill="#c89a2a" stroke={C.ink} strokeWidth={6} />
    <path d="M-120,-110 C-120,-170 120,-170 120,-110 Z" fill="#d8aa3a" stroke={C.ink} strokeWidth={6} />
    {[-70, 0, 70].map((dx) => <rect key={dx} x={dx - 8} y={-160} width={16} height={160} fill="#e8c860" stroke={C.ink} strokeWidth={3} />)}
    <rect x={-120} y={-118} width={240} height={14} fill="#3a6ab8" stroke={C.ink} strokeWidth={3} />
    {Math.sin(t * 2.3 + x) > 0.85 && <path transform="translate(60,-140)" d="M0,-16 L4,-4 L16,0 L4,4 L0,16 L-4,4 L-16,0 L-4,-4 Z" fill="#fffbd0" />}
  </g>
);
export const Jar: React.FC<{x: number; y: number; s?: number; gold?: boolean}> = ({x, y, s = 1, gold}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-30,-160 L30,-160 L36,-130 C80,-100 80,-20 40,0 L-40,0 C-80,-20 -80,-100 -36,-130 Z" fill={gold ? '#d8aa3a' : '#e8dcc0'} stroke={C.ink} strokeWidth={5} />
    <rect x={-40} y={-176} width={80} height={20} rx={6} fill={gold ? '#e8c860' : '#c8a060'} stroke={C.ink} strokeWidth={4} />
    <path d="M-50,-80 L50,-80" stroke="#3a6ab8" strokeWidth={8} />
  </g>
);
export const Statue: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-70} y={-40} width={140} height={40} fill="#3a2a1a" stroke={C.ink} strokeWidth={5} />
    <path d="M-40,-40 L-30,-200 L30,-200 L40,-40 Z" fill="#2a2a32" stroke={C.ink} strokeWidth={5} />
    <path d="M-50,-200 L-40,-290 L-10,-260 L10,-260 L40,-290 L50,-200 Z" fill="#2a2a32" stroke={C.ink} strokeWidth={5} />
    <path d="M-50,-200 L50,-200 L40,-180 L-40,-180 Z" fill="#d8aa3a" stroke={C.ink} strokeWidth={4} />
    <circle cx={14} cy={-232} r={6} fill="#d8aa3a" />
  </g>
);
/** carved relief panel: ankh, eye, bird, reed rows (decoration only) */
export const Relief: React.FC<{x: number; y: number; w: number; h: number; a?: number}> = ({x, y, w, h, a = 0.55}) => (
  <g opacity={a}>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#7a5a3a" strokeWidth={5} />
    {Array.from({length: Math.floor(w / 90)}).map((_, i) => {
      const cx = x + 45 + i * 90;
      const k = i % 4;
      return <g key={i} transform={`translate(${cx},${y + h / 2})`} stroke="#6a4a2a" strokeWidth={6} fill="none">
        {k === 0 && <g><ellipse cx={0} cy={-36} rx={16} ry={22} /><line x1={0} y1={-14} x2={0} y2={46} /><line x1={-26} y1={0} x2={26} y2={0} /></g>}
        {k === 1 && <g><path d="M-30,0 C-10,-24 10,-24 30,0 C10,20 -10,20 -30,0 Z" /><circle r={7} fill="#6a4a2a" /><path d="M-6,16 L-14,44" /></g>}
        {k === 2 && <g><path d="M-26,20 C-20,-20 10,-30 26,-10 L40,-14 L28,0 C20,24 -10,30 -26,20 Z" /><line x1={-6} y1={26} x2={-10} y2={46} /><line x1={6} y1={26} x2={4} y2={46} /></g>}
        {k === 3 && <g>{[-20, 0, 20].map((dx) => <path key={dx} d={`M${dx},40 L${dx},-30 L${dx + 8},-44`} />)}</g>}
      </g>;
    })}
  </g>
);

export const Sarcophagus: React.FC<{x: number; y: number; s?: number; lid?: number; shake?: number; t?: number}> = ({x, y, s = 1, lid = 0, shake = 0, t = 0}) => {
  const jx = shake * Math.sin(t * 45) * 4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <rect x={-300} y={-220} width={600} height={220} fill="#8a4234" stroke={C.ink} strokeWidth={7} />
      <rect x={-300} y={-60} width={600} height={60} fill="#7a382c" stroke={C.ink} strokeWidth={5} />
      {Array.from({length: 24}).map((_, i) => <circle key={i} cx={-280 + (i * 53) % 560} cy={-200 + (i * 37) % 180} r={3} fill="#3a1a14" opacity={0.6} />)}
      <g transform={`translate(${lid * 140 + jx},${-lid * 10})`}>
        <rect x={-320} y={-262} width={640} height={46} fill="#9a4a3a" stroke={C.ink} strokeWidth={7} />
        <path d="M-320,-262 L-300,-286 L300,-286 L320,-262 Z" fill="#a85a48" stroke={C.ink} strokeWidth={6} />
      </g>
      {lid > 0.02 && <rect x={-300 + 0} y={-222} width={Math.min(600, lid * 140)} height={10} fill="#0a0604" />}
    </g>
  );
};

export const Mouse: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; run?: boolean}> = ({x, y, s = 1, t, flip, run}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <path d={`M-60,-20 C-120,-10 -140,${-40 + Math.sin(t * 12) * 10} -170,-30`} fill="none" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    {run && [-30, 20].map((lx, i) => <line key={lx} x1={lx} y1={-6} x2={lx + Math.sin(t * 30 + i * 3) * 14} y2={6} stroke={C.ink} strokeWidth={6} strokeLinecap="round" />)}
    <ellipse cx={0} cy={-30} rx={64} ry={36} fill="#a8a0a0" stroke={C.ink} strokeWidth={6} />
    <ellipse cx={60} cy={-44} rx={36} ry={28} fill="#a8a0a0" stroke={C.ink} strokeWidth={6} />
    <circle cx={50} cy={-80} r={20} fill="#c8b8b8" stroke={C.ink} strokeWidth={5} />
    <circle cx={50} cy={-80} r={9} fill="#f0a8b0" />
    <circle cx={74} cy={-50} r={5} fill={C.ink} />
    <circle cx={96} cy={-40} r={6} fill="#f08090" stroke={C.ink} strokeWidth={2} />
    {[-6, 4].map((dy) => <line key={dy} x1={92} y1={-40 + dy} x2={120} y2={-44 + dy * 2} stroke={C.ink} strokeWidth={2} />)}
  </g>
);
