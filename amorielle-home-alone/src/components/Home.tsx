import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {W, H} from './FX';

/** Cozy house environments for "What If You Were Home Alone With Your Crush?!" */
const INK = '#1a1220';
const LW = 6;

export const HomeDefs: React.FC = () => (
  <defs>
    <linearGradient id="eveSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#5a6a9a" />
      <stop offset="100%" stopColor="#c9a8b8" />
    </linearGradient>
    <linearGradient id="nightBlue" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#0e1230" />
      <stop offset="100%" stopColor="#2a2f5a" />
    </linearGradient>
    <radialGradient id="cozyLamp">
      <stop offset="0%" stopColor="rgba(255,214,150,0.85)" />
      <stop offset="100%" stopColor="rgba(255,190,110,0)" />
    </radialGradient>
    <radialGradient id="smokeG">
      <stop offset="0%" stopColor="rgba(120,120,130,0.8)" />
      <stop offset="100%" stopColor="rgba(120,120,130,0)" />
    </radialGradient>
    <linearGradient id="woodFloor" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#c08a5a" />
      <stop offset="100%" stopColor="#9a6a40" />
    </linearGradient>
  </defs>
);

/** Rain streaks (drawn inside a window or over a scene). */
export const Rain: React.FC<{x: number; y: number; w: number; h: number; n?: number; heavy?: boolean}> = ({x, y, w, h, n = 40, heavy}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const sp = heavy ? 34 : 22;
        const rx = x + random(`rx${i}`) * w;
        const ry = y + ((random(`ry${i}`) * h + f * sp) % h);
        return <line key={i} x1={rx} y1={ry} x2={rx - (heavy ? 10 : 5)} y2={ry + (heavy ? 40 : 26)} stroke="rgba(200,220,255,0.6)" strokeWidth={heavy ? 3 : 2} />;
      })}
    </g>
  );
};

export const Smoke: React.FC<{x: number; y: number; amt: number; seed?: string}> = ({x, y, amt, seed = 'sm'}) => {
  const f = useCurrentFrame();
  if (amt <= 0) return null;
  return (
    <g opacity={amt}>
      {new Array(14).fill(0).map((_, i) => {
        const p = ((f * 0.01 + random(`${seed}${i}`)) % 1);
        return <circle key={i} cx={x + (random(`${seed}x${i}`) - 0.5) * 300 + p * 120} cy={y - p * 500} r={60 + p * 140} fill="url(#smokeG)" />;
      })}
    </g>
  );
};

/* -------------------------------------------------- the house interior (open plan) */
/**
 * x  -900 .. 700  : kitchen (fridge with the dinosaur photo, stove + pot, toaster)
 * x   700 .. 2700 : living room (window with rain, couch, wall clock, TV)
 * `power` 1 = lights on, 0 = blackout (night blue, lightning)
 */
