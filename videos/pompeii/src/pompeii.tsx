// Pompeii, 79 AD — set pieces, props and cast in the doodle style (16:9 world coordinates).
import React from 'react';
import {C, W, H, blinkAt, clamp, easeOut, mixHex, prog, rng} from './lib';
import {Doodle, DoodleProps, CapShape} from './Hero';
import {Glow, HAND, TITLE, Txt} from './fx';

export const feet = (yFeet: number, s: number) => yFeet - 456 * s;
export const Hero: React.FC<DoodleProps> = (p) => <Doodle blink={blinkAt(p.x * 0.013 + (p.walk ?? 0))} {...p} />;
export const Fill: React.FC<{c: string; a: number}> = ({c, a}) => (a > 0.001 ? <rect x={0} y={0} width={W} height={H} fill={c} opacity={clamp(a)} /> : null);
export const runArms = (t: number, sp = 3): Partial<DoodleProps> => {
  const sw = Math.sin(t * sp * 2 * Math.PI);
  return {walk: t * sp, larm: [0.9 * sw, 0.9], rarm: [0.9 * sw, -0.9]};
};
export const WALLS = ['#c8423a', '#e0a24a', '#f0dcb0', '#b85a3a', '#e8c890'];
const S = {stroke: C.ink, strokeLinejoin: 'round' as const};

// ------------------------------------------------------------------ sky, Vesuvius, eruption
export const Sky: React.FC<{id: string; dark: number; modern?: boolean; sun?: [number, number]}> = ({id, dark, modern, sun = [1600, 170]}) => {
  const top = mixHex(modern ? '#6ab8f0' : '#7ec0ee', '#140f0e', dark);
  const bot = mixHex(modern ? '#e6f4fc' : '#fde8c0', '#3e2c22', dark);
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="1" stopColor={bot} />
        </linearGradient>
      </defs>
      <rect x={-3000} y={-3000} width={9000} height={8000} fill={`url(#${id})`} />
      {dark < 0.3 && <circle cx={sun[0]} cy={sun[1]} r={70} fill="#fff3b0" opacity={1 - dark * 3} />}
    </g>
  );
};

/** Mount Vesuvius: (x, y) = base centre, width ~1520*s, crater at y - 490*s */
export const Vesuvius: React.FC<{x: number; y: number; s?: number; dark?: number; glow?: number; id?: string}> = ({x, y, s = 1, dark = 0, glow = 0, id = 'v'}) => {
  const body = mixHex('#7a8a5a', '#2a2420', dark);
  const shade = mixHex('#5a6a44', '#1a1614', dark);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <path d="M-760,0 C-560,-120 -380,-330 -170,-470 L-120,-490 L-60,-450 L40,-460 L110,-500 C300,-360 520,-140 760,0 Z" fill={body} {...S} strokeWidth={8} />
      <path d="M-120,-490 L-60,-450 L-160,-200 L-300,-80 L-420,0 L-760,0 C-560,-120 -380,-330 -170,-470 Z" fill={shade} opacity={0.6} />
      <path d="M110,-500 C200,-420 260,-320 300,-220 M-170,-470 C-210,-380 -260,-300 -330,-220" fill="none" stroke={C.ink} strokeWidth={4} opacity={0.4} />
      {dark < 0.5 && [[-300, -60], [-180, -40], [200, -50], [350, -30], [480, -20]].map(([vx, vy], i) => (
        <g key={i} opacity={1 - dark * 2}>{[0, 1, 2].map((k) => <circle key={k} cx={vx + k * 22} cy={vy} r={8} fill="#4a6a3a" />)}</g>
      ))}
      {glow > 0 && <g opacity={glow}>
        <path d="M-60,-450 C-40,-300 -90,-200 -40,-60 M40,-460 C70,-330 30,-230 90,-120" fill="none" stroke="#ff7a1a" strokeWidth={14} strokeLinecap="round" />
        <Glow id={`vg${id}`} x={-10} y={-470} r={260} color="#ff6a1a" a={0.9} />
      </g>}
    </g>
  );
};

