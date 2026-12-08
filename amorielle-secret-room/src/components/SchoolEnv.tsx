import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {Hallway} from './Env';
import {W, H} from './FX';

/** Locations + props for "What If You and Your Crush Found a Secret Room at School?" */
const INK = '#1a1220';

export const SchoolDefs: React.FC = () => (
  <defs>
    <linearGradient id="sunsetWin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#ff9a6a" />
      <stop offset="60%" stopColor="#ffc28a" />
      <stop offset="100%" stopColor="#ffe2a8" />
    </linearGradient>
    <radialGradient id="bulbPool">
      <stop offset="0%" stopColor="rgba(255,230,170,0.55)" />
      <stop offset="100%" stopColor="rgba(255,230,170,0)" />
    </radialGradient>
    <radialGradient id="redPool">
      <stop offset="0%" stopColor="rgba(255,40,60,0.55)" />
      <stop offset="100%" stopColor="rgba(255,40,60,0)" />
    </radialGradient>
    <radialGradient id="screenPool">
      <stop offset="0%" stopColor="rgba(110,190,255,0.6)" />
      <stop offset="100%" stopColor="rgba(110,190,255,0)" />
    </radialGradient>
    <radialGradient id="doorLight">
      <stop offset="0%" stopColor="rgba(255,250,220,1)" />
      <stop offset="100%" stopColor="rgba(255,240,200,0)" />
    </radialGradient>
    <linearGradient id="sepia" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#d8c49a" />
      <stop offset="100%" stopColor="#a8926a" />
    </linearGradient>
  </defs>
);

/** Flicker value 0..1 (mostly on, sometimes stutters). */
export const flick = (f: number, seed = 'fl', base = 0.15) => {
  const k = Math.floor(f / 3);
  const r = random(`${seed}${k}`);
  return r < base ? 0.15 + r : 1;
};

/** Floating dust motes in a light beam. */
export const Dust: React.FC<{n?: number; o?: number; seed?: string}> = ({n = 40, o = 1, seed = 'du'}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => {
        const x = (random(`${seed}x${i}`) * W + Math.sin(f * 0.01 + i) * 40 + f * 0.2) % W;
        const y = (random(`${seed}y${i}`) * H + Math.cos(f * 0.013 + i) * 30 - f * 0.15 + H * 4) % H;
        return <circle key={i} cx={x} cy={y} r={1.5 + random(`${seed}r${i}`) * 2.5} fill="#fff4d8" opacity={0.25 + 0.4 * Math.abs(Math.sin(f * 0.03 + i))} />;
      })}
    </g>
  );
};

