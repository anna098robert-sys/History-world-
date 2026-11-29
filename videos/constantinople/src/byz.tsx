// Constantinople, 1453 — set pieces, props and cast in the doodle style (16:9 world coordinates).
import React from 'react';
import {C, W, H, blinkAt, clamp, easeOut, mixHex, prog, rng} from './lib';
import {Doodle, DoodleProps, CapShape} from './Hero';
import {Glow, HAND, Txt} from './fx';

export const feet = (yFeet: number, s: number) => yFeet - 456 * s;
export const Hero: React.FC<DoodleProps> = (p) => <Doodle blink={blinkAt(p.x * 0.013 + (p.walk ?? 0))} {...p} />;
export const Fill: React.FC<{c: string; a: number}> = ({c, a}) => (a > 0.001 ? <rect x={0} y={0} width={W} height={H} fill={c} opacity={clamp(a)} /> : null);
export const runArms = (t: number, sp = 3): Partial<DoodleProps> => {
  const sw = Math.sin(t * sp * 2 * Math.PI);
  return {walk: t * sp, larm: [0.9 * sw, 0.9], rarm: [0.9 * sw, -0.9]};
};
const S = {stroke: C.ink, strokeLinejoin: 'round' as const};
export const STONE = '#d2bf98';
export const HOUSES = ['#e8d4b0', '#d8b48a', '#c89a72', '#e8c8a0', '#b8a48a', '#f0dcc0'];

// ------------------------------------------------------------------ skies
const SKIES: Record<string, [string, string]> = {
  day: ['#7ec0ee', '#fde8c0'], gold: ['#f2a65a', '#ffe2a0'], dusk: ['#3a3a7a', '#f08a5a'], night: ['#0a1030', '#2c3466'], smoke: ['#5a4e48', '#a8968a'], dawn: ['#2a2a5a', '#c8705a'],
};
export const Sky: React.FC<{id: string; kind?: keyof typeof SKIES; mix?: number; to?: keyof typeof SKIES; stars?: boolean; t?: number; sun?: [number, number] | null}> = ({
  id, kind = 'day', mix = 0, to = 'smoke', stars, t = 0, sun = null,
}) => {
  const [a1, b1] = SKIES[kind];
  const [a2, b2] = SKIES[to];
  const R = rng(4);
  return (
    <g>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(a1, a2, mix)} /><stop offset="1" stopColor={mixHex(b1, b2, mix)} /></linearGradient></defs>
      <rect x={-3000} y={-3000} width={9000} height={8000} fill={`url(#${id})`} />
      {sun && <circle cx={sun[0]} cy={sun[1]} r={70} fill="#fff3b0" opacity={0.95 - mix} />}
      {stars && Array.from({length: 120}).map((_, i) => <circle key={i} cx={-800 + R() * 3600} cy={-600 + R() * 1300} r={1.5 + R() * 2.5} fill="#fff" opacity={0.35 + 0.35 * Math.sin(t * 2 + i)} />)}
    </g>
  );
};

export const Sea: React.FC<{y: number; t: number; x0?: number; x1?: number; color?: string; dark?: number}> = ({y, t, x0 = -2000, x1 = 4000, color = '#3a7ac0', dark = 0}) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={1600} fill={mixHex(color, '#101830', dark)} stroke={C.ink} strokeWidth={5} />
    {Array.from({length: 40}).map((_, i) => <path key={i} d={`M${x0 + (i % 20) * 230 + ((t * 30) % 230)},${y + 30 + Math.floor(i / 20) * 50 + (i % 3) * 14} q20,-10 40,0`} fill="none" stroke="#fff" strokeWidth={4} opacity={0.5 * (1 - dark)} />)}
  </g>
);