/** Plinian eruption column from (x, y); k = 0..1 growth; umbrella-pine top */
export const Column: React.FC<{x: number; y: number; t: number; k: number; s?: number; spread?: number; h?: number; id?: string}> = ({x, y, t, k, s = 1, spread = 1, h: h0 = 1500, id = 'c'}) => {
  if (k <= 0) return null;
  const R = rng(17);
  const h = h0 * easeOut(k);
  const puffs: React.ReactNode[] = [];
  const N = 30;
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1);
    const show = f <= k * 1.05;
    const yy = -h * f;
    const w = 60 + f * 280;
    for (let j = 0; j < 2; j++) {
      const rx = (R() - 0.5) * w + Math.sin(t * 1.4 + i + j * 2) * 12;
      const r = 55 + f * 85 + R() * 25;
      const dy = (R() - 0.5) * 30;
      if (show) puffs.push(<circle key={`${i}${j}`} cx={rx} cy={yy + dy} r={r * (0.92 + 0.08 * Math.sin(t * 2 + i))} fill={['#5a4e48', '#6a5e56', '#4e443e'][(i + j) % 3]} stroke={C.ink} strokeWidth={5} />);
    }
  }
  const top: React.ReactNode[] = [];
  if (k > 0.5) {
    const u = easeOut(prog(k, 0.5, 1)) * spread;
    for (let i = 0; i < 22; i++) {
      const a = (i / 21 - 0.5) * 2;
      const r = 110 + R() * 80;
      top.push(<circle key={i} cx={a * 620 * u + (R() - 0.5) * 60} cy={-h - 60 + a * a * 140 * u + (R() - 0.5) * 80 + Math.sin(t + i) * 10} r={r * (0.55 + 0.45 * u)}
        fill={['#4a403a', '#5a4e48', '#3e3632'][i % 3]} stroke={C.ink} strokeWidth={5} />);
    }
  }
  const flash = Math.sin(t * 9.3) > 0.9 && k > 0.4;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow id={`cg${id}`} x={0} y={-40} r={340} color="#ff6a1a" a={0.75} />
      {puffs}
      {top}
      {flash && <path d={`M-90,${-h * 0.75} l70,90 l-50,14 l90,130`} fill="none" stroke="#fff7a0" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />}
      {[0, 1, 2, 3, 4].map((i) => {
        const ph = (t * 0.9 + i / 5) % 1;
        return <circle key={'b' + i} cx={(i - 2) * 60 + ph * (i - 2) * 140} cy={-60 - ph * 260 + ph * ph * 380} r={10} fill="#ff8a2a" stroke={C.ink} strokeWidth={3} opacity={1 - ph} />;
      })}
    </g>
  );
};

/** falling ash flakes + pumice stones, in screen space */
export const AshFall: React.FC<{t: number; n?: number; a?: number; speed?: number; seed?: number; stones?: boolean; wind?: number}> = ({t, n = 160, a = 1, speed = 160, seed = 1, stones, wind = 40}) => {
  if (a <= 0) return null;
  const R = rng(seed);
  return (
    <g opacity={clamp(a)}>
      {Array.from({length: n}).map((_, i) => {
        const sp = speed * (0.6 + R() * 0.8);
        const x = (((R() * W + Math.sin(t * 1.3 + i) * 30 + t * wind) % W) + W) % W;
        const y = ((R() * H + t * sp) % (H + 40)) - 20;
        const r = 2 + R() * 5;
        const stone = stones && i % 8 === 0;
        return stone
          ? <circle key={i} cx={x} cy={(y * 1.6) % H} r={r + 4} fill="#c8bca8" stroke={C.ink} strokeWidth={2.5} />
          : <circle key={i} cx={x} cy={y} r={r} fill="#d8d0c8" opacity={0.75} />;
      })}
    </g>
  );
};

/** pyroclastic surge: a dark rolling cloud front at x (moving right), hugging the ground at y */
export const Surge: React.FC<{x: number; y: number; t: number; s?: number; id?: string}> = ({x, y, t, s = 1, id = 's'}) => {
  const R = rng(5);
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <Glow id={`sg${id}`} x={-200} y={-120} r={700} color="#ff6a2a" a={0.35} />
      {Array.from({length: 34}).map((_, i) => {
        const f = i / 33;
        const cx = -1800 + f * 1800 + R() * 80;
        const height = 120 + f * 420 * (0.7 + 0.3 * Math.sin(f * 7));
        const r = 120 + R() * 100;
        return <circle key={i} cx={cx + Math.sin(t * 2 + i) * 20} cy={-height + Math.cos(t * 1.7 + i) * 14} r={r} fill={['#3a302c', '#4a3e38', '#2e2622'][i % 3]} stroke={C.ink} strokeWidth={5} />;
      })}
      <rect x={-2200} y={-120} width={2160} height={300} fill="#2e2622" />
      {Array.from({length: 26}).map((_, i) => <circle key={'l' + i} cx={-2150 + i * 82} cy={-130 + Math.sin(i * 1.7) * 20} r={110 + (i % 3) * 20} fill={['#3a302c', '#2e2622'][i % 2]} stroke={C.ink} strokeWidth={4} />)}
      {Array.from({length: 7}).map((_, i) => {
        const ph = (t * 1.3 + i / 7) % 1;
        return <circle key={'f' + i} cx={-40 + ph * 220} cy={-30 - i * 60} r={60 + 30 * (1 - ph)} fill="#4a3e38" stroke={C.ink} strokeWidth={4} opacity={1 - ph} />;
      })}
    </g>
  );
};