/* ------------------------------------------------ hallway at night */
export const NightHallway: React.FC<{scroll?: number; flicker?: number; door?: number; doorX?: number; dark?: number}> = ({scroll = 0, flicker = 1, door = 0, doorX = 1500, dark = 0.84}) => (
  <g>
    <Hallway scroll={scroll} />
    <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill={`rgba(12,10,40,${dark})`} />
    {[200, 960, 1720].map((x, i) => (
      <g key={i} opacity={flicker * 0.3}>
        <rect x={x - 90} y={0} width={180} height={18} fill="#fff6d8" />
        <ellipse cx={x} cy={420} rx={240} ry={420} fill="url(#bulbPool)" />
      </g>
    ))}
    {door > 0 && (
      <g>
        <ellipse cx={doorX} cy={560} rx={420} ry={460} fill="url(#doorLight)" opacity={door * 0.6} />
        <rect x={doorX - 110} y={330} width={220} height={550} fill="#fff8e0" opacity={door} />
        <path d={`M${doorX - 110} 330 L${doorX - 110 + 220 * (1 - door * 0.35)} 350 L${doorX - 110 + 220 * (1 - door * 0.35)} 860 L${doorX - 110} 880 Z`} fill="#5a3a24" stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);

/* ------------------------------------------------ classroom at sunset */
export const Classroom: React.FC<{floorY?: number; shelf?: number; doorOpen?: number; doorGlow?: number}> = ({floorY = 900, shelf = 0, doorOpen = 0, doorGlow = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={floorY + 800} fill="#f2dcc0" />
      <rect x={-800} y={floorY - 140} width={W + 1600} height={140} fill="#d8b890" />
      {/* windows with sunset */}
      {[-560, -160].map((x, i) => (
        <g key={i}>
          <rect x={x} y={140} width={320} height={460} fill="url(#sunsetWin)" stroke={INK} strokeWidth={8} />
          <line x1={x + 160} x2={x + 160} y1={140} y2={600} stroke={INK} strokeWidth={6} />
          <line x1={x} x2={x + 320} y1={370} y2={370} stroke={INK} strokeWidth={6} />
          <circle cx={x + 230} cy={480} r={46} fill="#fff2c0" opacity={0.8} />
        </g>
      ))}
      <path d="M-560 600 L-160 600 L500 1100 L-200 1100 Z" fill="rgba(255,200,140,0.18)" />
      {/* chalkboard */}
      <rect x={260} y={170} width={760} height={380} rx={10} fill="#2f5a46" stroke="#8a5a32" strokeWidth={18} />
      <path d="M320 260 q60 -30 120 0 t120 0 M330 330 l180 0 M330 390 l120 0 M700 250 l160 120 M860 250 l-160 120" stroke="rgba(255,255,255,0.55)" strokeWidth={6} fill="none" />
      <circle cx={1180} cy={180} r={50} fill="#ffffff" stroke={INK} strokeWidth={6} />
      <line x1={1180} y1={180} x2={1180} y2={146} stroke={INK} strokeWidth={5} />
      <line x1={1180} y1={180} x2={1206} y2={190} stroke={INK} strokeWidth={5} />
      {/* hidden door in the wall, behind the shelf */}
      <g transform="translate(1520 0)">
        <rect x={0} y={300} width={300} height={600} fill="#1a1020" />
        {doorGlow > 0 && <rect x={0} y={300} width={300} height={600} fill="rgba(255,220,160,0.5)" opacity={doorGlow} />}
        <path d={`M0 300 L${300 * (1 - doorOpen * 0.7)} ${300 + doorOpen * 30} L${300 * (1 - doorOpen * 0.7)} ${900 - doorOpen * 30} L0 900 Z`} fill="#7a5034" stroke={INK} strokeWidth={6} />
        {doorOpen < 0.2 && <circle cx={260} cy={610} r={14} fill="#b8a888" stroke={INK} strokeWidth={4} />}
        {[0, 1, 2, 3].map((k) => <line key={k} x1={20} x2={280 * (1 - doorOpen * 0.7)} y1={360 + k * 140} y2={360 + k * 140} stroke="#5a3824" strokeWidth={4} />)}
      </g>
      {/* bookshelf (slides left) */}
      <g transform={`translate(${1480 - shelf * 420} 0)`}>
        <rect x={0} y={240} width={380} height={660} fill="#8a5a32" stroke={INK} strokeWidth={7} />
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x={14} y={404 + r * 150} width={352} height={12} fill="#6a4224" />
            {new Array(9).fill(0).map((_, k) => (
              <rect key={k} x={24 + k * 37} y={290 + r * 150 + (k % 3) * 6} width={30} height={114 - (k % 3) * 6} fill={['#c84a4a', '#4a78c8', '#e8b84a', '#5aa86a', '#9a6ad8', '#e87a4a'][(k + r) % 6]} stroke={INK} strokeWidth={3} />
            ))}
          </g>
        ))}
      </g>
      <rect x={-800} y={floorY} width={W + 1600} height={600} fill="#c89a6a" />
      {new Array(14).fill(0).map((_, i) => <line key={i} x1={-800 + i * 240} x2={-800 + i * 240 - 200} y1={floorY} y2={H + 300} stroke="rgba(0,0,0,0.08)" strokeWidth={4} />)}
      <line x1={-800} x2={W + 800} y1={floorY} y2={floorY} stroke={INK} strokeWidth={5} />
      <g opacity={0.5 + 0.1 * Math.sin(f * 0.02)} />
    </g>
  );
};

