import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {W, H} from './FX';

/** Night / gothic environments for "What If Your Crush Was a Vampire?!" */
const INK = '#1a1220';
const LW = 6;

export const VDefs: React.FC = () => (
  <defs>
    <linearGradient id="duskSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#2a1f5e" />
      <stop offset="45%" stopColor="#8a3f8a" />
      <stop offset="80%" stopColor="#ff8a6a" />
      <stop offset="100%" stopColor="#ffcf8a" />
    </linearGradient>
    <linearGradient id="moonSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#070616" />
      <stop offset="60%" stopColor="#1c1546" />
      <stop offset="100%" stopColor="#3a2a6a" />
    </linearGradient>
    <linearGradient id="sunriseSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#3a4a8a" />
      <stop offset="45%" stopColor="#c98ab0" />
      <stop offset="75%" stopColor="#ffb88a" />
      <stop offset="100%" stopColor="#ffe6a8" />
    </linearGradient>
    <radialGradient id="lampGlow">
      <stop offset="0%" stopColor="rgba(255,230,160,0.85)" />
      <stop offset="100%" stopColor="rgba(255,210,120,0)" />
    </radialGradient>
    <radialGradient id="redGlow">
      <stop offset="0%" stopColor="rgba(255,40,60,0.8)" />
      <stop offset="100%" stopColor="rgba(255,40,60,0)" />
    </radialGradient>
    <radialGradient id="pinkAura">
      <stop offset="0%" stopColor="rgba(255,120,190,0.7)" />
      <stop offset="100%" stopColor="rgba(255,120,190,0)" />
    </radialGradient>
    <radialGradient id="bigMoon">
      <stop offset="0%" stopColor="rgba(255,250,235,1)" />
      <stop offset="40%" stopColor="rgba(240,235,255,0.55)" />
      <stop offset="100%" stopColor="rgba(200,190,255,0)" />
    </radialGradient>
  </defs>
);

/** Darkness with a warm hole of light (lamps / lantern / phone). */
export const Dark: React.FC<{id: string; x: number; y: number; r: number; amt?: number; color?: string}> = ({id, x, y, r, amt = 0.75, color = '8,6,24'}) => {
  const f = useCurrentFrame();
  const fl = 1 + Math.sin(f * 0.7) * 0.015;
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={id} cx={x} cy={y} r={r * fl} gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={`rgba(${color},0)`} />
          <stop offset="55%" stopColor={`rgba(${color},${amt * 0.45})`} />
          <stop offset="100%" stopColor={`rgba(${color},${amt})`} />
        </radialGradient>
      </defs>
      <rect x={-2000} y={-2000} width={W + 4000} height={H + 4000} fill={`url(#${id})`} />
    </g>
  );
};

/** Flock of flapping bats. */
export const Bats: React.FC<{n?: number; t: number; x0?: number; y0?: number; spread?: number; dir?: number; seed?: string; s?: number}> = ({n = 12, t, x0 = 960, y0 = 400, spread = 900, dir = 1, seed = 'bat', s = 1}) => {
  const f = useCurrentFrame();
  if (t < 0 || t > 3.2) return null;
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const a = (random(`${seed}a${i}`) - 0.5) * Math.PI * 0.9 + (dir > 0 ? -0.3 : Math.PI + 0.3);
        const sp = (0.5 + random(`${seed}s${i}`)) * spread;
        const x = x0 + Math.cos(a) * sp * t * 0.6 + Math.sin(t * 6 + i) * 20;
        const y = y0 + Math.sin(a) * sp * t * 0.35 - t * 120 + Math.cos(t * 7 + i) * 14;
        const flap = Math.sin(f * 1.4 + i * 2);
        const sc = s * (0.5 + random(`${seed}z${i}`) * 0.8);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.min(1, (3.2 - t) * 2)}>
            <path d={`M0 0 Q-30 ${-30 * flap} -64 ${-10 * flap} Q-48 ${4} -40 ${14} Q-24 4 0 10 Q24 4 40 14 Q48 4 64 ${-10 * flap} Q30 ${-30 * flap} 0 0 Z`} fill="#1a1426" stroke="#0a0812" strokeWidth={2} />
            <circle cx={-5} cy={4} r={2.5} fill="#ff4f6a" />
            <circle cx={5} cy={4} r={2.5} fill="#ff4f6a" />
          </g>
        );
      })}
    </g>
  );
};