// ------------------------------------------------------------------ the Theodosian land walls (side view, seen from outside)
export type Breach = {x: number; d: number; r?: number}; // d = damage 0..1, r = repair 0..1
const crenels = (x0: number, x1: number, y: number, w = 26, gap = 18, h = 22, fill = STONE) => {
  const out: React.ReactNode[] = [];
  for (let x = x0; x < x1 - w / 2; x += w + gap) out.push(<rect key={x} x={x} y={y - h} width={w} height={h} fill={fill} stroke={C.ink} strokeWidth={4} />);
  return out;
};
export const Walls: React.FC<{x0?: number; x1?: number; y: number; breaches?: Breach[]; dark?: number; flags?: number; t?: number; towerGap?: number; banner?: string}> = ({
  x0 = -800, x1 = 2800, y, breaches = [], dark = 0, flags = 0, t = 0, towerGap = 420, banner = '#c8202a',
}) => {
  const st = mixHex(STONE, '#2a2420', dark * 0.8);
  const brick = mixHex('#b8583a', '#2a1a14', dark * 0.8);
  const innerTop = y - 470;
  const outerTop = y - 230;
  const holes = (yy: number, hh: number) => breaches.filter((b) => b.d > 0).map((b, i) => {
    const r = b.r ?? 0;
    const w = 150 * b.d;
    const depth = hh * 0.75 * b.d;
    return (
      <g key={i}>
        <path d={`M${b.x - w},${yy - 2} L${b.x - w * 0.6},${yy + depth * 0.5} L${b.x - w * 0.2},${yy + depth} L${b.x + w * 0.3},${yy + depth * 0.8} L${b.x + w * 0.7},${yy + depth * 0.4} L${b.x + w},${yy - 2} Z`}
          fill={mixHex('#3a3028', '#120e0c', dark)} stroke={C.ink} strokeWidth={5} />
        {r > 0 && <g opacity={r}>
          {[0, 1, 2, 3].map((k) => <rect key={k} x={b.x - w * 0.8 + k * w * 0.42} y={yy + depth * (1 - r)} width={w * 0.38} height={depth * r} fill={['#8a6a3a', '#9a7a4a'][k % 2]} stroke={C.ink} strokeWidth={4} />)}
          <ellipse cx={b.x - w * 0.3} cy={yy + depth * (1 - r) + 10} rx={34} ry={18} fill="#7a5a2a" stroke={C.ink} strokeWidth={4} />
        </g>}
      </g>
    );
  });
  const towers: number[] = [];
  for (let x = x0 + 120; x < x1; x += towerGap) towers.push(x);
  return (
    <g>
      {/* inner wall */}
      <rect x={x0} y={innerTop} width={x1 - x0} height={470} fill={st} stroke={C.ink} strokeWidth={6} />
      {[0.3, 0.55, 0.8].map((f) => <rect key={f} x={x0} y={innerTop + 470 * f} width={x1 - x0} height={16} fill={brick} />)}
      {crenels(x0, x1, innerTop, 26, 18, 24, st)}
      {holes(innerTop, 470)}
      {towers.map((tx, i) => (
        <g key={tx}>
          <rect x={tx - 80} y={innerTop - 110} width={160} height={580} fill={mixHex(i % 2 ? '#c8b48c' : STONE, '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
          {[0.25, 0.5, 0.75].map((f) => <rect key={f} x={tx - 80} y={innerTop - 110 + 580 * f} width={160} height={14} fill={brick} />)}
          {crenels(tx - 80, tx + 80, innerTop - 110, 24, 14, 26, st)}
          <rect x={tx - 16} y={innerTop - 60} width={32} height={50} rx={16} fill="#1a1412" />
          <rect x={tx - 16} y={innerTop + 60} width={32} height={50} rx={16} fill="#1a1412" />
          {flags > 0 && i % 2 === 0 && (
            <g transform={`translate(${tx},${innerTop - 136})`}>
              <line x1={0} y1={0} x2={0} y2={-150 * flags} stroke="#5a3a1a" strokeWidth={8} />
              <path d={`M0,${-150 * flags} q50,${10 + 8 * Math.sin(t * 6 + i)} 100,0 l0,60 q-50,${-10 - 8 * Math.sin(t * 6 + i)} -100,0 Z`} fill={banner} stroke={C.ink} strokeWidth={4} opacity={flags} />
            </g>
          )}
        </g>
      ))}
      {/* outer wall */}
      <rect x={x0} y={outerTop} width={x1 - x0} height={230} fill={mixHex('#c8b08a', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
      <rect x={x0} y={outerTop + 110} width={x1 - x0} height={14} fill={brick} />
      {crenels(x0, x1, outerTop, 22, 16, 20, mixHex('#c8b08a', '#2a2420', dark * 0.8))}
      {holes(outerTop, 230)}
      {/* moat */}
      <rect x={x0} y={y} width={x1 - x0} height={70} fill={mixHex('#4a7aa8', '#141c2a', dark)} stroke={C.ink} strokeWidth={5} />
      <rect x={x0} y={y + 70} width={x1 - x0} height={30} fill={mixHex('#a89070', '#2a2420', dark)} stroke={C.ink} strokeWidth={5} />
    </g>
  );
};

/** the walls seen from inside: a single tall wall with a walkway (for scenes on the walls) */
export const WallTop: React.FC<{x0?: number; x1?: number; y: number; dark?: number}> = ({x0 = -800, x1 = 2800, y, dark = 0}) => {
  const st = mixHex(STONE, '#2a2420', dark * 0.8);
  return (
    <g>
      <rect x={x0} y={y - 120} width={x1 - x0} height={120} fill={st} stroke={C.ink} strokeWidth={6} />
      {crenels(x0, x1, y - 120, 60, 40, 60, st)}
      <rect x={x0} y={y} width={x1 - x0} height={900} fill={mixHex('#b8a07a', '#221c18', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
      {Array.from({length: 40}).map((_, i) => <line key={i} x1={x0 + i * 140} y1={y} x2={x0 + i * 140 - 60} y2={y + 300} stroke={C.ink} strokeWidth={3} opacity={0.25} />)}
    </g>
  );
};

// ------------------------------------------------------------------ cannons, smoke, debris
/** Orban's great bombard: (x, y) = ground under the cradle; muzzle points right (flip for left). fire = 0..1 since the shot */
export const Bombard: React.FC<{x: number; y: number; s?: number; t: number; fire?: number; flip?: boolean; small?: boolean}> = ({x, y, s = 1, t, fire = -1, flip, small}) => {
  const rec = fire >= 0 && fire < 1 ? -40 * Math.exp(-fire * 6) * Math.sin(Math.min(1, fire * 10) * Math.PI / 2) : 0;
  const L = small ? 380 : 620;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
      <rect x={-L / 2 - 40} y={-70} width={L + 40} height={70} fill="#7a5028" stroke={C.ink} strokeWidth={6} />
      {[-L / 2 + 20, L / 2 - 80].map((wx) => <circle key={wx} cx={wx} cy={-10} r={34} fill="#5a3a1a" stroke={C.ink} strokeWidth={6} />)}
      <g transform={`translate(${rec},0) rotate(-6)`}>
        <rect x={-L / 2} y={-200} width={L * 0.4} height={130} rx={20} fill="#9a7a3a" stroke={C.ink} strokeWidth={7} />
        <path d={`M${-L / 2 + L * 0.38},-190 L${L / 2},-210 L${L / 2},-60 L${-L / 2 + L * 0.38},-80 Z`} fill="#b8903a" stroke={C.ink} strokeWidth={7} />
        {[0.15, 0.3, 0.55, 0.8].map((f) => <rect key={f} x={-L / 2 + L * f} y={-206 + f * 4} width={20} height={146 - f * 10} fill="#8a6a2a" stroke={C.ink} strokeWidth={4} />)}
        <ellipse cx={L / 2} cy={-135} rx={22} ry={76} fill="#2a1e14" stroke={C.ink} strokeWidth={6} />
        {fire >= 0 && fire < 0.35 && <g>
          <Glow id={`bf${Math.round(x)}`} x={L / 2 + 120} y={-135} r={320} color="#ffd060" a={1 - fire * 2.5} />
          <path d={`M${L / 2},-135 l${180 * (1 - fire)},-70 l-40,50 l${140 * (1 - fire)},20 l-140,20 l40,50 Z`} fill="#ffb03a" stroke={C.ink} strokeWidth={5} />
        </g>}
      </g>
      {fire >= 0 && fire < 4 && Array.from({length: 9}).map((_, i) => {
        const u = clamp(fire * (0.6 + (i % 3) * 0.2));
        return <circle key={i} cx={L / 2 + 60 + u * (180 + i * 40)} cy={-150 - u * (60 + i * 18) + (i % 2) * 30} r={40 + u * 90} fill={['#b8b0a8', '#a8a098', '#c8c0b8'][i % 3]} stroke={C.ink} strokeWidth={4} opacity={(1 - u) * 0.9} />;
      })}
    </g>
  );
};

export const Ball: React.FC<{x: number; y: number; r?: number; rot?: number}> = ({x, y, r = 40, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`}>
    <circle r={r} fill="#a89c8a" stroke={C.ink} strokeWidth={5} />
    <path d={`M${-r * 0.5},${-r * 0.2} q${r * 0.3},${-r * 0.4} ${r * 0.7},${-r * 0.2}`} fill="none" stroke="#7a6e5e" strokeWidth={4} />
    <circle cx={r * 0.3} cy={r * 0.3} r={r * 0.15} fill="#8a7e6e" />
  </g>
);

/** dust & smoke cloud bursting from (x, y), u = 0..1 progress */
export const Impact: React.FC<{x: number; y: number; u: number; s?: number; seed?: number}> = ({x, y, u, s = 1, seed = 1}) => {
  if (u <= 0 || u >= 1) return null;
  const R = rng(seed);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {u < 0.25 && <Glow id={`im${seed}${Math.round(x)}`} x={0} y={0} r={260} color="#ffd060" a={1 - u * 4} />}
      {Array.from({length: 14}).map((_, i) => {
        const a = R() * Math.PI * 2;
        const d = 60 + R() * 220;
        return <circle key={i} cx={Math.cos(a) * d * easeOut(u)} cy={Math.sin(a) * d * 0.7 * easeOut(u) - 60 * u} r={(40 + R() * 50) * (0.5 + u)} fill={['#c8bca8', '#b0a490', '#d8ccb8'][i % 3]} stroke={C.ink} strokeWidth={4} opacity={(1 - u) * 0.95} />;
      })}
      {Array.from({length: 12}).map((_, i) => {
        const a = -Math.PI * (0.1 + R() * 0.8);
        const v = 400 + R() * 500;
        const tx = Math.cos(a) * v * u * (R() > 0.5 ? 1 : -1);
        const ty = Math.sin(a) * v * u + 900 * u * u;
        return <rect key={'d' + i} x={tx - 14} y={ty - 10} width={28} height={20} fill={i % 3 ? STONE : '#b8583a'} stroke={C.ink} strokeWidth={3} transform={`rotate(${u * 600 + i * 40} ${tx} ${ty})`} />;
      })}
    </g>
  );
};

export const SmokeBank: React.FC<{y: number; t: number; a?: number; x0?: number; x1?: number; seed?: number}> = ({y, t, a = 0.8, x0 = -400, x1 = 2400, seed = 2}) => {
  const R = rng(seed);
  return (
    <g opacity={a}>
      {Array.from({length: 26}).map((_, i) => {
        const x = x0 + ((R() * (x1 - x0) + t * 20) % (x1 - x0));
        return <circle key={i} cx={x} cy={y + (R() - 0.5) * 80 + Math.sin(t + i) * 10} r={80 + R() * 70} fill={['#9a908a', '#8a807a', '#aaa098'][i % 3]} />;
      })}
    </g>
  );
};

/** drifting dust motes over the whole frame (screen space) */
export const Dust: React.FC<{t: number; n?: number; a?: number; color?: string}> = ({t, n = 70, a = 0.6, color = '#e8d8b8'}) => {
  const R = rng(9);
  return (
    <g opacity={a}>
      {Array.from({length: n}).map((_, i) => {
        const x = ((R() * W + t * (20 + R() * 40)) % W);
        const y = ((R() * H + Math.sin(t * 0.7 + i) * 30 - t * 10) % H + H) % H;
        return <circle key={i} cx={x} cy={y} r={2 + R() * 4} fill={color} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ the city
export const ByzHouse: React.FC<{x: number; y: number; w?: number; h?: number; c?: string; dark?: number; balcony?: boolean}> = ({x, y, w = 260, h = 300, c = HOUSES[0], dark = 0, balcony}) => {
  const wall = mixHex(c, '#2a2420', dark * 0.8);
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={C.ink} strokeWidth={6} />
      <path d={`M${x - 16},${y - h} L${x + w / 2},${y - h - 60} L${x + w + 16},${y - h} Z`} fill={mixHex('#b8583a', '#2a1a14', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
      <rect x={x} y={y - h + 40} width={w} height={10} fill={mixHex('#b8583a', '#2a1a14', dark * 0.8)} />
      {[0.25, 0.75].map((f) => <path key={f} d={`M${x + w * f - 22},${y - h * 0.45} L${x + w * f - 22},${y - h * 0.7} C${x + w * f - 22},${y - h * 0.8} ${x + w * f + 22},${y - h * 0.8} ${x + w * f + 22},${y - h * 0.7} L${x + w * f + 22},${y - h * 0.45} Z`} fill={mixHex('#3a2a20', '#0a0808', dark)} stroke={C.ink} strokeWidth={4} />)}
      <path d={`M${x + w / 2 - 34},${y} L${x + w / 2 - 34},${y - 110} C${x + w / 2 - 34},${y - 150} ${x + w / 2 + 34},${y - 150} ${x + w / 2 + 34},${y - 110} L${x + w / 2 + 34},${y} Z`} fill={mixHex('#6a3a20', '#120c0a', dark)} stroke={C.ink} strokeWidth={5} />
      {balcony && <g><rect x={x + 20} y={y - h * 0.42} width={w - 40} height={16} fill="#7a4a22" stroke={C.ink} strokeWidth={4} />
        {Array.from({length: 6}).map((_, i) => <line key={i} x1={x + 30 + i * ((w - 60) / 5)} y1={y - h * 0.42} x2={x + 30 + i * ((w - 60) / 5)} y2={y - h * 0.42 - 40} stroke="#7a4a22" strokeWidth={5} />)}</g>}
    </g>
  );
};

export const Church: React.FC<{x: number; y: number; s?: number; dark?: number}> = ({x, y, s = 1, dark = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-140} y={-200} width={280} height={200} fill={mixHex('#e0c8a0', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
    {[-1, 0, 1].map((k) => <path key={k} d={`M${k * 80 - 20},-60 L${k * 80 - 20},-130 C${k * 80 - 20},-160 ${k * 80 + 20},-160 ${k * 80 + 20},-130 L${k * 80 + 20},-60 Z`} fill="#3a2a20" stroke={C.ink} strokeWidth={4} />)}
    <rect x={-70} y={-250} width={140} height={50} fill={mixHex('#d8b890', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={5} />
    <path d="M-80,-250 C-80,-350 80,-350 80,-250 Z" fill={mixHex('#8aa8b8', '#2a3038', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
    <line x1={0} y1={-325} x2={0} y2={-380} stroke={C.ink} strokeWidth={6} />
    <line x1={-18} y1={-362} x2={18} y2={-362} stroke={C.ink} strokeWidth={6} />
  </g>
);

/** Hagia Sophia: (x, y) = base centre, width ~1000*s. minarets 0..1 rise; mosque = crescent finial instead of cross */
export const HagiaSophia: React.FC<{x: number; y: number; s?: number; dark?: number; minarets?: number; mosque?: boolean; glow?: number}> = ({x, y, s = 1, dark = 0, minarets = 0, mosque, glow = 0}) => {
  const wall = mixHex('#e8b890', '#2a2420', dark * 0.8);
  const dome = mixHex('#a8b8c0', '#2a3038', dark * 0.8);
  const Minaret: React.FC<{mx: number}> = ({mx}) => {
    const h = 620 * minarets;
    return h > 2 ? (
      <g>
        <rect x={mx - 22} y={-h} width={44} height={h} fill={mixHex('#f0e4d0', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={5} />
        {minarets > 0.6 && <rect x={mx - 34} y={-h * 0.72} width={68} height={16} fill={mixHex('#f0e4d0', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={4} />}
        <path d={`M${mx - 26},${-h} L${mx},${-h - 90 * minarets} L${mx + 26},${-h} Z`} fill={mixHex('#6a7a88', '#1a2028', dark)} stroke={C.ink} strokeWidth={5} />
      </g>
    ) : null;
  };
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      {glow > 0 && <Glow id={`hs${Math.round(x)}`} x={0} y={-300} r={700} color="#ffd890" a={glow} />}
      <Minaret mx={-470} /><Minaret mx={470} />
      <rect x={-420} y={-180} width={840} height={180} fill={wall} stroke={C.ink} strokeWidth={6} />
      <rect x={-300} y={-300} width={600} height={130} fill={wall} stroke={C.ink} strokeWidth={6} />
      {[-1, 1].map((k) => <path key={k} d={`M${k * 160 - 120},-300 C${k * 160 - 120},-400 ${k * 160 + 120},-400 ${k * 160 + 120},-300 Z`} fill={dome} stroke={C.ink} strokeWidth={6} />)}
      <rect x={-200} y={-360} width={400} height={70} fill={wall} stroke={C.ink} strokeWidth={6} />
      {Array.from({length: 10}).map((_, i) => <rect key={i} x={-180 + i * 38} y={-350} width={18} height={40} rx={9} fill="#3a2a20" />)}
      <path d="M-210,-360 C-210,-560 210,-560 210,-360 Z" fill={dome} stroke={C.ink} strokeWidth={7} />
      {[-0.6, -0.2, 0.2, 0.6].map((f) => <path key={f} d={`M${f * 200},-500 C${f * 220},-460 ${f * 230},-400 ${f * 210},-362`} fill="none" stroke={C.ink} strokeWidth={3} opacity={0.4} />)}
      {[-360, -200, 200, 360].map((bx) => <path key={bx} d={`M${bx - 30},0 L${bx - 30},-230 L${bx + 30},-260 L${bx + 30},0 Z`} fill={mixHex('#d8a880', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={5} />)}
      {[-120, 0, 120].map((ax) => <path key={ax} d={`M${ax - 26},0 L${ax - 26},-90 C${ax - 26},-120 ${ax + 26},-120 ${ax + 26},-90 L${ax + 26},0 Z`} fill="#3a2a20" stroke={C.ink} strokeWidth={4} />)}
      <line x1={0} y1={-525} x2={0} y2={-590} stroke={C.ink} strokeWidth={7} />
      {mosque ? <path d="M-14,-618 a22,22 0 1,0 28,0 a16,16 0 1,1 -28,0 Z" fill="#d8b04a" stroke={C.ink} strokeWidth={4} />
        : <line x1={-22} y1={-570} x2={22} y2={-570} stroke={C.ink} strokeWidth={7} />}
    </g>
  );
};

/** distant city skyline: houses, churches, Hagia Sophia */
export const Skyline: React.FC<{y: number; dark?: number; hs?: number; seed?: number; minarets?: number; mosque?: boolean; s?: number}> = ({y, dark = 0, hs = 960, seed = 3, minarets = 0, mosque, s = 1}) => {
  const R = rng(seed);
  return (
    <g>
      {Array.from({length: 22}).map((_, i) => {
        const x = -500 + i * 140 + R() * 40;
        const h = 60 + R() * 90;
        return <g key={i}><rect x={x} y={y - h} width={120} height={h} fill={mixHex(HOUSES[i % 6], '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={4} />
          <path d={`M${x - 8},${y - h} L${x + 60},${y - h - 30} L${x + 128},${y - h} Z`} fill={mixHex('#b8583a', '#2a1a14', dark * 0.8)} stroke={C.ink} strokeWidth={4} /></g>;
      })}
      {[hs - 620, hs + 640].map((cx) => <Church key={cx} x={cx} y={y} s={0.45 * s} dark={dark} />)}
      <HagiaSophia x={hs} y={y} s={0.55 * s} dark={dark} minarets={minarets} mosque={mosque} />
    </g>
  );
};

// ------------------------------------------------------------------ ships, chain, camp
export const Galley: React.FC<{x: number; y: number; s?: number; t: number; sail?: string; flip?: boolean; rowing?: boolean; crew?: number; flag?: string}> = ({x, y, s = 1, t, sail = '#e8dcc0', flip, rowing = true, crew = 3, flag = '#c8202a'}) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2 + x * 0.01) * 4}) scale(${flip ? -s : s},${s})`}>
    {rowing && Array.from({length: 8}).map((_, i) => {
      const ph = Math.sin(t * 3 + i * 0.2) * 0.4;
      return <line key={i} x1={-200 + i * 52} y1={-30} x2={-220 + i * 52 + ph * 60} y2={50} stroke="#7a4a22" strokeWidth={6} />;
    })}
    <path d="M-300,-70 L300,-70 C280,-20 220,0 160,0 L-200,0 C-260,0 -300,-30 -320,-80 Z" fill="#8a5a2a" stroke={C.ink} strokeWidth={6} />
    <rect x={-280} y={-80} width={560} height={14} fill="#c8963a" stroke={C.ink} strokeWidth={4} />
    <path d="M300,-70 L380,-90 L310,-50 Z" fill="#7a4a22" stroke={C.ink} strokeWidth={4} />
    <line x1={0} y1={-70} x2={0} y2={-380} stroke="#6a3a1a" strokeWidth={10} />
    <path d={`M0,-370 L${-170 - 10 * Math.sin(t * 2)},-120 L0,-110 Z`} fill={sail} stroke={C.ink} strokeWidth={5} />
    <path d="M0,-380 l60,10 l0,30 l-60,-8 Z" fill={flag} stroke={C.ink} strokeWidth={3} />
    {Array.from({length: crew}).map((_, i) => <g key={i}><circle cx={-180 + i * 110} cy={-110} r={22} fill="#fff" stroke={C.ink} strokeWidth={4} /><path d={`M${-198 + i * 110},-120 C${-198 + i * 110},-150 ${-162 + i * 110},-150 ${-162 + i * 110},-120 Z`} fill="#f2ead8" stroke={C.ink} strokeWidth={3} /></g>)}
  </g>
);

export const Chain: React.FC<{x0: number; x1: number; y: number; t: number; broken?: boolean}> = ({x0, x1, y, t}) => {
  const n = Math.ceil((x1 - x0) / 120);
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const x = x0 + i * 120;
        const bob = Math.sin(t * 2 + i) * 5;
        return <g key={i}><rect x={x + 10} y={y - 18 + bob} width={100} height={36} rx={18} fill="#8a5a2a" stroke={C.ink} strokeWidth={5} />
          {[0, 1, 2].map((k) => <ellipse key={k} cx={x + 30 + k * 30} cy={y - 26 + bob} rx={16} ry={10} fill="none" stroke="#4a4a52" strokeWidth={7} />)}</g>;
      })}
    </g>
  );
};

export const Tent: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#f2ead8'}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-120,0 L-100,-110 L0,-190 L100,-110 L120,0 Z" fill={c} stroke={C.ink} strokeWidth={6} />
    <path d="M-100,-110 L100,-110" stroke="#c8202a" strokeWidth={10} />
    <path d="M-30,0 L0,-90 L30,0 Z" fill="#3a2a20" stroke={C.ink} strokeWidth={4} />
    <line x1={0} y1={-190} x2={0} y2={-240} stroke={C.ink} strokeWidth={5} />
    <circle cx={0} cy={-244} r={8} fill="#d8b04a" stroke={C.ink} strokeWidth={3} />
  </g>
);