/** School desk (front view) — for sitting characters (bust behind it). */
export const SchoolDesk: React.FC<{x: number; y: number; s?: number; books?: boolean}> = ({x, y, s = 1, books}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-40} width={660} height={40} rx={6} fill="#c88a4a" stroke={INK} strokeWidth={6} />
    <rect x={-300} y={0} width={600} height={190} fill="#a86a3a" stroke={INK} strokeWidth={6} />
    <rect x={-310} y={190} width={24} height={110} fill="#5a5a6a" />
    <rect x={286} y={190} width={24} height={110} fill="#5a5a6a" />
    {books && (
      <g>
        <rect x={-260} y={-76} width={160} height={36} fill="#4a78c8" stroke={INK} strokeWidth={4} />
        <rect x={-250} y={-104} width={140} height={28} fill="#c84a4a" stroke={INK} strokeWidth={4} />
        <path d="M-40 -46 L120 -58 L130 -42 L-30 -38 Z" fill="#ffffff" stroke={INK} strokeWidth={4} />
        <path d="M-20 -50 L100 -56" stroke="#8a8aa6" strokeWidth={3} />
        <rect x={170} y={-54} width={110} height={10} rx={4} fill="#ffd84a" stroke={INK} strokeWidth={3} transform="rotate(-12 220 -50)" />
      </g>
    )}
  </g>
);

/* ------------------------------------------------ the secret room */
export const SecretRoom: React.FC<{floorY?: number; light?: number; red?: number; change?: number; photos?: number; doorX?: number; doorOpen?: number; doorShown?: number; daylight?: number}> = ({floorY = 900, light = 1, red = 0, change = 0, photos = 1, doorX = 160, doorOpen = 0, doorShown = 1, daylight = 0}) => {
  const f = useCurrentFrame();
  const stretch = 1 + change * 0.35;
  return (
    <g>
      <g transform={`translate(960 ${floorY}) scale(${stretch} ${1 + change * 0.12}) translate(-960 ${-floorY})`}>
        <rect x={-800} y={-800} width={W + 1600} height={floorY + 800} fill="#5a4a52" />
        {/* old wallpaper stripes */}
        {new Array(30).fill(0).map((_, i) => <rect key={i} x={-800 + i * 120} y={-800} width={40} height={floorY + 800} fill="rgba(255,255,255,0.04)" />)}
        <rect x={-800} y={floorY - 150} width={W + 1600} height={150} fill="#4a3a40" />
        {/* photographs everywhere */}
        <g opacity={photos}>
          {new Array(22).fill(0).map((_, i) => {
            const px = 320 + (i % 11) * 130 + (random(`pfx${i}`) - 0.5) * 30;
            const py = 160 + Math.floor(i / 11) * 170 + (random(`pfy${i}`) - 0.5) * 30;
            return (
              <g key={i} transform={`rotate(${(random(`pr${i}`) - 0.5) * 16} ${px} ${py})`}>
                <rect x={px - 46} y={py - 56} width={92} height={112} fill="#f2ead8" stroke={INK} strokeWidth={3} />
                <rect x={px - 38} y={py - 48} width={76} height={76} fill="url(#sepia)" />
                <circle cx={px - 12} cy={py - 18} r={9} fill="#6a5a40" />
                <circle cx={px + 14} cy={py - 18} r={9} fill="#6a5a40" />
              </g>
            );
          })}
        </g>
        {/* broken clocks */}
        {[[1540, 220, 60], [1700, 380, 44], [1600, 520, 36]].map(([cx, cy, r], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill="#e8dcc0" stroke={INK} strokeWidth={6} />
            <line x1={cx} y1={cy} x2={cx - r * 0.1} y2={cy - r * 0.7} stroke={INK} strokeWidth={5} />
            <line x1={cx} y1={cy} x2={cx + r * 0.5} y2={cy - r * 0.15} stroke={INK} strokeWidth={4} />
            <path d={`M${cx - r * 0.6} ${cy - r * 0.2} L${cx - r * 0.1} ${cy + r * 0.2} L${cx - r * 0.3} ${cy + r * 0.7}`} stroke={INK} strokeWidth={3} fill="none" />
          </g>
        ))}
        {/* the door they came through */}
        <g opacity={doorShown}>
          <rect x={doorX - 120} y={300} width={240} height={600} fill={daylight > 0 ? '#fffbe8' : '#1a1020'} />
          <path d={`M${doorX - 120} 300 L${doorX - 120 + 240 * (1 - doorOpen * 0.75)} ${300 + doorOpen * 30} L${doorX - 120 + 240 * (1 - doorOpen * 0.75)} ${900 - doorOpen * 30} L${doorX - 120} 900 Z`} fill="#7a5034" stroke={INK} strokeWidth={6} />
        </g>
        {/* old furniture */}
        <rect x={1180} y={floorY - 240} width={180} height={240} fill="#6a4a34" stroke={INK} strokeWidth={5} />
        <rect x={-200} y={floorY - 380} width={260} height={380} fill="#5a3e2c" stroke={INK} strokeWidth={5} />
        <rect x={-180} y={floorY - 340} width={220} height={140} fill="#3a2a20" />
        <rect x={-800} y={floorY} width={W + 1600} height={600} fill="#4a3a32" />
        {new Array(16).fill(0).map((_, i) => <line key={i} x1={-800 + i * 220} x2={-1000 + i * 260} y1={floorY} y2={H + 300} stroke="rgba(0,0,0,0.15)" strokeWidth={4} />)}
        <line x1={-800} x2={W + 800} y1={floorY} y2={floorY} stroke={INK} strokeWidth={5} />
      </g>
      {/* single flickering bulb */}
      <line x1={960} y1={-200} x2={960} y2={80} stroke="#2a2a30" strokeWidth={5} />
      <circle cx={960} cy={96} r={22} fill={light > 0.5 ? '#fff2c0' : '#8a8070'} stroke={INK} strokeWidth={4} />
      <ellipse cx={960} cy={560} rx={760} ry={640} fill="url(#bulbPool)" opacity={light} />
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="rgba(10,6,24,0.5)" opacity={1 - light * 0.6} />
      {red > 0 && <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="rgba(255,30,50,0.35)" opacity={red * (0.6 + 0.4 * Math.abs(Math.sin(f * 0.12)))} />}
      {red > 0 && <ellipse cx={960} cy={60} rx={500} ry={300} fill="url(#redPool)" opacity={red} />}
    </g>
  );
};