// ------------------------------------------------------------------ architecture
export const RomanHouse: React.FC<{x: number; y: number; w?: number; h?: number; c?: string; shop?: boolean; ash?: number; cols?: boolean; dark?: number; fresco?: boolean}> = ({
  x, y, w = 360, h = 420, c = '#c8423a', shop, ash = 0, cols, dark = 0, fresco,
}) => {
  const wall = mixHex(c, '#3a3030', dark * 0.75);
  const roof = mixHex('#b8582e', '#3a2a24', dark * 0.75);
  return (
    <g>
      <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={C.ink} strokeWidth={6} />
      <rect x={x} y={y - h * 0.32} width={w} height={h * 0.32} fill="rgba(0,0,0,0.12)" />
      <path d={`M${x - 24},${y - h} L${x + w / 2},${y - h - 90} L${x + w + 24},${y - h} Z`} fill={roof} {...S} strokeWidth={6} />
      {Array.from({length: 6}).map((_, i) => <line key={i} x1={x + w / 2} y1={y - h - 90} x2={x - 20 + (i * (w + 40)) / 5} y2={y - h} stroke={C.ink} strokeWidth={2.5} opacity={0.35} />)}
      {ash > 0 && <path d={`M${x - 24},${y - h} L${x + w / 2},${y - h - 90} L${x + w + 24},${y - h} L${x + w + 24},${y - h + 4} L${x + w / 2},${y - h - 80 + 40 * ash} L${x - 24},${y - h + 4} Z`}
        fill="#bcb4ac" stroke={C.ink} strokeWidth={3} transform={`translate(0,${-34 * ash})`} />}
      {fresco && <g>
        <rect x={x + 20} y={y - h + 30} width={w - 40} height={40} fill={mixHex('#1a1a1a', '#0a0808', dark)} />
        {Array.from({length: Math.floor((w - 40) / 40)}).map((_, i) => <path key={i} d={`M${x + 30 + i * 40},${y - h + 60} q10,-26 20,0 q10,-26 20,0`} fill="none" stroke="#e8c070" strokeWidth={3} />)}
      </g>}
      {cols && [0.18, 0.82].map((f) => (
        <g key={f}>
          <rect x={x + w * f - 18} y={y - h * 0.62} width={36} height={h * 0.62} fill="#f6efe0" stroke={C.ink} strokeWidth={5} />
          <rect x={x + w * f - 28} y={y - h * 0.65} width={56} height={18} fill="#f6efe0" stroke={C.ink} strokeWidth={4} />
        </g>
      ))}
      {shop ? (
        <g>
          <rect x={x + 40} y={y - h * 0.6} width={w - 80} height={h * 0.6} fill={mixHex('#3a2418', '#100c0a', dark)} stroke={C.ink} strokeWidth={5} />
          <rect x={x + 30} y={y - 120} width={w - 60} height={120} fill={mixHex('#f0e4c8', '#5a5048', dark)} stroke={C.ink} strokeWidth={5} />
          {[0, 1, 2].map((k) => <circle key={k} cx={x + 90 + k * ((w - 180) / 2)} cy={y - 120} r={28} fill="#a0582a" stroke={C.ink} strokeWidth={4} />)}
          <path d={`M${x + 20},${y - h * 0.6} L${x + w - 20},${y - h * 0.6} L${x + w + 10},${y - h * 0.6 + 60} L${x - 10},${y - h * 0.6 + 60} Z`} fill={mixHex('#e8d8a8', '#4a4038', dark)} stroke={C.ink} strokeWidth={5} />
          {[0, 1, 2, 3].map((k) => <rect key={k} x={x + 10 + k * ((w - 20) / 4)} y={y - h * 0.6} width={(w - 20) / 8} height={60} fill={mixHex('#c8423a', '#3a2a28', dark)} opacity={0.8} />)}
          {ash > 0 && <rect x={x - 10} y={y - h * 0.6 - 8 - 10 * ash} width={w + 20} height={8 + 10 * ash} fill="#bcb4ac" />}
        </g>
      ) : (
        <g>
          <rect x={x + w / 2 - 50} y={y - 190} width={100} height={190} rx={50} fill={mixHex('#5a3420', '#120c0a', dark)} stroke={C.ink} strokeWidth={5} />
          {[0.2, 0.8].map((f) => <rect key={f} x={x + w * f - 26} y={y - h + 70 + (fresco ? 40 : 0)} width={52} height={64} fill={mixHex('#2a1a14', '#0a0808', dark)} stroke={C.ink} strokeWidth={4} />)}
        </g>
      )}
    </g>
  );
};

/** paved street with kerbs and three stepping stones at sx; ash = depth 0..1 */
export const RomanStreet: React.FC<{y: number; x0?: number; x1?: number; ash?: number; dark?: number; sx?: number; ruts?: boolean}> = ({y, x0 = -1500, x1 = 3500, ash = 0, dark = 0, sx = 960, ruts}) => {
  const st = mixHex('#8a8478', '#2a2624', dark * 0.8);
  return (
    <g>
      <rect x={x0} y={y} width={x1 - x0} height={36} fill={mixHex('#c8bca0', '#3a3430', dark * 0.8)} stroke={C.ink} strokeWidth={5} />
      <rect x={x0} y={y + 36} width={x1 - x0} height={1600} fill={st} stroke={C.ink} strokeWidth={5} />
      {Array.from({length: 90}).map((_, i) => (
        <path key={i} d={`M${x0 + (i % 30) * 170 + (Math.floor(i / 30) % 2) * 85},${y + 60 + Math.floor(i / 30) * 60} l140,0`} stroke={C.ink} strokeWidth={3} opacity={0.3} />
      ))}
      {ruts && [y + 110, y + 160].map((ry) => <path key={ry} d={`M${x0},${ry} L${x1},${ry}`} stroke="#5a5448" strokeWidth={8} opacity={0.7} />)}
      {[0, 1, 2].map((k) => <ellipse key={k} cx={sx + (k - 1) * 110} cy={y + 135} rx={42} ry={20} fill={mixHex('#b0a898', '#3a3634', dark * 0.8)} stroke={C.ink} strokeWidth={5} />)}
      {ash > 0 && <rect x={x0} y={y + 36 - 70 * ash} width={x1 - x0} height={1600} fill="#b4aca4" stroke={C.ink} strokeWidth={4} opacity={clamp(ash * 3)} />}
    </g>
  );
};