export const Banner: React.FC<{x: number; y: number; t: number; c?: string; h?: number}> = ({x, y, t, c = '#c8202a', h = 260}) => (
  <g transform={`translate(${x},${y})`}>
    <line x1={0} y1={0} x2={0} y2={-h} stroke="#5a3a1a" strokeWidth={8} />
    <path d={`M0,${-h} q60,${12 * Math.sin(t * 5 + x)} 120,0 l0,70 q-60,${-12 * Math.sin(t * 5 + x)} -120,0 Z`} fill={c} stroke={C.ink} strokeWidth={4} />
  </g>
);

export const Ox: React.FC<{x: number; y: number; s?: number; t: number; walk?: boolean; flip?: boolean}> = ({x, y, s = 1, t, walk, flip}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    {[-80, -40, 50, 90].map((lx, i) => <line key={lx} x1={lx} y1={-60} x2={lx + (walk ? Math.sin(t * 6 + i * 1.6) * 16 : 0)} y2={0} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />)}
    <path d="M-120,-60 C-130,-150 100,-160 120,-90 L120,-60 Z" fill="#8a6a4a" stroke={C.ink} strokeWidth={6} />
    <ellipse cx={150} cy={-100} rx={50} ry={40} fill="#8a6a4a" stroke={C.ink} strokeWidth={6} />
    <path d="M130,-136 C110,-170 90,-160 100,-150 M170,-136 C190,-170 210,-160 200,-150" fill="none" stroke="#f2ead8" strokeWidth={9} strokeLinecap="round" />
    <circle cx={170} cy={-106} r={5} fill={C.ink} />
    <path d="M-120,-100 C-150,-80 -150,-40 -140,-30" fill="none" stroke={C.ink} strokeWidth={5} />
  </g>
);