export const Stars: React.FC<{n?: number; seed?: string; y1?: number}> = ({n = 80, seed = 'st', y1 = 600}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => (
        <circle key={i} cx={random(`${seed}x${i}`) * (W + 600) - 300} cy={random(`${seed}y${i}`) * y1 - 200} r={1.2 + random(`${seed}r${i}`) * 2.4} fill="#ffffff" opacity={0.35 + 0.65 * Math.abs(Math.sin(f * 0.04 + i))} />
      ))}
    </g>
  );
};

/* -------------------------------------------------- school at dusk */
export const SchoolDusk: React.FC<{dusk: number}> = ({dusk}) => {
  // dusk 0 = sunset … 1 = night
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="url(#duskSky)" />
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="url(#moonSky)" opacity={dusk} />
      <g opacity={dusk}>
        <Stars n={60} seed="sd" y1={500} />
      </g>
      <circle cx={1500} cy={680 + dusk * 260} r={120} fill="#ffcf6a" opacity={1 - dusk} />
      {/* main school building */}
      <rect x={260} y={300} width={1400} height={600} fill="#c9a48a" stroke={INK} strokeWidth={LW} />
      <rect x={260} y={300} width={1400} height={600} fill="#1c1546" opacity={dusk * 0.55} />
      <path d="M220 300 L960 120 L1700 300 Z" fill="#6a3a4a" stroke={INK} strokeWidth={LW} />
      {/* clock tower */}
      <rect x={880} y={0} width={160} height={300} fill="#b89478" stroke={INK} strokeWidth={LW} />
      <path d="M860 0 L960 -140 L1060 0 Z" fill="#5a2a3a" stroke={INK} strokeWidth={LW} />
      <circle cx={960} cy={110} r={56} fill="#fff4d0" stroke={INK} strokeWidth={6} />
      <line x1={960} y1={110} x2={960} y2={74} stroke={INK} strokeWidth={6} />
      <line x1={960} y1={110} x2={990} y2={120} stroke={INK} strokeWidth={5} />
      {/* windows light up one by one */}
      {new Array(3).fill(0).map((_, r) =>
        new Array(9).fill(0).map((__, c) => {
          const on = dusk > 0.3 + ((r * 9 + c) * 37 % 27) / 40;
          return <rect key={`${r}${c}`} x={320 + c * 150} y={350 + r * 170} width={90} height={110} fill={on ? '#ffd88a' : '#4a4a7a'} stroke={INK} strokeWidth={4} />;
        }),
      )}
      <rect x={880} y={720} width={160} height={180} fill="#5a3a2a" stroke={INK} strokeWidth={5} />
      {/* trees in silhouette */}
      {[100, 1820].map((tx) => (
        <g key={tx} transform={`translate(${tx} 940) rotate(${Math.sin(f * 0.03 + tx) * 1.5})`}>
          <rect x={-18} y={-260} width={36} height={260} fill="#2a1a2e" />
          <circle cx={0} cy={-300} r={140} fill="#2a1a3e" />
          <circle cx={-80} cy={-240} r={90} fill="#2a1a3e" />
          <circle cx={80} cy={-250} r={100} fill="#2a1a3e" />
        </g>
      ))}
      <rect x={-500} y={900} width={W + 1000} height={400} fill="#3a2a4a" />
    </g>
  );
};