/** a row of houses along a street (ground line y), x0 start */
export const StreetRow: React.FC<{y: number; x0?: number; n?: number; seed?: number; dark?: number; ash?: number}> = ({y, x0 = -400, n = 8, seed = 1, dark = 0, ash = 0}) => {
  const R = rng(seed);
  let x = x0;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const w = 330 + Math.round(R() * 80);
    const h = 380 + Math.round(R() * 140);
    const kind = Math.floor(R() * 4);
    out.push(<RomanHouse key={i} x={x} y={y} w={w} h={h} c={WALLS[(i + seed) % 5]} shop={kind === 0 || kind === 3} cols={kind === 1} fresco={kind === 2} dark={dark} ash={ash} />);
    x += w;
  }
  return <g>{out}</g>;
};

export const Fountain: React.FC<{x: number; y: number; s?: number; t: number; dark?: number}> = ({x, y, s = 1, t, dark = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-130} y={-100} width={260} height={100} fill={mixHex('#d8d0c0', '#4a4440', dark)} stroke={C.ink} strokeWidth={6} />
    <rect x={-120} y={-92} width={240} height={30} fill={mixHex('#6ab0e0', '#2a3a4a', dark)} />
    <rect x={-30} y={-230} width={60} height={140} fill={mixHex('#d8d0c0', '#4a4440', dark)} stroke={C.ink} strokeWidth={5} />
    <circle cx={0} cy={-200} r={26} fill={mixHex('#c8c0b0', '#3a3430', dark)} stroke={C.ink} strokeWidth={4} />
    <circle cx={-8} cy={-204} r={3} fill={C.ink} /><circle cx={8} cy={-204} r={3} fill={C.ink} />
    {dark < 0.6 && <path d={`M0,-186 C10,-160 20,-130 22,-92`} fill="none" stroke="#8ad0ff" strokeWidth={10 + Math.sin(t * 12) * 2} strokeLinecap="round" opacity={0.9} />}
  </g>
);

export const Bread: React.FC<{x: number; y: number; s?: number; burnt?: boolean}> = ({x, y, s = 1, burnt}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={46} ry={30} fill={burnt ? '#2a2420' : '#d8964a'} stroke={C.ink} strokeWidth={4} />
    {Array.from({length: 4}).map((_, i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={-Math.cos(a) * 40} y1={-Math.sin(a) * 26} x2={Math.cos(a) * 40} y2={Math.sin(a) * 26} stroke={burnt ? '#120e0c' : '#a0642a'} strokeWidth={3} />;
    })}
  </g>
);

/** bakery interior: dome oven, two hourglass millstones, counter */
export const Bakery: React.FC<{t: number; dark?: number; ash?: number; machine?: boolean; fire?: boolean}> = ({t, dark = 0, ash = 0, fire = true}) => {
  const wall = mixHex('#e8c890', '#3a3028', dark * 0.8);
  return (
    <g>
      <rect x={-600} y={-300} width={3200} height={1300} fill={wall} />
      <rect x={-600} y={640} width={3200} height={40} fill={mixHex('#c8423a', '#3a2420', dark * 0.8)} />
      <rect x={-600} y={880} width={3200} height={600} fill={mixHex('#a08060', '#2a2420', dark * 0.8)} stroke={C.ink} strokeWidth={6} />
      {/* oven */}
      <path d="M1180,880 L1180,520 C1180,330 1620,330 1620,520 L1620,880 Z" fill={mixHex('#b8986a', '#3a3028', dark * 0.8)} stroke={C.ink} strokeWidth={7} />
      <path d="M1310,880 L1310,690 C1310,610 1490,610 1490,690 L1490,880 Z" fill="#1a1210" stroke={C.ink} strokeWidth={6} />
      {fire && <g><Glow id="ovf" x={1400} y={800} r={160} color="#ff8a2a" a={0.8 * (1 - dark)} />
        {[0, 1, 2].map((k) => <path key={k} d={`M${1350 + k * 50},860 q15,-${50 + 20 * Math.sin(t * 9 + k)} 30,0 Z`} fill="#ffb03a" stroke={C.ink} strokeWidth={3} opacity={1 - dark} />)}</g>}
      <rect x={1270} y={330} width={60} height={140} fill={mixHex('#b8986a', '#3a3028', dark * 0.8)} stroke={C.ink} strokeWidth={5} />
      {/* millstones */}
      {[220, 520].map((mx) => (
        <g key={mx}>
          <path d={`M${mx - 70},880 L${mx + 70},880 L${mx + 40},760 L${mx - 40},760 Z`} fill={mixHex('#6a6460', '#24201e', dark)} stroke={C.ink} strokeWidth={6} />
          <path d={`M${mx - 40},760 L${mx + 40},760 L${mx + 80},640 L${mx - 80},640 Z`} fill={mixHex('#7a7470', '#2a2624', dark)} stroke={C.ink} strokeWidth={6} />
          <rect x={mx - 100} y={690} width={200} height={20} rx={8} fill="#7a4a22" stroke={C.ink} strokeWidth={4} />
        </g>
      ))}
      {/* shelf with loaves */}
      <rect x={720} y={500} width={380} height={18} fill="#7a4a22" stroke={C.ink} strokeWidth={4} />
      {[780, 870, 960, 1050].map((bx) => <Bread key={bx} x={bx} y={478} s={0.8} />)}
      {ash > 0 && <rect x={-600} y={880 - 60 * ash} width={3200} height={600} fill="#b4aca4" stroke={C.ink} strokeWidth={4} />}
    </g>
  );
};