/** map of Constantinople: Golden Horn (north), Sea of Marmara (south), land walls (west) */
export const CityMap: React.FC<{x: number; y: number; s?: number; t: number; walls?: number; chain?: number; tracks?: number; camp?: number; ships?: number}> = ({x, y, s = 1, t, walls = 1, chain = 0, tracks = 0, camp = 0, ships = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-520} y={-340} width={1040} height={680} fill="#e8d8b0" stroke={C.ink} strokeWidth={8} />
    <path d="M-520,-340 L520,-340 L520,-160 C300,-120 120,-150 -40,-200 C-160,-240 -320,-250 -520,-230 Z" fill="#8ab8d8" />
    <path d="M-520,340 L520,340 L520,120 C300,180 0,220 -200,240 C-340,250 -440,250 -520,250 Z" fill="#8ab8d8" />
    <path d="M300,-340 L520,-340 L520,340 L360,340 C380,100 340,-100 300,-340 Z" fill="#8ab8d8" />
    <path d="M-280,-215 C-150,-200 0,-160 140,-130 C240,-110 320,-120 360,-60 C400,40 380,140 340,180 C200,230 0,230 -200,240 L-280,240 Z" fill="#f2e2c0" stroke={C.ink} strokeWidth={5} />
    <path d="M-40,-200 C60,-250 200,-260 330,-240 L340,-340 L-60,-340 Z" fill="#e2d2a8" stroke={C.ink} strokeWidth={4} />
    <Txt x={130} y={-290} size={26} color={C.ink} font={HAND} outline={0} shadow={false}>Galata</Txt>
    <Txt x={0} y={-180} size={30} color="#2a5a8a" font={HAND} outline={0} shadow={false}>GOLDEN HORN</Txt>
    <Txt x={20} y={300} size={30} color="#2a5a8a" font={HAND} outline={0} shadow={false}>SEA OF MARMARA</Txt>
    <Txt x={450} y={0} size={26} color="#2a5a8a" font={HAND} outline={0} shadow={false} rot={-90}>BOSPHORUS</Txt>
    <path d={`M-280,-215 L-280,${-215 + 455 * walls}`} stroke="#8a3a2a" strokeWidth={14} strokeLinecap="round" />
    <path d="M-280,-215 C-150,-200 0,-160 140,-130 C240,-110 320,-120 360,-60 C400,40 380,140 340,180 C200,230 0,230 -200,240 L-280,240" fill="none" stroke="#8a3a2a" strokeWidth={6} strokeDasharray="12 8" opacity={walls} />
    <Txt x={60} y={20} size={40} color="#8a3a2a" outline={0} shadow={false}>CONSTANTINOPLE</Txt>
    <g transform="translate(230,-20) scale(0.12)"><HagiaSophia x={0} y={0} /></g>
    {chain > 0 && <path d={`M330,-120 L${330 + (330 - 330)},-120 L${330 - 0},-120 Q340,-180 ${330 + 10 * chain},-240`} stroke="#3a3a42" strokeWidth={8} strokeDasharray="10 6" opacity={chain} />}
    {tracks > 0 && <path d={`M420,-330 C${400 - 200 * tracks},${-330 + 20 * tracks} ${260 - 160 * tracks},-260 ${160 - 120 * tracks + 0},-230`} fill="none" stroke="#7a4a22" strokeWidth={10} strokeDasharray="16 8" opacity={clamp(tracks * 2)} />}
    {ships > 0 && Array.from({length: 6}).map((_, i) => <path key={i} transform={`translate(${-10 + i * 40 - 60 * (1 - ships)},${-205 + (i % 2) * 14})`} d="M-14,0 L14,0 L10,8 L-10,8 Z M0,0 L0,-18 L10,-4 Z" fill="#c8202a" stroke={C.ink} strokeWidth={2} opacity={ships} />)}
    {camp > 0 && Array.from({length: 7}).map((_, i) => <path key={i} transform={`translate(${-400 + (i % 2) * 40},${-160 + i * 60})`} d="M-16,10 L0,-14 L16,10 Z" fill="#f2ead8" stroke="#c8202a" strokeWidth={3} opacity={prog(camp, i / 9, i / 9 + 0.2)} />)}
    {void t}
  </g>
);