/** Old CRT computer on a small table. mode: off | boot | warning | names */
export const Computer: React.FC<{x: number; y: number; s?: number; mode: 'off' | 'boot' | 'warning' | 'names'; reveal?: number}> = ({x, y, s = 1, mode, reveal = 1}) => {
  const f = useCurrentFrame();
  const on = mode !== 'off';
  const names = ['A. MORGAN  1979', 'J. PARK  1986', 'L. REYES  1994', 'S. KHAN  2003', 'D. COLE  2011', 'NOAH', 'EMMA'];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {on && <ellipse cx={0} cy={-200} rx={420} ry={320} fill="url(#screenPool)" opacity={0.8} />}
      <rect x={-220} y={-20} width={440} height={30} fill="#6a4a34" stroke={INK} strokeWidth={5} />
      <rect x={-200} y={10} width={20} height={180} fill="#4a3424" />
      <rect x={180} y={10} width={20} height={180} fill="#4a3424" />
      <rect x={-170} y={-330} width={340} height={300} rx={22} fill="#d8d0b8" stroke={INK} strokeWidth={6} />
      <rect x={-140} y={-302} width={280} height={210} rx={14} fill={on ? '#0a1a3a' : '#2a2a30'} />
      {mode === 'boot' && <rect x={-120} y={-280} width={14} height={20} fill="#7ac8ff" opacity={Math.floor(f / 8) % 2} />}
      {mode === 'warning' && (
        <g opacity={reveal}>
          <rect x={-130} y={-292} width={260} height={190} fill={Math.floor(f / 10) % 2 ? '#3a0a14' : '#0a1a3a'} />
          <path d="M0 -276 L30 -224 L-30 -224 Z" fill="#ff4a5a" />
          <text x={0} y={-232} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={22} fill="#ffffff">!</text>
          <text x={0} y={-180} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={19} fill="#ff6a7a">DO NOT OPEN</text>
          <text x={0} y={-150} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={19} fill="#ff6a7a">THE THIRD DRAWER</text>
        </g>
      )}
      {mode === 'names' &&
        names.map((n, i) => (
          <text key={i} x={-120} y={-272 + i * 26} fontFamily="monospace" fontWeight={700} fontSize={i >= 5 ? 22 : 17} fill={i >= 5 ? '#ff6a7a' : '#7ac8ff'} opacity={reveal * (i + 1) > i ? 1 : 0}>
            {n}
          </text>
        ))}
      {on && <rect x={-140} y={-302} width={280} height={210} rx={14} fill="url(#screenPool)" opacity={0.15} />}
      <rect x={-120} y={-30} width={240} height={14} fill="#c8c0a8" stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** Wooden desk with three drawers. open = which drawer is out (0 none). */
export const DrawerDesk: React.FC<{x: number; y: number; s?: number; open?: number; amt?: number; glow3?: number}> = ({x, y, s = 1, open = 0, amt = 0, glow3 = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-280} y={-330} width={560} height={36} fill="#8a5a36" stroke={INK} strokeWidth={6} />
    <rect x={-260} y={-294} width={520} height={294} fill="#6a4228" stroke={INK} strokeWidth={6} />
    {[1, 2, 3].map((k) => {
      const out = open === k ? amt * 60 : 0;
      return (
        <g key={k} transform={`translate(0 ${out * 0.3}) scale(${1 + out * 0.003})`}>
          {k === 3 && glow3 > 0 && <rect x={-230} y={-290 + (k - 1) * 94} width={460} height={80} fill="rgba(255,60,80,0.4)" opacity={glow3} />}
          <rect x={-220} y={-280 + (k - 1) * 94} width={440} height={76} fill="#8a5a36" stroke={INK} strokeWidth={5} />
          <rect x={-40} y={-250 + (k - 1) * 94} width={80} height={16} rx={6} fill="#c8b07a" stroke={INK} strokeWidth={3} />
          <text x={180} y={-226 + (k - 1) * 94} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#e8d0a0">{['I', 'II', 'III'][k - 1]}</text>
        </g>
      );
    })}
  </g>
);

/** Small old voice recorder. */
export const Recorder: React.FC<{x: number; y: number; s?: number; playing?: boolean}> = ({x, y, s = 1, playing}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-50} y={-90} width={100} height={180} rx={18} fill="#3a3a46" stroke={INK} strokeWidth={5} />
      {new Array(5).fill(0).map((_, i) => <line key={i} x1={-30} x2={30} y1={-66 + i * 12} y2={-66 + i * 12} stroke="#1a1a22" strokeWidth={4} />)}
      <rect x={-34} y={-6} width={68} height={34} rx={4} fill="#9ac8a0" />
      {playing && new Array(6).fill(0).map((_, i) => <rect key={i} x={-28 + i * 10} y={18 - Math.abs(Math.sin(f * 0.4 + i)) * 20} width={6} height={Math.abs(Math.sin(f * 0.4 + i)) * 20 + 2} fill="#1a3a20" />)}
      <circle cx={0} cy={58} r={14} fill={playing ? '#ff3a4a' : '#7a2a30'} stroke={INK} strokeWidth={3} />
    </g>
  );
};