/** a counter with sunken dolia jars and painted animals (thermopolium); (x, y) bottom-left */
export const Thermopolium: React.FC<{x: number; y: number; w?: number; dark?: number; faded?: boolean}> = ({x, y, w = 520, dark = 0, faded}) => (
  <g>
    <rect x={x} y={y - 200} width={w} height={200} fill={mixHex(faded ? '#d8b48a' : '#e8c070', '#3a3028', dark)} stroke={C.ink} strokeWidth={6} />
    <rect x={x - 10} y={y - 220} width={w + 20} height={28} fill={mixHex('#f0e8d8', '#4a4440', dark)} stroke={C.ink} strokeWidth={5} />
    {[0.25, 0.5, 0.75].map((f) => <ellipse key={f} cx={x + w * f} cy={y - 206} rx={44} ry={12} fill="#2a1a14" stroke={C.ink} strokeWidth={4} />)}
    <g opacity={faded ? 0.75 : 1}>
      <path d={`M${x + 50},${y - 90} c20,-30 60,-30 80,0 l20,-10 l-6,26 c-30,20 -70,20 -94,-16 Z`} fill="#4a8a5a" stroke={C.ink} strokeWidth={3} />
      <path d={`M${x + 200},${y - 120} c30,-20 70,-10 80,20 c-20,30 -60,30 -80,10 Z`} fill="#e8e0d0" stroke={C.ink} strokeWidth={3} />
      <path d={`M${x + 280},${y - 110} l26,-16 l0,30 Z`} fill="#e8a03a" stroke={C.ink} strokeWidth={3} />
      <path d={`M${x + 360},${y - 80} c10,-40 60,-50 90,-20 l10,40 c-30,10 -70,10 -100,-20 Z`} fill="#c8603a" stroke={C.ink} strokeWidth={3} />
    </g>
  </g>
);

/** fresco panel: red field, black dado, a bird / garden / couple motif */
export const Fresco: React.FC<{x: number; y: number; w: number; h: number; motif?: 'bird' | 'garden' | 'couple' | 'god'; faded?: number}> = ({x, y, w, h, motif = 'bird', faded = 0}) => (
  <g opacity={1 - faded * 0.25}>
    <rect x={x} y={y} width={w} height={h} fill="#b8302a" stroke={C.ink} strokeWidth={6} />
    <rect x={x} y={y + h * 0.8} width={w} height={h * 0.2} fill="#1a1414" />
    <rect x={x + 16} y={y + 16} width={w - 32} height={h * 0.8 - 32} fill="none" stroke="#e8c070" strokeWidth={4} />
    {motif === 'bird' && <g transform={`translate(${x + w / 2},${y + h * 0.4})`}>
      <path d="M-50,0 C-30,-40 30,-40 50,0 C30,20 -30,20 -50,0 Z" fill="#3a8aa8" stroke={C.ink} strokeWidth={3} />
      <circle cx={46} cy={-10} r={16} fill="#3a8aa8" stroke={C.ink} strokeWidth={3} /><path d="M60,-10 l20,4 l-20,4 Z" fill="#e8a03a" />
      <path d="M-80,40 C-40,20 40,20 80,40" fill="none" stroke="#5a8a3a" strokeWidth={6} />
    </g>}
    {motif === 'garden' && <g transform={`translate(${x + w / 2},${y + h * 0.5})`}>
      {[-60, 0, 60].map((dx, i) => <g key={dx}><line x1={dx} y1={60} x2={dx} y2={-20} stroke="#4a6a2a" strokeWidth={6} /><circle cx={dx} cy={-40 - (i % 2) * 20} r={36} fill="#5a8a3a" stroke={C.ink} strokeWidth={3} />
        <circle cx={dx + 10} cy={-44} r={7} fill="#e8a03a" /></g>)}
    </g>}
    {motif === 'couple' && <g transform={`translate(${x + w / 2},${y + h * 0.45})`}>
      {[-46, 46].map((dx, i) => <g key={dx}><ellipse cx={dx} cy={-10} rx={34} ry={42} fill="#d8a878" stroke={C.ink} strokeWidth={3} />
        <path d={`M${dx - 34},-20 C${dx - 34},-60 ${dx + 34},-60 ${dx + 34},-20`} fill="#3a2418" /><circle cx={dx - 10} cy={-12} r={3} fill={C.ink} /><circle cx={dx + 10} cy={-12} r={3} fill={C.ink} />
        <path d={`M${dx - 44},70 C${dx - 40},30 ${dx + 40},30 ${dx + 44},70 Z`} fill={i ? '#e8d8b8' : '#8a3a3a'} stroke={C.ink} strokeWidth={3} /></g>)}
    </g>}
    {motif === 'god' && <g transform={`translate(${x + w / 2},${y + h * 0.45})`}>
      <circle cx={0} cy={-40} r={30} fill="#d8a878" stroke={C.ink} strokeWidth={3} />
      <path d="M-40,-50 C-30,-80 30,-80 40,-50" fill="none" stroke="#5a9a3a" strokeWidth={8} strokeDasharray="10 5" />
      <path d="M-50,80 L-30,-10 L30,-10 L50,80 Z" fill="#e8d8b8" stroke={C.ink} strokeWidth={3} />
      <line x1={60} y1={-60} x2={60} y2={80} stroke="#e8c070" strokeWidth={6} />
    </g>}
  </g>
);