// ------------------------------------------------------------------ cast (never a red cap)
const TUN = ['#5a7ab8', '#b85a5a', '#6a9a5a', '#c8a050', '#8a6aa8', '#d8c8a8'];
const HAIR = ['#2a1e14', '#5a3a20', '#1a1a1a', '#8a6a3a'];
const beard = (f: number, c = '#2a1e14') => <path d={`M${-70 + f * 34},20 C${-60 + f * 34},110 ${70 + f * 34},110 ${80 + f * 34},20 C${50 + f * 34},60 ${-40 + f * 34},60 ${-70 + f * 34},20 Z`} fill={c} stroke={C.ink} strokeWidth={4} />;

export const Citizen: React.FC<DoodleProps & {seed?: number}> = ({seed = 0, ...p}) => {
  const st = seed % 4;
  const hair = HAIR[seed % 4];
  let front: React.ReactNode = <path d="M-100,-30 C-100,-120 100,-130 100,-30 C60,-70 -60,-70 -100,-30 Z" fill={hair} stroke={C.ink} strokeWidth={6} />;
  let back: React.ReactNode = null;
  if (st === 1) { const c = ['#d86a6a', '#6a8ad8', '#e8c86a'][seed % 3]; back = <path d="M-118,40 C-130,-110 -60,-140 0,-140 C60,-140 130,-110 118,40 L90,120 L-90,120 Z" fill={c} stroke={C.ink} strokeWidth={6} />;
    front = <path d="M-112,-10 C-110,-120 110,-120 112,-10 C80,-80 -80,-80 -112,-10 Z" fill={c} stroke={C.ink} strokeWidth={6} />; }
  if (st === 2) front = <g>{front}{beard(p.face ?? 0.9, hair)}</g>;
  if (st === 3) front = <g><path d="M-96,-40 C-100,-130 100,-130 96,-40 Z" fill="#7a5a3a" stroke={C.ink} strokeWidth={5} />{beard(p.face ?? 0.9, hair)}</g>;
  return <Doodle cap={false} body={TUN[seed % TUN.length]} blink={blinkAt(seed * 0.9 + p.x * 0.001, seed)} back={back} front={front}
    bodyExtra={<rect x={-62} y={196} width={124} height={14} fill="#7a4a22" stroke={C.ink} strokeWidth={3} />} {...p} />;
};