export const House: React.FC<{power?: number; lightning?: number; floorY?: number; boil?: number; toasterSmoke?: number}> = ({power = 1, lightning = 0, floorY = 920, boil = 0, toasterSmoke = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {/* walls */}
      <rect x={-1200} y={-600} width={4200} height={floorY + 600} fill="#f6e2cc" />
      <rect x={-1200} y={-600} width={1900} height={floorY + 600} fill="#e8f0e4" />
      {/* kitchen tiles */}
      {new Array(10).fill(0).map((_, r) =>
        new Array(14).fill(0).map((__, c) => <rect key={`${r}-${c}`} x={-900 + c * 110} y={300 + r * 40} width={104} height={34} fill="#ffffff" opacity={0.55} />),
      )}
      {/* upper cabinets */}
      <rect x={-860} y={60} width={1500} height={200} fill="#9ad0c0" stroke={INK} strokeWidth={LW} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <rect x={-850 + i * 298} y={70} width={290} height={180} fill="#a8dccc" stroke={INK} strokeWidth={4} />
          <circle cx={-850 + i * 298 + 270} cy={230} r={7} fill="#f2c23a" />
        </g>
      ))}
      {/* fridge with the dinosaur photo */}
      <g transform="translate(-760 920)">
        <rect x={-130} y={-760} width={260} height={760} rx={20} fill="#f4f6fa" stroke={INK} strokeWidth={LW} />
        <line x1={-130} y1={-470} x2={130} y2={-470} stroke={INK} strokeWidth={5} />
        <rect x={90} y={-700} width={14} height={150} rx={6} fill="#c9ced6" />
        <rect x={90} y={-420} width={14} height={200} rx={6} fill="#c9ced6" />
        {/* the photo */}
        <g transform="translate(-30 -620) rotate(-6)">
          <rect x={-70} y={-70} width={140} height={150} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <rect x={-60} y={-60} width={120} height={110} fill="#bfe6ff" />
          {/* tiny Noah in a green dinosaur costume */}
          <path d="M-30 50 L-30 -10 Q-30 -46 0 -46 Q30 -46 30 -10 L30 50 Z" fill="#5ab85a" stroke={INK} strokeWidth={3} />
          {[-24, -10, 4, 18].map((sx) => <path key={sx} d={`M${sx} -44 l6 -12 l6 12 Z`} fill="#f2d23a" stroke={INK} strokeWidth={2} />)}
          <circle cx={0} cy={-8} r={18} fill="#ffe2cf" stroke={INK} strokeWidth={3} />
          <path d="M-14 -24 L-18 -36 L-8 -28 L-4 -40 L4 -28 L12 -38 L14 -24 Z" fill="#ef5a2a" />
          <ellipse cx={0} cy={2} rx={7} ry={6} fill="#8a2a3a" />
          <circle cx={-34} cy={-50} r={8} fill="#ff6fae" />
        </g>
        <circle cx={60} cy={-600} r={14} fill="#ffd84a" stroke={INK} strokeWidth={3} />
      </g>
      {/* counter, stove, pot, toaster */}
      <rect x={-600} y={560} width={1260} height={360} fill="#7ab8a8" stroke={INK} strokeWidth={LW} />
      <rect x={-620} y={540} width={1300} height={34} rx={6} fill="#f2ead8" stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-580 + i * 310} y={600} width={290} height={290} rx={10} fill="#8ac8b8" stroke={INK} strokeWidth={4} />)}
      <g transform="translate(-180 540)">
        <rect x={-150} y={-12} width={300} height={16} fill="#2a2a36" />
        {/* pot */}
        <path d="M-90 -12 L-80 -130 L80 -130 L90 -12 Z" fill="#c9ced6" stroke={INK} strokeWidth={5} />
        <rect x={-100} y={-140} width={200} height={16} rx={6} fill="#a8aeb8" stroke={INK} strokeWidth={4} />
        {boil > 0 &&
          new Array(10).fill(0).map((_, i) => (
            <circle key={i} cx={-80 + i * 18 + Math.sin(f * 0.5 + i) * 6} cy={-150 - Math.abs(Math.sin(f * 0.4 + i)) * 40 * boil + (i % 3) * 30 * boil} r={18 + (i % 3) * 6} fill="#9fd0ff" stroke="#ffffff" strokeWidth={3} opacity={0.85 * boil} />
          ))}
        {boil > 0.6 && <path d="M-90 -130 Q-120 -40 -110 0 M90 -130 Q130 -50 118 0" stroke="#9fd0ff" strokeWidth={14} fill="none" opacity={boil} />}
      </g>
      <g transform="translate(330 540)">
        <rect x={-80} y={-110} width={160} height={110} rx={24} fill="#ff8a6a" stroke={INK} strokeWidth={5} />
        <rect x={-50} y={-120} width={36} height={14} fill="#2a2a36" />
        <rect x={14} y={-120} width={36} height={14} fill="#2a2a36" />
        <rect x={60} y={-70} width={30} height={10} fill="#2a2a36" />
        <Smoke x={0} y={-130} amt={toasterSmoke} seed="toast" />
      </g>
      {/* living room: window with rain */}
      <g transform="translate(1000 150)">
        <rect x={0} y={0} width={520} height={460} fill={lightning > 0 ? '#c8d8ff' : 'url(#eveSky)'} stroke={INK} strokeWidth={10} />
        <rect x={0} y={0} width={520} height={460} fill="url(#nightBlue)" opacity={0.55} />
        <Rain x={0} y={0} w={520} h={460} n={30} />
        <line x1={260} y1={0} x2={260} y2={460} stroke={INK} strokeWidth={8} />
        <line x1={0} y1={230} x2={520} y2={230} stroke={INK} strokeWidth={8} />
        <path d="M-40 -20 Q30 230 -10 480 L-50 480 Z" fill="#ff9ac8" stroke={INK} strokeWidth={5} />
        <path d="M560 -20 Q490 230 530 480 L570 480 Z" fill="#ff9ac8" stroke={INK} strokeWidth={5} />
      </g>
      {/* wall clock above the couch */}
      <g transform="translate(1900 230)">
        <circle r={70} fill="#ffffff" stroke={INK} strokeWidth={7} />
        <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={6} transform={`rotate(${Math.floor(f / 30) * 6})`} />
        <line x1={0} y1={0} x2={30} y2={0} stroke={INK} strokeWidth={6} />
        <circle r={7} fill={INK} />
      </g>
      {/* picture frames */}
      <rect x={2150} y={170} width={160} height={120} fill="#ffd1e6" stroke={INK} strokeWidth={5} />
      <path d="M2180 270 L2230 210 L2280 270 Z" fill="#7ab8a8" />
      {/* TV on a stand */}
      <g transform="translate(2500 920)">
        <rect x={-180} y={-160} width={360} height={160} fill="#8a5a3a" stroke={INK} strokeWidth={LW} />
        <rect x={-220} y={-440} width={440} height={260} rx={12} fill="#14141c" stroke={INK} strokeWidth={LW} />
        <rect x={-200} y={-420} width={400} height={220} fill={power > 0.5 ? '#2a2a3a' : '#0a0a12'} />
      </g>
      {/* lamp */}
      <g transform="translate(1300 920)">
        <rect x={-8} y={-460} width={16} height={460} fill="#3a3a48" />
        <path d="M-70 -460 L70 -460 L50 -560 L-50 -560 Z" fill="#ffd8a8" stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-480} r={260} fill="url(#cozyLamp)" opacity={0.6 * power} />
      </g>
      {/* floor + rug */}
      <rect x={-1200} y={floorY} width={4200} height={H - floorY + 600} fill="url(#woodFloor)" />
      {new Array(22).fill(0).map((_, i) => <line key={i} x1={-1200 + i * 200} y1={floorY} x2={-1500 + i * 230} y2={H + 300} stroke="rgba(0,0,0,0.1)" strokeWidth={4} />)}
      <ellipse cx={1900} cy={floorY + 90} rx={560} ry={70} fill="#ff9ac8" opacity={0.7} />
      <line x1={-1200} x2={3000} y1={floorY} y2={floorY} stroke={INK} strokeWidth={LW} />
      {/* blackout */}
      {power < 1 && <rect x={-1200} y={-600} width={4200} height={H + 1200} fill="#0a0c24" opacity={(1 - power) * 0.72} />}
      {lightning > 0 && <rect x={-1200} y={-600} width={4200} height={H + 1200} fill="#dfe8ff" opacity={lightning * 0.45} />}
    </g>
  );
};