/** dog mosaic with CAVE CANEM, seen from above as a floor panel */
export const CaveCanem: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-220} y={-140} width={440} height={280} fill="#e8e0d0" stroke={C.ink} strokeWidth={6} />
    {Array.from({length: 22}).map((_, i) => <line key={i} x1={-220 + i * 20} y1={-140} x2={-220 + i * 20} y2={140} stroke="#d0c8b8" strokeWidth={2} />)}
    <path d="M-150,40 L-110,-20 L60,-20 L110,-60 L140,-50 L130,-10 L160,0 L120,20 L80,10 L60,50 L40,50 L40,20 L-60,20 L-80,60 L-100,60 L-100,20 L-130,60 Z" fill="#1a1414" />
    <circle cx={120} cy={-40} r={5} fill="#e8e0d0" />
    <path d="M70,-20 L100,-26" stroke="#c8302a" strokeWidth={8} />
    <text x={0} y={110} fontFamily={TITLE} fontSize={46} textAnchor="middle" fill="#1a1414">CAVE CANEM</text>
  </g>
);

/** Roman painted election notice / graffiti on a wall */
export const Graffiti: React.FC<{x: number; y: number; lines: string[]; size?: number; color?: string; rot?: number; a?: number}> = ({x, y, lines, size = 36, color = '#b8302a', rot = -2, a = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot})`} opacity={a}>
    {lines.map((l, i) => <text key={i} x={0} y={i * size * 1.15} fontFamily={HAND} fontSize={size} fill={color} textAnchor="middle" fontWeight={700}>{l}</text>)}
  </g>
);

export const Cart: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; load?: boolean}> = ({x, y, s = 1, t, flip, load = true}) => (
  <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`}>
    <rect x={-160} y={-150} width={300} height={70} fill="#9a6a3a" stroke={C.ink} strokeWidth={6} />
    {load && [-100, -40, 20, 80].map((ax) => <path key={ax} d={`M${ax - 18},-150 L${ax + 18},-150 L${ax + 22},-196 C${ax + 10},-226 ${ax - 10},-226 ${ax - 22},-196 Z`} fill="#b8642e" stroke={C.ink} strokeWidth={4} />)}
    <line x1={140} y1={-110} x2={260} y2={-100} stroke="#7a4a22" strokeWidth={10} />
    <g transform={`translate(-20,-50) rotate(${t * 140})`}>
      <circle r={50} fill="#7a4a22" stroke={C.ink} strokeWidth={6} />
      {[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos(k * 0.785 * 2) * 46} y2={Math.sin(k * 0.785 * 2) * 46} stroke={C.ink} strokeWidth={5} />)}
    </g>
  </g>
);

export const Shelf: React.FC<{x: number; y: number; w?: number; t: number; shake?: number; fall?: number}> = ({x, y, w = 420, t, shake = 0, fall = 0}) => (
  <g>
    <rect x={x} y={y} width={w} height={18} fill="#7a4a22" stroke={C.ink} strokeWidth={4} />
    {Array.from({length: 5}).map((_, i) => {
      const jx = x + 40 + i * ((w - 80) / 4);
      const falling = fall > 0 && i % 2 === 0;
      const f = falling ? clamp(fall * 1.4 - i * 0.12) : 0;
      const dy = f * f * 500;
      const rot = f * 120 * (i % 4 ? 1 : -1) + Math.sin(t * 40 + i) * 4 * shake;
      return (
        <g key={i} transform={`translate(${jx + f * 60},${y + dy}) rotate(${rot})`}>
          {i % 2 ? <path d="M-14,0 L-18,-40 C-24,-60 24,-60 18,-40 L14,0 Z" fill="#b8642e" stroke={C.ink} strokeWidth={4} />
            : <path d="M-20,0 L-24,-30 L24,-30 L20,0 Z" fill="#e8d8b8" stroke={C.ink} strokeWidth={4} />}
        </g>
      );
    })}
  </g>
);