/** Byzantine defender: conical helmet, mail, red cloak */
export const Defender: React.FC<DoodleProps & {seed?: number}> = ({seed = 0, ...p}) => (
  <Doodle cap={false} body="#8a8a92" blink={blinkAt(seed * 1.1 + 2, seed)}
    back={<path d="M-70,80 L-110,330 L110,330 L70,80 Z" fill="#a82a2a" stroke={C.ink} strokeWidth={5} />}
    front={<g><path d="M-100,-20 C-100,-80 -40,-150 0,-170 C40,-150 100,-80 100,-20 Z" fill="#9a9aa2" stroke={C.ink} strokeWidth={6} />
      <rect x={-104} y={-34} width={208} height={20} fill="#c8a040" stroke={C.ink} strokeWidth={4} />
      {seed % 2 ? beard(p.face ?? 0.9, HAIR[seed % 4]) : null}</g>}
    bodyExtra={<g>{Array.from({length: 4}).map((_, i) => <path key={i} d={`M-50,${120 + i * 40} q25,14 50,0 q25,14 50,0`} fill="none" stroke="#5a5a62" strokeWidth={3} />)}</g>} {...p} />
);

/** Ottoman soldier: white turban (azap) or the tall white börk of the Janissaries */
export const Ottoman: React.FC<DoodleProps & {seed?: number; jan?: boolean}> = ({seed = 0, jan, ...p}) => (
  <Doodle cap={false} body={jan ? '#2a5a9a' : ['#a83a2a', '#3a7a4a', '#c88a2a'][seed % 3]} blink={blinkAt(seed * 0.8 + 1, seed)}
    front={jan ? <g><path d="M-90,-50 L-70,-250 C-40,-280 40,-280 70,-250 L90,-50 Z" fill="#f6efe0" stroke={C.ink} strokeWidth={6} />
      <path d="M70,-250 C120,-220 130,-120 110,-60 C100,-110 90,-180 60,-220 Z" fill="#f6efe0" stroke={C.ink} strokeWidth={5} />
      <rect x={-96} y={-66} width={192} height={26} rx={8} fill="#d8b04a" stroke={C.ink} strokeWidth={4} />{beard(p.face ?? 0.9, '#2a1e14')}</g>
      : <g><ellipse cx={0} cy={-70} rx={112} ry={58} fill="#f6efe0" stroke={C.ink} strokeWidth={6} />
        {[-60, -20, 20, 60].map((d) => <path key={d} d={`M${d - 30},-100 Q${d},-60 ${d + 30},-40`} fill="none" stroke="#c8bca8" strokeWidth={4} />)}
        <path d="M-20,-128 C-20,-150 20,-150 20,-128 Z" fill="#c8202a" stroke={C.ink} strokeWidth={4} />
        {seed % 2 ? beard(p.face ?? 0.9, HAIR[seed % 4]) : null}</g>}
    bodyExtra={<rect x={-64} y={190} width={128} height={18} fill={jan ? '#d8b04a' : '#7a4a22'} stroke={C.ink} strokeWidth={3} />} {...p} />
);