/* -------------------------------------------------- old library at night */
export const Library: React.FC<{flicker?: number}> = ({flicker = 0}) => {
  const f = useCurrentFrame();
  const fl = 0.85 + 0.15 * Math.sin(f * 0.9) - flicker * 0.6 * Math.abs(Math.sin(f * 3));
  return (
    <g>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#2a1a22" />
      {/* tall shelves */}
      {new Array(8).fill(0).map((_, i) => (
        <g key={i} transform={`translate(${-200 + i * 300} 80)`}>
          <rect x={0} y={0} width={260} height={820} fill="#5a3422" stroke={INK} strokeWidth={LW} />
          {new Array(6).fill(0).map((__, r) => (
            <g key={r}>
              <rect x={10} y={20 + r * 132} width={240} height={10} fill="#3a2016" />
              {new Array(9).fill(0).map((___, b) => (
                <rect key={b} x={16 + b * 26} y={40 + r * 132 + (b % 3) * 6} width={22} height={100 - (b % 3) * 6} fill={['#8a2a3a', '#2a4a6a', '#3a6a4a', '#6a4a8a', '#a8783a'][(b + r + i) % 5]} stroke={INK} strokeWidth={2} />
              ))}
            </g>
          ))}
        </g>
      ))}
      {/* arched window with moon */}
      <g transform="translate(860 40)">
        <path d="M0 360 L0 120 Q100 -20 200 120 L200 360 Z" fill="url(#moonSky)" stroke={INK} strokeWidth={8} />
        <circle cx={120} cy={130} r={34} fill="#fff8e0" />
        <line x1={100} y1={40} x2={100} y2={360} stroke={INK} strokeWidth={6} />
        <line x1={0} y1={220} x2={200} y2={220} stroke={INK} strokeWidth={6} />
      </g>
      <rect x={-500} y={900} width={W + 1000} height={400} fill="#4a2a1e" />
      {new Array(12).fill(0).map((_, i) => (
        <line key={i} x1={-500 + i * 260} y1={900} x2={-800 + i * 320} y2={H + 200} stroke="rgba(0,0,0,0.25)" strokeWidth={5} />
      ))}
      {/* green desk lamps */}
      {[420, 1500].map((lx) => (
        <g key={lx}>
          <circle cx={lx} cy={760} r={300} fill="url(#lampGlow)" opacity={0.55 * fl} />
          <rect x={lx - 6} y={760} width={12} height={90} fill="#c9a24a" />
          <path d={`M${lx - 60} 770 Q${lx} 710 ${lx + 60} 770 Z`} fill="#2a7a4a" stroke={INK} strokeWidth={5} />
          <ellipse cx={lx} cy={772} rx={30} ry={8} fill="#fff2b0" opacity={fl} />
        </g>
      ))}
      {/* candles on the shelves */}
      {[150, 750, 1300, 1780].map((cx, i) => (
        <g key={cx}>
          <circle cx={cx} cy={220} r={70} fill="url(#lampGlow)" opacity={0.6 * fl} />
          <rect x={cx - 7} y={220} width={14} height={36} fill="#f2ead8" />
          <ellipse cx={cx + Math.sin(f * 0.5 + i) * 2} cy={210} rx={5 * fl} ry={11 * fl} fill="#ffcf5a" />
        </g>
      ))}
    </g>
  );
};

export const LibraryDesk: React.FC<{x: number; y: number; w?: number}> = ({x, y, w = 900}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-30} width={w} height={40} rx={8} fill="#7a4a2a" stroke={INK} strokeWidth={LW} />
    <rect x={-w / 2 + 30} y={10} width={30} height={200} fill="#5a3422" stroke={INK} strokeWidth={4} />
    <rect x={w / 2 - 60} y={10} width={30} height={200} fill="#5a3422" stroke={INK} strokeWidth={4} />
    <g transform={`translate(${-w / 4} -30)`}>
      <path d="M-90 0 L0 -20 L90 0 L90 -8 L0 -28 L-90 -8 Z" fill="#f2ead8" stroke={INK} strokeWidth={4} />
    </g>
    <g transform={`translate(${w / 4 + 60} -30)`}>
      <rect x={-40} y={-70} width={80} height={70} fill="#2a7a4a" stroke={INK} strokeWidth={4} rx={6} />
    </g>
  </g>
);