/** The couch (drawn in front of seated characters' lower bodies). */
export const Couch: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-420} y={-330} width={840} height={200} rx={50} fill="#5a8ae8" stroke={INK} strokeWidth={LW} />
    <rect x={-460} y={-170} width={920} height={170} rx={40} fill="#4a7ad8" stroke={INK} strokeWidth={LW} />
    <rect x={-500} y={-280} width={110} height={280} rx={40} fill="#5a8ae8" stroke={INK} strokeWidth={LW} />
    <rect x={390} y={-280} width={110} height={280} rx={40} fill="#5a8ae8" stroke={INK} strokeWidth={LW} />
    <rect x={-300} y={-200} width={130} height={100} rx={20} fill="#ffd84a" stroke={INK} strokeWidth={4} transform="rotate(-8 -235 -150)" />
    <rect x={180} y={-200} width={130} height={100} rx={20} fill="#ff9ac8" stroke={INK} strokeWidth={4} transform="rotate(8 245 -150)" />
  </g>
);

/** The blanket fort over the couch, with battery fairy lights. */
export const Fort: React.FC<{x: number; y: number; s?: number; collapse?: number}> = ({x, y, s = 1, collapse = 0}) => {
  const f = useCurrentFrame();
  const c = collapse;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M-560 0 Q-520 ${-380 + c * 330} 0 ${-480 + c * 430} Q520 ${-380 + c * 330} 560 0 Z`} fill="#f2c8e0" stroke={INK} strokeWidth={LW} opacity={0.95} />
      <path d={`M-200 0 Q-150 ${-250 + c * 200} 0 ${-480 + c * 430} Q150 ${-250 + c * 200} 200 0 Z`} fill="#1a1426" opacity={0.85 * (1 - c)} />
      {new Array(12).fill(0).map((_, i) => {
        const t = i / 11;
        const px = -520 + 1040 * t;
        const py = -Math.sin(t * Math.PI) * (420 - c * 380) + 10;
        return (
          <g key={i}>
            <circle cx={px} cy={py} r={22} fill="url(#cozyLamp)" opacity={0.6 + 0.4 * Math.sin(f * 0.15 + i)} />
            <circle cx={px} cy={py} r={7} fill={['#fff2b0', '#ffc2dc', '#c2e8ff'][i % 3]} />
          </g>
        );
      })}
    </g>
  );
};

/** Projected stars on the blanket ceiling (inside the fort). */
export const StarCeiling: React.FC<{o?: number}> = ({o = 1}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#3a2a5a" />
      {new Array(20).fill(0).map((_, i) => (
        <path key={i} d={`M-500 ${-200 + i * 80} Q${W / 2} ${-160 + i * 80 + 40} ${W + 500} ${-200 + i * 80}`} stroke="rgba(255,200,230,0.08)" strokeWidth={30} fill="none" />
      ))}
      <g transform={`rotate(${f * 0.05} ${W / 2} ${H / 2})`}>
        {new Array(70).fill(0).map((_, i) => {
          const x = random(`sc${i}`) * (W + 800) - 400;
          const y = random(`sy${i}`) * (H + 400) - 300;
          const r = 3 + random(`sr${i}`) * 7;
          return <path key={i} transform={`translate(${x} ${y}) scale(${r / 10})`} d="M0 -10 L3 -3 L10 0 L3 3 L0 10 L-3 3 L-10 0 L-3 -3 Z" fill="#fff6d0" opacity={0.5 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />;
        })}
      </g>
    </g>
  );
};

/** Front porch: house facade, door, porch light, steps, garden. */
export const Porch: React.FC<{night?: boolean; rain?: boolean; doorOpen?: number}> = ({night = false, rain = false, doorOpen = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={night ? 'url(#nightBlue)' : 'url(#eveSky)'} />
      {night &&
        new Array(60).fill(0).map((_, i) => (
          <circle key={i} cx={random(`ps${i}`) * (W + 400) - 200} cy={random(`py${i}`) * 400 - 150} r={1.5 + random(`pr${i}`) * 2} fill="#ffffff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />
        ))}
      {/* house wall */}
      <rect x={300} y={60} width={1400} height={900} fill="#f2d8c0" stroke={INK} strokeWidth={LW} />
      <path d="M240 60 L1000 -200 L1760 60 Z" fill="#a84a3a" stroke={INK} strokeWidth={LW} />
      {/* door */}
      <g transform="translate(1000 860)">
        <rect x={-150} y={-480} width={300} height={480} fill="#3a2418" />
        <rect x={-150} y={-480} width={300} height={480} fill="url(#cozyLamp)" opacity={doorOpen * 0.8} />
        <g transform={`translate(-150 0) scale(${1 - doorOpen * 0.8} 1)`}>
          <rect x={0} y={-480} width={300} height={480} fill="#e8607a" stroke={INK} strokeWidth={LW} />
          <rect x={40} y={-440} width={220} height={160} rx={8} fill="none" stroke="#c84a64" strokeWidth={6} />
          <rect x={40} y={-240} width={220} height={200} rx={8} fill="none" stroke="#c84a64" strokeWidth={6} />
          <circle cx={260} cy={-240} r={12} fill="#f2c23a" stroke={INK} strokeWidth={3} />
        </g>
      </g>
      {/* windows */}
      {[520, 1480].map((wx) => (
        <g key={wx}>
          <rect x={wx - 140} y={300} width={280} height={240} fill={night ? '#ffd88a' : '#bfe6ff'} stroke={INK} strokeWidth={8} />
          <line x1={wx} y1={300} x2={wx} y2={540} stroke={INK} strokeWidth={6} />
          <rect x={wx - 160} y={540} width={320} height={50} fill="#5ab85a" stroke={INK} strokeWidth={5} />
          {[0, 1, 2, 3].map((k) => <circle key={k} cx={wx - 120 + k * 80} cy={540} r={18} fill={['#ff6fae', '#ffd84a', '#ff9a5a', '#ffffff'][k]} stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      {/* porch light */}
      <g transform="translate(1220 420)">
        <circle r={260} fill="url(#cozyLamp)" opacity={night ? 0.9 : 0.4} />
        <rect x={-20} y={-40} width={40} height={60} rx={8} fill="#2a2a36" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-6} rx={12} ry={18} fill="#fff2b0" />
      </g>
      {/* steps + path */}
      <rect x={760} y={860} width={480} height={40} fill="#c9b8a6" stroke={INK} strokeWidth={5} />
      <rect x={720} y={900} width={560} height={40} fill="#bfae9a" stroke={INK} strokeWidth={5} />
      <rect x={-600} y={940} width={W + 1200} height={600} fill={night ? '#2a4a3a' : '#5ab85a'} />
      <path d="M760 940 L640 1300 L1360 1300 L1240 940 Z" fill="#d8cbb8" stroke={INK} strokeWidth={5} />
      {/* puddles reflecting the stars after the rain */}
      {night && [[420, 1010], [1600, 1030]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={130} ry={22} fill="#3a4a7a" stroke="#6a7ab8" strokeWidth={3} />)}
      {rain && <Rain x={-200} y={-200} w={W + 400} h={H + 400} n={90} />}
    </g>
  );
};

/** School hallway is reused from Env; Noah's bedroom with a mirror for the panic montage. */
export const Mirror: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-560} width={300} height={560} rx={140} fill="#d4f0ff" stroke={INK} strokeWidth={8} />
    <path d="M-80 -460 L-20 -520 M-90 -380 L10 -480" stroke="#ffffff" strokeWidth={10} />
  </g>
);

/** Volcano model on newspaper. eruption 0..1 */
export const Volcano: React.FC<{x: number; y: number; s?: number; erupt?: number}> = ({x, y, s = 1, erupt = 0}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-300 20 L-260 -10 L300 -20 L320 30 Z" fill="#e8e4d8" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => <line key={k} x1={-230 + k * 120} y1={0} x2={-170 + k * 120} y2={0} stroke="#9a9a9a" strokeWidth={4} />)}
      <path d="M-200 0 L-50 -260 L50 -260 L200 0 Z" fill="#8a5a3a" stroke={INK} strokeWidth={LW} />
      <path d="M-50 -260 L-20 -200 L10 -250 L30 -190 L50 -260 Z" fill="#e8402a" stroke={INK} strokeWidth={4} />
      {erupt > 0 && (
        <g>
          <path d={`M-40 -260 Q${-20 + Math.sin(f) * 10} ${-260 - erupt * 700} 0 ${-260 - erupt * 760} Q${20} ${-260 - erupt * 700} 40 -260 Z`} fill="#ff4a3a" stroke={INK} strokeWidth={4} />
          {new Array(14).fill(0).map((_, i) => (
            <circle key={i} cx={(random(`ve${i}`) - 0.5) * 600 * erupt} cy={-260 - erupt * 760 + random(`vy${i}`) * 400 * erupt} r={14 + random(`vr${i}`) * 20} fill="#ff6a5a" stroke={INK} strokeWidth={3} />
          ))}
        </g>
      )}
    </g>
  );
};

/** Pizza box, umbrella, extinguisher, poster tube — handheld props drawn at a point. */
export const PizzaBox: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-110} y={-24} width={220} height={40} fill="#e8c890" stroke={INK} strokeWidth={5} />
    <g transform={`translate(0 -24) scale(1 ${1 - open * 1.8})`}>
      <rect x={-110} y={-14} width={220} height={14} fill="#f2d8a8" stroke={INK} strokeWidth={4} />
    </g>
    <path d="M-30 -2 c-8 -10 -22 -2 -14 8 l14 12 l14 -12 c8 -10 -6 -18 -14 -8 Z" fill="#e8402a" />
  </g>
);

export const Umbrella: React.FC<{x: number; y: number; s?: number; closed?: boolean}> = ({x, y, s = 1, closed}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {closed ? (
      <g>
        <path d="M0 -260 L-20 -40 L20 -40 Z" fill="#ff6fae" stroke={INK} strokeWidth={5} />
        <line x1={0} y1={-40} x2={0} y2={20} stroke={INK} strokeWidth={8} />
      </g>
    ) : (
      <g>
        <path d="M-220 -200 Q0 -420 220 -200 Q170 -230 110 -200 Q55 -230 0 -200 Q-55 -230 -110 -200 Q-170 -230 -220 -200 Z" fill="#ff6fae" stroke={INK} strokeWidth={6} />
        <line x1={0} y1={-200} x2={0} y2={0} stroke={INK} strokeWidth={8} />
        <path d="M0 0 q0 30 -26 30" stroke={INK} strokeWidth={8} fill="none" />
      </g>
    )}
  </g>
);

export const Extinguisher: React.FC<{x: number; y: number; s?: number; spray?: number; rot?: number}> = ({x, y, s = 1, spray = 0, rot = 0}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-34} y={-150} width={68} height={170} rx={30} fill="#e8302a" stroke={INK} strokeWidth={5} />
      <rect x={-20} y={-176} width={40} height={30} fill="#2a2a36" />
      <path d="M20 -170 L90 -190 L96 -176 Z" fill="#2a2a36" />
      {spray > 0 &&
        new Array(16).fill(0).map((_, i) => (
          <circle key={i} cx={100 + i * 34 + Math.sin(f + i) * 10} cy={-184 + Math.sin(i * 1.7 + f * 0.6) * i * 6} r={14 + i * 4} fill="#ffffff" opacity={spray * (1 - i / 18)} />
        ))}
    </g>
  );
};

/* -------------------------------------------------- phone screens */
const PhoneFrame: React.FC<{children: React.ReactNode; x: number; y: number; s: number; title: string; color: string}> = ({children, x, y, s, title, color}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-520} width={600} height={1040} rx={70} fill="#1a1a24" stroke={INK} strokeWidth={10} />
    <rect x={-270} y={-490} width={540} height={980} rx={50} fill="#fff8fb" />
    <rect x={-60} y={-480} width={120} height={28} rx={14} fill="#1a1a24" />
    <rect x={-270} y={-440} width={540} height={110} fill={color} />
    <text x={0} y={-370} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={40} fill="#1a1220">{title}</text>
    {children}
  </g>
);

/** Mom's text to Noah. */
export const MomText: React.FC<{show: number; x?: number; y?: number; s?: number}> = ({show, x = 960, y = 540, s = 0.95}) => (
  <PhoneFrame x={x} y={y} s={s} title="Mom" color="#ffe0b8">
    <g opacity={show} transform={`translate(0 ${(1 - show) * 30})`}>
      <rect x={-240} y={-290} width={440} height={330} rx={34} fill="#ffe6c8" />
      {["Dad and I are away", "tonight! Emma is coming", "over at 6 to finish your", "science project.", "Be nice. Clean your", "room!!"].map((ln, i) => (
        <text key={i} x={-215} y={-238 + i * 50} fontFamily="Fredoka" fontWeight={600} fontSize={34} fill="#1a1220">{ln}</text>
      ))}
    </g>
  </PhoneFrame>
);

/** Emma's lock-screen preview — her thumb covers the sender's name. */
export const EmmaPreview: React.FC<{x?: number; y?: number; s?: number}> = ({x = 960, y = 540, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-320} y={-180} width={640} height={360} rx={50} fill="#1a1a24" stroke={INK} strokeWidth={10} />
    <rect x={-290} y={-150} width={580} height={300} rx={34} fill="#ffd1e6" />
    <rect x={-260} y={-120} width={520} height={190} rx={30} fill="#ffffff" />
    <circle cx={-205} cy={-60} r={30} fill="#ffb84a" />
    <text x={-60} y={-10} fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#1a1220">Can't wait for Saturday!</text>
    <text x={-60} y={34} fontFamily="Fredoka" fontWeight={700} fontSize={32} fill="#e8305a">❤ He has no idea!</text>
    {/* her thumb, covering the name */}
    <ellipse cx={-80} cy={-74} rx={110} ry={58} fill="#ffe6d6" stroke={INK} strokeWidth={6} />
    <path d="M-150 -90 Q-80 -110 -10 -90" stroke="#f2c8b0" strokeWidth={6} fill="none" />
  </g>
);

/** Emma turns her phone around: it's Noah's mom, planning his surprise party. */
export const EmmaReveal: React.FC<{show: number; x?: number; y?: number; s?: number}> = ({show, x = 960, y = 540, s = 0.95}) => (
  <PhoneFrame x={x} y={y} s={s} title="Noah's Mom 🙂" color="#ffe0b8">
    <g opacity={show}>
      <rect x={-240} y={-300} width={420} height={80} rx={30} fill="#ffe6c8" />
      <text x={-215} y={-250} fontFamily="Fredoka" fontWeight={600} fontSize={30} fill="#1a1220">Cake ordered! 🎂</text>
      {/* the cake picture */}
      <rect x={-240} y={-200} width={420} height={300} rx={24} fill="#fff0f6" />
      <rect x={-140} y={-60} width={220} height={120} rx={14} fill="#ff9ac8" stroke={INK} strokeWidth={5} />
      <rect x={-120} y={-130} width={180} height={80} rx={12} fill="#fff2f8" stroke={INK} strokeWidth={5} />
      {[-90, -40, 10, 40].map((cx) => (
        <g key={cx}>
          <rect x={cx - 5} y={-170} width={10} height={40} fill="#4a8ae8" />
          <ellipse cx={cx} cy={-178} rx={6} ry={10} fill="#ffcf5a" />
        </g>
      ))}
      <text x={-30} y={20} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffffff">NOAH</text>
      <rect x={-240} y={130} width={420} height={80} rx={30} fill="#ffe6c8" />
      <text x={-215} y={180} fontFamily="Fredoka" fontWeight={600} fontSize={30} fill="#1a1220">Can't wait for Saturday!</text>
      <rect x={-240} y={230} width={420} height={80} rx={30} fill="#ffe6c8" />
      <text x={-215} y={280} fontFamily="Fredoka" fontWeight={600} fontSize={30} fill="#1a1220">❤ He has no idea!</text>
      <rect x={-20} y={330} width={240} height={80} rx={30} fill="#ff6fae" />
      <text x={0} y={380} fontFamily="Fredoka" fontWeight={600} fontSize={30} fill="#ffffff">I'll keep him busy</text>
    </g>
  </PhoneFrame>
);

/** Mom's video call on the tablet (voice-only character: avatar + sound wave). */
export const MomCall: React.FC<{x: number; y: number; s?: number; talk: number}> = ({x, y, s = 1, talk}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-260} y={-180} width={520} height={360} rx={30} fill="#1a1a24" stroke={INK} strokeWidth={8} />
      <rect x={-235} y={-155} width={470} height={310} rx={18} fill="#ffe0b8" />
      <circle cx={0} cy={-40} r={70} fill="#ff9a6a" stroke={INK} strokeWidth={5} />
      <text x={0} y={-22} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill="#ffffff">M</text>
      {new Array(13).fill(0).map((_, i) => {
        const hgt = 8 + Math.abs(Math.sin(f * 0.5 + i)) * 50 * talk;
        return <rect key={i} x={-120 + i * 20} y={90 - hgt / 2} width={12} height={hgt} rx={6} fill="#e8605a" />;
      })}
      <circle cx={190} cy={-120} r={14} fill="#5ab85a" />
    </g>
  );
};