/** Mehmed II: large white turban with a red crown, short dark beard, green kaftan with gold */
export const Mehmed: React.FC<DoodleProps> = (p) => (
  <Doodle cap={false} body="#2a7a4a" blink={blinkAt(1.7, 2)}
    front={<g>
      <path d="M-120,-40 C-150,-140 -60,-200 0,-200 C60,-200 150,-140 120,-40 C80,-70 -80,-70 -120,-40 Z" fill="#fbf6ea" stroke={C.ink} strokeWidth={6} />
      {[-70, -30, 10, 50, 90].map((d) => <path key={d} d={`M${d - 40},-150 Q${d},-100 ${d + 20},-60`} fill="none" stroke="#d8ccb8" strokeWidth={4} />)}
      <path d="M-30,-190 C-30,-240 30,-240 30,-190 Z" fill="#c8202a" stroke={C.ink} strokeWidth={5} />
      <circle cx={0} cy={-150} r={12} fill="#d8b04a" stroke={C.ink} strokeWidth={3} />
      {beard(p.face ?? 0.9, '#3a2418')}
    </g>}
    bodyExtra={<g><path d="M-10,72 L-50,330 M10,72 L50,330" stroke="#d8b04a" strokeWidth={8} /><rect x={-60} y={190} width={120} height={18} fill="#d8b04a" stroke={C.ink} strokeWidth={3} /></g>}
    {...p} />
);