/* -------------------------------------------------- vending corner */
export const VendingCorner: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#1e1a30" />
      <rect x={-500} y={880} width={W + 1000} height={400} fill="#2a2640" />
      {[1300, 1560].map((vx, i) => (
        <g key={vx} transform={`translate(${vx} 880)`}>
          <circle cx={110} cy={-300} r={360} fill={i ? 'rgba(120,200,255,0.18)' : 'rgba(255,120,190,0.18)'} />
          <rect x={0} y={-640} width={230} height={640} rx={14} fill={i ? '#3a6ad8' : '#e84a7a'} stroke={INK} strokeWidth={LW} />
          <rect x={20} y={-610} width={150} height={420} fill="#bfe6ff" stroke={INK} strokeWidth={4} opacity={0.85 + 0.1 * Math.sin(f * 0.2 + i)} />
          {new Array(4).fill(0).map((_, r) =>
            new Array(3).fill(0).map((__, c) => <rect key={`${r}${c}`} x={30 + c * 46} y={-590 + r * 100} width={34} height={70} rx={6} fill={['#ffd84a', '#ff6f6f', '#7ad07a', '#c9a8f2'][(r + c) % 4]} />),
          )}
          <rect x={20} y={-160} width={190} height={60} fill="#1a1220" />
        </g>
      ))}
      <rect x={200} y={700} width={600} height={30} rx={6} fill="#c9ced6" stroke={INK} strokeWidth={5} />
      <rect x={220} y={730} width={20} height={150} fill="#8a8f96" />
      <rect x={760} y={730} width={20} height={150} fill="#8a8f96" />
    </g>
  );
};

/* -------------------------------------------------- archive room */
export const Archive: React.FC = () => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.05) * 8;
  return (
    <g>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#1e1612" />
      {new Array(7).fill(0).map((_, i) =>
        new Array(4).fill(0).map((__, r) => (
          <rect key={`${i}${r}`} x={-100 + i * 300} y={120 + r * 200} width={240} height={150} fill={['#6a4a2a', '#7a5a3a', '#5a3a22'][(i + r) % 3]} stroke={INK} strokeWidth={4} />
        )),
      )}
      <rect x={-500} y={900} width={W + 1000} height={400} fill="#2a1e16" />
      {/* swinging bulb */}
      <g transform={`rotate(${sw} 960 -40)`}>
        <line x1={960} y1={-40} x2={960} y2={160} stroke={INK} strokeWidth={4} />
        <circle cx={960} cy={220} r={420} fill="url(#lampGlow)" opacity={0.55} />
        <circle cx={960} cy={180} r={24} fill="#fff2b0" stroke={INK} strokeWidth={4} />
      </g>
      {/* drifting dust */}
      {new Array(30).fill(0).map((_, i) => (
        <circle key={i} cx={(random(`dx${i}`) * W + f * 0.4) % W} cy={(random(`dy${i}`) * 800 + f * 0.3) % 900} r={2 + random(`dr${i}`) * 3} fill="#fff2d0" opacity={0.35} />
      ))}
    </g>
  );
};

/** The 1926 class photo (sepia), with Emma and a boy who looks like Noah. */
export const OldPhoto: React.FC<{x: number; y: number; s?: number; zoom?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-470} y={-330} width={940} height={660} rx={10} fill="#c9a24a" stroke={INK} strokeWidth={10} />
    <rect x={-430} y={-290} width={860} height={580} fill="#d8c4a0" />
    <rect x={-430} y={-290} width={860} height={580} fill="rgba(120,80,40,0.25)" />
  </g>
);