export const Lamp: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-50,0 C-50,-30 30,-30 40,-10 L70,-14 C80,-10 80,0 70,4 L40,4 C30,14 -50,20 -50,0 Z" fill="#c8864a" stroke={C.ink} strokeWidth={4} />
    <circle cx={-6} cy={-12} r={8} fill="#7a4a22" />
  </g>
);
export const Coin: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><circle r={24} fill="#d8b04a" stroke={C.ink} strokeWidth={4} /><circle cx={-4} cy={-4} r={9} fill="none" stroke="#a0782a" strokeWidth={3} /></g>
);
export const Pot: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-50,-50 L50,-50 L40,10 C30,30 -30,30 -40,10 Z" fill="#8a6a4a" stroke={C.ink} strokeWidth={4} /><rect x={-60} y={-60} width={120} height={14} rx={6} fill="#7a5a3a" stroke={C.ink} strokeWidth={4} /></g>
);
export const Necklace: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-50,-30 C-40,30 40,30 50,-30" fill="none" stroke="#d8b04a" strokeWidth={5} />
    {[-40, -20, 0, 20, 40].map((dx) => <circle key={dx} cx={dx} cy={-Math.abs(dx) * 0.6 + 16} r={8} fill={dx ? '#3aa86a' : '#c8302a'} stroke={C.ink} strokeWidth={3} />)}
  </g>
);
export const Tools: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {[-30, 0, 30].map((dx, i) => <g key={dx} transform={`translate(${dx},0) rotate(${(i - 1) * 8})`}><rect x={-4} y={-60} width={8} height={90} fill="#b8b4a8" stroke={C.ink} strokeWidth={3} />
      <path d={i === 1 ? 'M-6,-60 L0,-80 L6,-60 Z' : 'M-8,-60 L8,-60 L8,-72 L-8,-72 Z'} fill="#b8b4a8" stroke={C.ink} strokeWidth={3} /></g>)}
  </g>
);

/** museum-style display case */
export const Case: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; label?: string}> = ({x, y, w, h, children, label}) => (
  <g>
    <rect x={x - 10} y={y + h} width={w + 20} height={120} fill="#3a3a44" stroke={C.ink} strokeWidth={5} />
    {children}
    <rect x={x} y={y} width={w} height={h} fill="#cfe6f2" opacity={0.25} stroke={C.ink} strokeWidth={5} />
    <path d={`M${x + 20},${y + 20} L${x + 60},${y + 20} L${x + 20},${y + 80} Z`} fill="#fff" opacity={0.5} />
    {label && <Txt x={x + w / 2} y={y + h + 60} size={30} color="#fff" outline={0} shadow={false} font={HAND}>{label}</Txt>}
  </g>
);

// ------------------------------------------------------------------ cast (never a red cap)
const TUNIC = ['#f2ead8', '#e0a24a', '#8a5aa8', '#4a7ab8', '#c86a3a', '#6a9a5a', '#d8c8a0'];
const HAIRC = ['#2a1e14', '#5a3a20', '#1a1a1a', '#8a6a3a'];
export const Roman: React.FC<DoodleProps & {seed?: number; pillow?: boolean}> = ({seed = 0, pillow, ...p}) => {
  const style = seed % 4;
  const hair = HAIRC[seed % HAIRC.length];
  let front: React.ReactNode = null;
  let back: React.ReactNode = null;
  if (style === 0 || style === 2) {
    front = <g>{Array.from({length: 9}).map((_, i) => <circle key={i} cx={-84 + i * 21} cy={-82 + Math.abs(i - 4) * 6} r={22} fill={hair} stroke={C.ink} strokeWidth={4} />)}</g>;
    if (style === 2) front = <g>{front}<path d="M-96,-40 C-60,-110 60,-110 96,-40" fill="none" stroke="#5a9a3a" strokeWidth={14} strokeDasharray="18 8" strokeLinecap="round" /></g>;
  }
  if (style === 1) {
    const palla = ['#d86a8a', '#6a9ad8', '#e8c86a'][seed % 3];
    back = <path d="M-118,40 C-130,-110 -60,-140 0,-140 C60,-140 130,-110 118,40 L90,120 L-90,120 Z" fill={palla} stroke={C.ink} strokeWidth={6} />;
    front = <path d="M-112,-10 C-110,-120 110,-120 112,-10 C80,-80 -80,-80 -112,-10 Z" fill={palla} stroke={C.ink} strokeWidth={6} />;
  }
  if (style === 3) front = <path d="M-100,-30 C-100,-120 100,-130 100,-30 C60,-70 -60,-70 -100,-30 Z" fill={hair} stroke={C.ink} strokeWidth={6} />;
  if (pillow) front = <g>{front}<path d="M-120,-60 C-130,-150 130,-150 120,-60 C90,-90 -90,-90 -120,-60 Z" fill="#f2ead8" stroke={C.ink} strokeWidth={6} />
    <line x1={-110} y1={-70} x2={-100} y2={20} stroke="#8a5a2b" strokeWidth={6} /><line x1={110} y1={-70} x2={100} y2={20} stroke="#8a5a2b" strokeWidth={6} /></g>;
  const belt = <rect x={-62} y={196} width={124} height={14} fill="#7a4a22" stroke={C.ink} strokeWidth={3} />;
  return <Doodle cap={false} body={TUNIC[seed % TUNIC.length]} blink={blinkAt(seed * 0.9 + p.x * 0.001, seed)} back={back} front={front} bodyExtra={belt} {...p} />;
};