/** Constantine XI: domed gold crown with pendants, grey-streaked beard, purple robe */
export const Emperor: React.FC<DoodleProps> = (p) => (
  <Doodle cap={false} body="#6a2a7a" blink={blinkAt(2.9, 3)}
    front={<g>
      <path d="M-96,-40 L-96,-110 C-96,-170 96,-170 96,-110 L96,-40 Z" fill="#d8b04a" stroke={C.ink} strokeWidth={6} />
      {[-60, -20, 20, 60].map((d) => <circle key={d} cx={d} cy={-80} r={10} fill={d % 40 ? '#c8202a' : '#3a8ac8'} stroke={C.ink} strokeWidth={3} />)}
      {[-1, 1].map((k) => <g key={k}>{[0, 1, 2].map((j) => <circle key={j} cx={k * 100} cy={-30 + j * 22} r={7} fill="#f6efe0" stroke={C.ink} strokeWidth={2} />)}</g>)}
      <line x1={0} y1={-165} x2={0} y2={-200} stroke={C.ink} strokeWidth={6} /><line x1={-14} y1={-188} x2={14} y2={-188} stroke={C.ink} strokeWidth={6} />
      {beard(p.face ?? 0.9, '#6a5a4a')}
    </g>}
    bodyExtra={<g><rect x={-60} y={100} width={120} height={22} fill="#d8b04a" stroke={C.ink} strokeWidth={3} /><path d="M-10,122 L-10,330 L10,330 L10,122 Z" fill="#d8b04a" /></g>}
    {...p} />
);

/** Giovanni Giustiniani: plumed steel helmet, plate armour */
export const Giustiniani: React.FC<DoodleProps> = (p) => (
  <Doodle cap={false} body="#b8bcc4" blink={blinkAt(0.9, 1)}
    front={<g><path d="M-104,-10 C-110,-140 110,-140 104,-10 Z" fill="#c8ccd4" stroke={C.ink} strokeWidth={6} />
      <path d="M0,-120 C30,-200 90,-200 110,-160 C70,-170 40,-150 20,-110 Z" fill="#c8202a" stroke={C.ink} strokeWidth={4} />{beard(p.face ?? 0.9, '#5a3a20')}</g>}
    bodyExtra={<g><rect x={-56} y={110} width={112} height={90} rx={20} fill="#d8dce4" stroke={C.ink} strokeWidth={4} /><path d="M-30,140 L30,140" stroke={C.ink} strokeWidth={3} /></g>}
    {...p} />
);

/** Orban the cannon founder: bushy beard, leather apron, fur hat */
export const Orban: React.FC<DoodleProps> = (p) => (
  <Doodle cap={false} body="#8a5a3a" blink={blinkAt(1.3, 4)}
    front={<g><path d="M-100,-40 C-110,-150 110,-150 100,-40 Z" fill="#5a3a20" stroke={C.ink} strokeWidth={6} />
      {beard(p.face ?? 0.9, '#a86a2a')}</g>}
    bodyExtra={<path d="M-50,120 L50,120 L60,320 L-60,320 Z" fill="#5a3a1a" stroke={C.ink} strokeWidth={4} />} {...p} />
);

export const Spear: React.FC<{len?: number}> = ({len = 260}) => (
  <g><line x1={0} y1={40} x2={0} y2={-len} stroke="#7a4a22" strokeWidth={8} /><path d={`M-12,${-len} L0,${-len - 40} L12,${-len} Z`} fill="#b8bcc4" stroke={C.ink} strokeWidth={3} /></g>
);
export const Shield: React.FC<{c?: string}> = ({c = '#a82a2a'}) => (
  <g><circle r={48} fill={c} stroke={C.ink} strokeWidth={5} /><circle r={12} fill="#d8b04a" stroke={C.ink} strokeWidth={3} /></g>
);
export const Torch: React.FC<{t: number}> = ({t}) => (
  <g><line x1={0} y1={30} x2={0} y2={-60} stroke="#6a3a1a" strokeWidth={9} />
    <path d={`M0,${-80 - 16 * Math.sin(t * 13)} C18,-66 14,-56 0,-54 C-14,-56 -18,-66 0,${-80 - 16 * Math.sin(t * 13)} Z`} fill="#ffb03a" stroke={C.ink} strokeWidth={3} />
    <Glow id={`tc${Math.round(t * 1000) % 7}`} x={0} y={-66} r={90} color="#ffb03a" a={0.5} /></g>
);
export const Shovel: React.FC<{sw?: number}> = ({sw = 0}) => (
  <g transform={`rotate(${30 + sw * 20})`}><line x1={0} y1={0} x2={0} y2={140} stroke="#7a4a22" strokeWidth={8} /><path d="M-22,130 L22,130 L16,184 L-16,184 Z" fill="#8a8a92" stroke={C.ink} strokeWidth={4} /></g>
);
/** the channel logo: the hero's head in a red badge + RED CAP HISTORY */
export const RedCapLogo: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <circle cx={0} cy={0} r={170} fill="#ed3338" stroke={C.ink} strokeWidth={12} />
    <circle cx={0} cy={0} r={140} fill="#fff6e8" stroke={C.ink} strokeWidth={6} />
    <g transform="translate(0,26) scale(0.95)">
      <circle cx={0} cy={0} r={100} fill="#fff" stroke={C.ink} strokeWidth={7} />
      <ellipse cx={-30} cy={-22} rx={9.5} ry={Math.sin(t * 2) > 0.97 ? 1 : 10.5} fill={C.ink} />
      <ellipse cx={32} cy={-25} rx={9.5} ry={Math.sin(t * 2) > 0.97 ? 1 : 10.5} fill={C.ink} />
      <path d="M-16,12 C-8,26 10,26 18,12" fill="none" stroke={C.ink} strokeWidth={5.5} strokeLinecap="round" />
      <CapShape />
    </g>
  </g>
);