/* -------------------------------------------------- clock tower interior */
export const ClockTower: React.FC = () => {
  const f = useCurrentFrame();
  const gear = (cx: number, cy: number, r: number, sp: number, teeth = 14) => (
    <g transform={`rotate(${f * sp} ${cx} ${cy})`}>
      {new Array(teeth).fill(0).map((_, i) => (
        <rect key={i} x={cx - r * 0.12} y={cy - r - r * 0.18} width={r * 0.24} height={r * 0.3} fill="#5a4a3a" stroke={INK} strokeWidth={3} transform={`rotate(${(i * 360) / teeth} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={r} fill="#6a5a46" stroke={INK} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={r * 0.5} fill="none" stroke="#4a3a2a" strokeWidth={8} />
      <circle cx={cx} cy={cy} r={r * 0.15} fill="#3a2a1e" />
    </g>
  );
  return (
    <g>
      <rect x={-500} y={-500} width={W + 1000} height={H + 1000} fill="#1a1426" />
      {/* giant translucent clock face with moonlight */}
      <g transform="translate(1180 470)">
        <circle r={430} fill="#2a2a5a" stroke={INK} strokeWidth={14} />
        <circle r={430} fill="url(#bigMoon)" opacity={0.75} />
        {new Array(12).fill(0).map((_, i) => (
          <rect key={i} x={-10} y={-410} width={20} height={56} fill="#1a1426" transform={`rotate(${i * 30})`} />
        ))}
        {/* hands seen from behind */}
        <rect x={-10} y={-330} width={20} height={330} fill="#1a1426" transform="rotate(-6)" />
        <rect x={-12} y={-220} width={24} height={220} fill="#1a1426" transform="rotate(170)" />
        <circle r={22} fill="#1a1426" />
        {/* ledge under the clock face */}
        <rect x={-460} y={420} width={920} height={40} fill="#4a3a2e" stroke={INK} strokeWidth={6} />
      </g>
      {/* light rays */}
      <path d="M800 400 L-200 1100 L600 1100 L1000 600 Z" fill="rgba(220,220,255,0.08)" />
      {gear(260, 300, 150, 0.4)}
      {gear(470, 470, 90, -0.66, 10)}
      {gear(200, 700, 110, -0.5, 12)}
      {/* spiral stair rail */}
      <path d="M-60 1080 Q160 800 0 600 Q-160 400 60 200" stroke="#3a2a1e" strokeWidth={22} fill="none" />
      <rect x={-500} y={930} width={W + 1000} height={400} fill="#2a1e1a" />
      {new Array(10).fill(0).map((_, i) => (
        <line key={i} x1={-500 + i * 300} y1={930} x2={-700 + i * 340} y2={H + 200} stroke="rgba(0,0,0,0.3)" strokeWidth={5} />
      ))}
    </g>
  );
};

/* -------------------------------------------------- the rooftop */
export const Rooftop: React.FC<{sunrise?: number; moonX?: number}> = ({sunrise = 0, moonX = 1450}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#moonSky)" />
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#sunriseSky)" opacity={sunrise} />
      <g opacity={1 - sunrise}>
        <Stars n={90} seed="rt" y1={700} />
        <circle cx={moonX} cy={260} r={420} fill="url(#bigMoon)" />
        <circle cx={moonX} cy={260} r={190} fill="#fff8e6" />
        <circle cx={moonX - 50} cy={220} r={30} fill="#efe6cc" />
        <circle cx={moonX + 60} cy={300} r={22} fill="#efe6cc" />
        {/* thin clouds drifting across the moon */}
        <ellipse cx={((f * 0.8) % 2600) - 300} cy={300} rx={260} ry={26} fill="rgba(180,170,220,0.35)" />
      </g>
      {sunrise > 0 && <circle cx={300} cy={860 - sunrise * 160} r={140} fill="#ffe6a0" opacity={sunrise} />}
      {/* city skyline below */}
      {new Array(30).fill(0).map((_, i) => {
        const bx = -400 + i * 100;
        const bh = 120 + random(`cb${i}`) * 260;
        return (
          <g key={i}>
            <rect x={bx} y={760 - bh} width={90} height={bh + 200} fill={sunrise > 0.5 ? '#5a4a7a' : '#1c1840'} />
            {new Array(5).fill(0).map((__, k) => (
              <rect key={k} x={bx + 14 + (k % 2) * 36} y={780 - bh + k * 40} width={18} height={20} fill="#ffd16a" opacity={(1 - sunrise) * (random(`cw${i}${k}`) > 0.4 ? 0.8 : 0)} />
            ))}
          </g>
        );
      })}
      {/* water tower */}
      <g transform="translate(1660 700)">
        <rect x={-130} y={-420} width={260} height={240} rx={20} fill="#6a5a6a" stroke={INK} strokeWidth={LW} />
        <path d="M-150 -420 L0 -520 L150 -420 Z" fill="#4a3a4a" stroke={INK} strokeWidth={LW} />
        <path d="M-110 -180 L-140 140 M110 -180 L140 140 M-110 -180 L120 80 M110 -180 L-120 80" stroke="#3a2a3a" strokeWidth={14} />
        {/* ladder */}
        {new Array(8).fill(0).map((_, k) => (
          <line key={k} x1={-70} y1={-160 + k * 40} x2={-30} y2={-160 + k * 40} stroke="#2a1e2a" strokeWidth={6} />
        ))}
      </g>
      {/* rooftop floor + parapet */}
      <rect x={-800} y={860} width={W + 1600} height={600} fill="#3a3446" />
      <rect x={-800} y={830} width={W + 1600} height={40} fill="#5a5266" stroke={INK} strokeWidth={LW} />
      {new Array(12).fill(0).map((_, i) => (
        <line key={i} x1={-600 + i * 300} y1={870} x2={-900 + i * 360} y2={H + 300} stroke="rgba(0,0,0,0.2)" strokeWidth={5} />
      ))}
      {/* rooftop door hut */}
      <g transform="translate(260 860)">
        <rect x={-150} y={-360} width={300} height={360} fill="#4a4258" stroke={INK} strokeWidth={LW} />
        <rect x={-70} y={-280} width={140} height={280} fill="#14101e" stroke={INK} strokeWidth={5} />
        <rect x={-170} y={-380} width={340} height={30} fill="#5a5266" stroke={INK} strokeWidth={5} />
      </g>
      {sunrise > 0 && <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="rgba(255,200,140,0.12)" opacity={sunrise} />}
    </g>
  );
};

/** Phone screen: Mia's message with a photo of Noah in bed taken from outside his window. */
export const PhoneMia: React.FC<{show: number; photo: number; x?: number; y?: number; s?: number}> = ({show, photo, x = 960, y = 540, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-520} width={600} height={1040} rx={70} fill="#14141c" stroke={INK} strokeWidth={10} />
    <rect x={-270} y={-490} width={540} height={980} rx={50} fill="#1a1626" />
    <rect x={-60} y={-480} width={120} height={28} rx={14} fill="#14141c" />
    <rect x={-270} y={-440} width={540} height={110} fill="#2a2240" />
    <circle cx={-190} cy={-385} r={36} fill="#9a52e0" stroke={INK} strokeWidth={4} />
    <text x={-190} y={-372} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffffff">M</text>
    <text x={-130} y={-392} fontFamily="Fredoka" fontWeight={700} fontSize={36} fill="#f2e8ff">Mia</text>
    <text x={-130} y={-354} fontFamily="Fredoka" fontWeight={600} fontSize={24} fill="#c84a6a">online</text>
    {/* the creepy photo */}
    <g opacity={show} transform={`translate(0 ${(1 - show) * 30})`}>
      <rect x={-240} y={-300} width={420} height={330} rx={22} fill="#0c0a18" stroke="#3a2a5a" strokeWidth={4} />
      <g opacity={photo}>
        {/* window frame seen from outside */}
        <rect x={-210} y={-270} width={360} height={270} fill="#2a2a4a" />
        <rect x={-180} y={-240} width={300} height={210} fill="#3a3a6a" />
        {/* Noah in bed, lit by his phone */}
        <ellipse cx={-30} cy={-120} rx={70} ry={60} fill="rgba(160,200,255,0.25)" />
        <path d="M-150 -60 L110 -60 L110 -30 L-150 -30 Z" fill="#5a8ae8" />
        <circle cx={-60} cy={-110} r={30} fill="#ffe2cf" />
        <path d="M-90 -120 L-96 -150 L-80 -140 L-74 -168 L-60 -146 L-44 -168 L-40 -142 L-24 -154 L-28 -118 Z" fill="#ef5a2a" />
        <rect x={-20} y={-122} width={18} height={30} rx={3} fill="#bfe6ff" />
        <line x1={-30} y1={-270} x2={-30} y2={0} stroke="#2a2a4a" strokeWidth={10} />
        <line x1={-210} y1={-135} x2={150} y2={-135} stroke="#2a2a4a" strokeWidth={10} />
      </g>
    </g>
    <g opacity={show > 0.5 ? photo : 0} transform={`translate(0 ${(1 - photo) * 20})`}>
      <rect x={-240} y={60} width={440} height={130} rx={34} fill="#3a2a5a" />
      <text x={-212} y={112} fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ffffff">Sweet dreams, Noah.</text>
      <text x={-212} y={160} fontFamily="Fredoka" fontWeight={700} fontSize={34} fill="#ff6f8f">See you after sunset ♥</text>
    </g>
    <rect x={-240} y={400} width={480} height={60} rx={30} fill="#2a2240" />
  </g>
);