/** Big wall clock (the countdown). */
export const WallClock: React.FC<{x: number; y: number; s?: number; h: number; m: number; sec?: number}> = ({x, y, s = 1, h, m, sec = 0}) => {
  const ma = (m / 60) * 360 + (sec / 60) * 6;
  const ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  const sa = (sec / 60) * 360;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={210} fill="#6a4a34" stroke={INK} strokeWidth={8} />
      <circle r={180} fill="#efe6cc" stroke={INK} strokeWidth={5} />
      {new Array(12).fill(0).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.sin(a) * 150} y1={-Math.cos(a) * 150} x2={Math.sin(a) * 172} y2={-Math.cos(a) * 172} stroke={INK} strokeWidth={i % 3 ? 5 : 10} />;
      })}
      <path d="M-60 -120 L-10 -40 L-40 20" stroke={INK} strokeWidth={3} fill="none" opacity={0.6} />
      <line x1={0} y1={0} x2={0} y2={-95} stroke={INK} strokeWidth={14} strokeLinecap="round" transform={`rotate(${ha})`} />
      <line x1={0} y1={0} x2={0} y2={-150} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${ma})`} />
      <line x1={0} y1={20} x2={0} y2={-160} stroke="#d83a3a" strokeWidth={4} transform={`rotate(${sa})`} />
      <circle r={12} fill={INK} />
    </g>
  );
};

/** Faceless tall silhouette (never shows a face). */
export const Silhouette: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx={0} cy={-600} rx={260} ry={720} fill="rgba(0,0,0,0.35)" />
      <path d={`M-70 0 L-80 -560 Q-160 -600 -150 -760 Q-130 -900 -60 -960 Q0 -1100 60 -960 Q130 -900 150 -760 Q160 -600 80 -560 L70 0 Z`} fill="#06040c" />
      <ellipse cx={0} cy={-1080} rx={70} ry={86} fill="#06040c" />
      <path d={`M-150 -760 Q-220 -500 -200 -300`} stroke="#06040c" strokeWidth={34} strokeLinecap="round" fill="none" transform={`rotate(${Math.sin(f * 0.02) * 2} -150 -760)`} />
      <path d={`M150 -760 Q220 -500 200 -300`} stroke="#06040c" strokeWidth={34} strokeLinecap="round" fill="none" />
    </g>
  );
};

/** The mysterious photograph (us, in the secret room). */
export const MysteryPhoto: React.FC<{x: number; y: number; s?: number; rot?: number; date?: boolean; figure?: number}> = ({x, y, s = 1, rot = 0, date = true, figure = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-260} y={-210} width={520} height={420} fill="#f6efdc" stroke={INK} strokeWidth={6} />
    <rect x={-230} y={-180} width={460} height={310} fill="url(#sepia)" />
    {/* the room in the picture */}
    <rect x={-230} y={60} width={460} height={70} fill="#8a7454" />
    {[-150, -60, 30, 120].map((px, i) => <rect key={i} x={px} y={-150} width={50} height={60} fill="#c8b08a" stroke="#6a5a40" strokeWidth={3} />)}
    {figure > 0 && (
      <g opacity={figure}>
        <ellipse cx={20} cy={-110} rx={22} ry={26} fill="#1a1420" />
        <path d="M-20 -86 Q20 -96 60 -86 L70 120 L-30 120 Z" fill="#1a1420" />
      </g>
    )}
    {/* Noah (orange hair) + Emma (auburn hair, pink bow) */}
    <g>
      <circle cx={-70} cy={-30} r={34} fill="#f2d8c0" />
      <path d="M-108 -40 L-96 -74 L-84 -58 L-74 -80 L-62 -60 L-48 -78 L-40 -44 Z" fill="#c8602a" />
      <path d="M-110 6 L-30 6 L-24 130 L-116 130 Z" fill="#3a4a8a" />
      <circle cx={70} cy={-30} r={34} fill="#f2d8c0" />
      <path d="M30 -30 Q36 -78 70 -70 Q110 -78 112 -30 L118 70 L100 20 L40 20 L22 70 Z" fill="#8a3a2a" />
      <path d="M88 -78 l22 -14 l2 26 Z M88 -78 l-6 -24 l24 8 Z" fill="#d84a8a" />
      <path d="M32 6 L108 6 L114 130 L26 130 Z" fill="#d86aa0" />
    </g>
    {date && <text x={170} y={182} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={30} fill="#e8602a">10 . 31 . 2046</text>}
  </g>
);