export const Baker: React.FC<DoodleProps> = (p) => (
  <Doodle cap={false} body="#f2ead8" blink={blinkAt(2.2, 3)}
    front={<g><path d="M-90,-60 C-110,-170 110,-170 90,-60 Z" fill="#fff" stroke={C.ink} strokeWidth={6} /><path d={`M${-24 + (p.face ?? 0.9) * 34},36 C${-6 + (p.face ?? 0.9) * 34},26 ${26 + (p.face ?? 0.9) * 34},26 ${42 + (p.face ?? 0.9) * 34},36`} fill="none" stroke="#3a2418" strokeWidth={10} strokeLinecap="round" /></g>}
    bodyExtra={<path d="M-50,130 L50,130 L56,310 L-56,310 Z" fill="#fff" stroke={C.ink} strokeWidth={4} />} {...p} />
);

export const Archaeologist: React.FC<DoodleProps & {seed?: number}> = ({seed = 0, ...p}) => (
  <Doodle cap={false} body="#ff8a1a" blink={blinkAt(seed * 1.3, seed)}
    front={<g><path d="M-108,-30 C-110,-140 110,-140 108,-30 Z" fill={seed % 2 ? '#ffffff' : '#ffd21a'} stroke={C.ink} strokeWidth={6} /><rect x={-124} y={-40} width={248} height={20} rx={10} fill={seed % 2 ? '#ffffff' : '#ffd21a'} stroke={C.ink} strokeWidth={5} /></g>}
    bodyExtra={<g>{[150, 250].map((y) => <rect key={y} x={-60} y={y} width={120} height={14} fill="#e8f0f0" stroke={C.ink} strokeWidth={2} />)}</g>} {...p} />
);

export const Tourist: React.FC<DoodleProps & {seed?: number}> = ({seed = 0, ...p}) => {
  const hats = ['#3a7ad8', '#f2ead8', '#2bb36b', '#ff8ad8'];
  return (
    <Doodle cap={false} body={['#5ac8e8', '#ffd84d', '#ff7a6a', '#9a7ad8'][seed % 4]} blink={blinkAt(seed * 0.7 + 1, seed)}
      front={seed % 2 ? <g><ellipse cx={0} cy={-62} rx={130} ry={22} fill={hats[seed % 4]} stroke={C.ink} strokeWidth={5} /><path d="M-70,-62 C-70,-130 70,-130 70,-62 Z" fill={hats[seed % 4]} stroke={C.ink} strokeWidth={5} /></g>
        : <path d="M-100,-30 C-100,-120 100,-130 100,-30 C60,-70 -60,-70 -100,-30 Z" fill={HAIRC[(seed + 1) % 4]} stroke={C.ink} strokeWidth={6} />}
      {...p} />
  );
};

export const Basket: React.FC = () => (
  <g transform="translate(0,6)">
    <path d="M-40,0 L40,0 L30,50 L-30,50 Z" fill="#c8964a" stroke={C.ink} strokeWidth={4} />
    {[-20, 0, 20].map((x) => <circle key={x} cx={x} cy={-4} r={13} fill={x ? '#e04a3a' : '#7ab04a'} stroke={C.ink} strokeWidth={3} />)}
  </g>
);
export const Amphora: React.FC = () => (
  <g transform="translate(0,10)"><path d="M-10,-40 L10,-40 L12,-20 C40,0 40,60 0,90 C-40,60 -40,0 -12,-20 Z" fill="#b8642e" stroke={C.ink} strokeWidth={4} /></g>
);
export const Brush: React.FC = () => <g transform="rotate(30)"><rect x={-5} y={-50} width={10} height={50} fill="#8a5a2b" stroke={C.ink} strokeWidth={3} /><rect x={-12} y={0} width={24} height={26} fill="#e8d8a8" stroke={C.ink} strokeWidth={3} /></g>;
export const Trowel: React.FC = () => <g transform="rotate(-20)"><rect x={-5} y={-50} width={10} height={40} fill="#8a5a2b" stroke={C.ink} strokeWidth={3} /><path d="M-18,-10 L18,-10 L0,40 Z" fill="#c8c8cc" stroke={C.ink} strokeWidth={3} /></g>;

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
