import React from 'react';
import {random, useCurrentFrame} from 'remotion';

/** AMORIELLE environments — bright, saturated, detailed backgrounds (1920×1080). */
export const W = 1920;
export const H = 1080;
const INK = '#1a1220';
const LW = 6;

export const EnvDefs: React.FC = () => (
  <defs>
    <linearGradient id="daySky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#6ec3ff" />
      <stop offset="100%" stopColor="#d4f0ff" />
    </linearGradient>
    <linearGradient id="nightSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#0d0b2e" />
      <stop offset="55%" stopColor="#2a1f5e" />
      <stop offset="100%" stopColor="#6a3f8a" />
    </linearGradient>
    <linearGradient id="lake" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#3a2f7a" />
      <stop offset="100%" stopColor="#120f33" />
    </linearGradient>
    <linearGradient id="morning" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#ffd9a8" />
      <stop offset="100%" stopColor="#fff4dc" />
    </linearGradient>
    <radialGradient id="warmGlow">
      <stop offset="0%" stopColor="rgba(255,220,150,0.9)" />
      <stop offset="100%" stopColor="rgba(255,200,120,0)" />
    </radialGradient>
    <radialGradient id="pinkGlow">
      <stop offset="0%" stopColor="rgba(255,150,200,0.8)" />
      <stop offset="100%" stopColor="rgba(255,150,200,0)" />
    </radialGradient>
    <radialGradient id="moonGlow">
      <stop offset="0%" stopColor="rgba(255,250,230,0.9)" />
      <stop offset="100%" stopColor="rgba(200,200,255,0)" />
    </radialGradient>
    <linearGradient id="wood" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#b8794a" />
      <stop offset="100%" stopColor="#8a5530" />
    </linearGradient>
    <linearGradient id="marble" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stopColor="#fbf6f0" />
      <stop offset="100%" stopColor="#e8dccc" />
    </linearGradient>
    <filter id="blur6">
      <feGaussianBlur stdDeviation={6} />
    </filter>
    <filter id="blur3">
      <feGaussianBlur stdDeviation={3} />
    </filter>
  </defs>
);

/* ----------------------------------------------------------- building blocks */
export const Plant: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 0 L-50 -80 L50 -80 L40 0 Z" fill="#e8805a" stroke={INK} strokeWidth={LW} />
      <g transform={`rotate(${Math.sin(f * 0.04 + x) * 2} 0 -80)`}>
        {[-60, -30, 0, 30, 60].map((a, i) => (
          <ellipse key={i} cx={0} cy={-150} rx={22} ry={72} fill={i % 2 ? '#5ab85a' : '#3a9a4a'} stroke={INK} strokeWidth={5} transform={`rotate(${a} 0 -80)`} />
        ))}
      </g>
    </g>
  );
};

export const PendantLamp: React.FC<{x: number; y: number; len?: number; color?: string}> = ({x, y, len = 160, color = '#2a2a36'}) => {
  const f = useCurrentFrame();
  const sw = Math.sin(f * 0.04 + x) * 1.5;
  return (
    <g transform={`translate(${x} ${y}) rotate(${sw})`}>
      <line x1={0} y1={0} x2={0} y2={len} stroke={INK} strokeWidth={4} />
      <circle cx={0} cy={len + 60} r={140} fill="url(#warmGlow)" opacity={0.6} />
      <path d={`M-50 ${len + 40} Q0 ${len - 20} 50 ${len + 40} Z`} fill={color} stroke={INK} strokeWidth={LW} />
      <ellipse cx={0} cy={len + 42} rx={22} ry={10} fill="#fff2b0" />
    </g>
  );
};

export const StringLights: React.FC<{x0: number; x1: number; y: number; sag?: number; n?: number}> = ({x0, x1, y, sag = 80, n = 14}) => {
  const f = useCurrentFrame();
  const pts = new Array(n + 1).fill(0).map((_, i) => {
    const t = i / n;
    return [x0 + (x1 - x0) * t, y + Math.sin(t * Math.PI) * sag];
  });
  return (
    <g>
      <path d={`M${pts.map((p) => p.join(' ')).join(' L')}`} stroke="#2a2030" strokeWidth={3} fill="none" />
      {pts.map(([px, py], i) => {
        const tw = 0.6 + 0.4 * Math.sin(f * 0.15 + i * 1.3);
        return (
          <g key={i}>
            <circle cx={px} cy={py + 12} r={26} fill="url(#warmGlow)" opacity={0.5 * tw} />
            <circle cx={px} cy={py + 12} r={7} fill={['#fff2b0', '#ffc2dc', '#c2e8ff'][i % 3]} opacity={0.7 + 0.3 * tw} />
          </g>
        );
      })}
    </g>
  );
};

export const Chair: React.FC<{x: number; y: number; s?: number; c?: string; flip?: boolean}> = ({x, y, s = 1, c = '#c9764a', flip}) => (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <rect x={-50} y={-200} width={16} height={200} fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-50} y={-210} width={100} height={70} rx={10} fill={c} stroke={INK} strokeWidth={5} />
    <rect x={-60} y={-100} width={120} height={18} rx={6} fill={c} stroke={INK} strokeWidth={5} />
    <rect x={40} y={-90} width={12} height={90} fill={c} stroke={INK} strokeWidth={4} />
  </g>
);

export const CafeTable: React.FC<{x: number; y: number; s?: number; top?: string}> = ({x, y, s = 1, top = '#fff8ef'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-10} y={-180} width={20} height={180} fill="#3a3040" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={70} ry={12} fill="#3a3040" />
    <ellipse cx={0} cy={-190} rx={150} ry={26} fill={top} stroke={INK} strokeWidth={LW} />
  </g>
);

/** Crowd of tiny background silhouettes / blurred people for depth. */
export const Bokeh: React.FC<{n?: number; colors?: string[]; y0?: number; y1?: number; seed?: string; speed?: number}> = ({n = 18, colors = ['#fff2b0', '#ffc2dc', '#c2e8ff'], y0 = 0, y1 = H, seed = 'bk', speed = 0.3}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const x = (random(`${seed}x${i}`) * W + f * speed * (random(`${seed}v${i}`) - 0.5) * 2 + W) % W;
        const y = y0 + random(`${seed}y${i}`) * (y1 - y0);
        const r = 10 + random(`${seed}r${i}`) * 30;
        return <circle key={i} cx={x} cy={y} r={r} fill={colors[i % colors.length]} opacity={0.25 + 0.2 * Math.sin(f * 0.05 + i)} />;
      })}
    </g>
  );
};

export const Sparkles: React.FC<{n?: number; area?: [number, number, number, number]; color?: string; seed?: string}> = ({n = 16, area = [0, 0, W, H], color = '#ffffff', seed = 'sp'}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const period = 40 + random(`${seed}p${i}`) * 40;
        const p = ((f + random(`${seed}o${i}`) * period) % period) / period;
        const x = area[0] + random(`${seed}x${i}`) * area[2];
        const y = area[1] + random(`${seed}y${i}`) * area[3] - p * 30;
        const sc = Math.sin(p * Math.PI) * (0.6 + random(`${seed}s${i}`) * 0.8);
        return <path key={i} transform={`translate(${x} ${y}) scale(${sc})`} d="M0 -22 L5 -5 L22 0 L5 5 L0 22 L-5 5 L-22 0 L-5 -5 Z" fill={color} />;
      })}
    </g>
  );
};

export const FloatingHearts: React.FC<{n?: number; area?: [number, number, number, number]; seed?: string; color?: string}> = ({n = 10, area = [0, 0, W, H], seed = 'fh', color = '#ff6fae'}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const period = 80 + random(`${seed}p${i}`) * 60;
        const p = ((f + random(`${seed}o${i}`) * period) % period) / period;
        const x = area[0] + random(`${seed}x${i}`) * area[2] + Math.sin(p * 6 + i) * 20;
        const y = area[1] + area[3] - p * area[3];
        const sc = 0.5 + random(`${seed}s${i}`) * 0.8;
        return (
          <path key={i} transform={`translate(${x} ${y}) scale(${sc})`} opacity={Math.sin(p * Math.PI) * 0.85} d="M0 10 C-30 -14 -14 -40 0 -22 C14 -40 30 -14 0 10 Z" fill={color} stroke={INK} strokeWidth={3} />
        );
      })}
    </g>
  );
};

/* ------------------------------------------------------------ 1. coffee shop */
export const CafeInterior: React.FC<{floorY?: number}> = ({floorY = 900}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={floorY + 400} fill="#ffe9d6" />
      {/* brick accent wall */}
      <rect x={-400} y={-400} width={900} height={floorY + 400} fill="#e89a7a" />
      {new Array(22).fill(0).map((_, r) =>
        new Array(8).fill(0).map((__, c) => (
          <rect key={`${r}-${c}`} x={-400 + c * 120 + (r % 2) * 60} y={-400 + r * 60} width={110} height={50} rx={6} fill="#f2ad8e" opacity={0.6} />
        )),
      )}
      {/* big window with street outside */}
      <g>
        <rect x={980} y={120} width={880} height={560} fill="url(#daySky)" stroke={INK} strokeWidth={10} />
        <rect x={980} y={500} width={880} height={180} fill="#9ad0e8" />
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${((i * 300 - f * 1.2) % 1200 + 1200) % 1200 + 900} 520)`}>
            <rect x={0} y={-260} width={200} height={260} fill={['#ffd1a0', '#c2e8ff', '#ffc2dc', '#d4f0b0'][i]} stroke={INK} strokeWidth={4} opacity={0.8} />
            {[0, 1].map((k) => <rect key={k} x={30 + k * 90} y={-220} width={50} height={60} fill="#7ab8e8" stroke={INK} strokeWidth={3} opacity={0.8} />)}
          </g>
        ))}
        {/* passing car */}
        <g transform={`translate(${((f * 9) % 1400) + 700} 640)`}>
          <rect x={0} y={-60} width={220} height={60} rx={20} fill="#ff6f6f" stroke={INK} strokeWidth={4} />
          <path d="M40 -60 L70 -100 L160 -100 L190 -60 Z" fill="#ff8f8f" stroke={INK} strokeWidth={4} />
          <circle cx={50} cy={0} r={18} fill="#2a2a36" />
          <circle cx={170} cy={0} r={18} fill="#2a2a36" />
        </g>
        <rect x={980} y={120} width={880} height={560} fill="none" stroke={INK} strokeWidth={10} />
        <line x1={1420} y1={120} x2={1420} y2={680} stroke={INK} strokeWidth={10} />
        <rect x={960} y={680} width={920} height={30} fill="#fff8ef" stroke={INK} strokeWidth={6} />
        <path d="M980 120 L1860 120 L1840 170 L1000 170 Z" fill="#3aa3a0" stroke={INK} strokeWidth={6} />
      </g>
      {/* counter + espresso machine + menu board with pictograms (no text) */}
      <g>
        <rect x={40} y={120} width={420} height={260} rx={14} fill="#2a2a36" stroke={INK} strokeWidth={8} />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${110 + i * 130} 200)`}>
            <path d="M-26 -20 L26 -20 L20 30 L-20 30 Z" fill="#fff8ef" />
            <path d="M26 -6 q16 4 0 20" stroke="#fff8ef" strokeWidth={5} fill="none" />
            <rect x={-30} y={60} width={60} height={10} rx={5} fill={['#ff9ac8', '#ffd16a', '#9ad8a0'][i]} />
            <rect x={-20} y={80} width={40} height={8} rx={4} fill="#fff8ef" opacity={0.5} />
          </g>
        ))}
        <rect x={-100} y={560} width={900} height={340} fill="url(#wood)" stroke={INK} strokeWidth={8} />
        <rect x={-110} y={540} width={920} height={34} rx={8} fill="#fff8ef" stroke={INK} strokeWidth={6} />
        <g transform="translate(180 540)">
          <rect x={-90} y={-170} width={180} height={170} rx={12} fill="#c9ced6" stroke={INK} strokeWidth={6} />
          <rect x={-70} y={-150} width={140} height={40} rx={6} fill="#2a2a36" />
          <circle cx={-40} cy={-60} r={14} fill="#2a2a36" />
          <circle cx={40} cy={-60} r={14} fill="#2a2a36" />
          <path d="M-20 -40 q-6 -24 0 -40 M20 -40 q6 -20 0 -40" stroke="rgba(255,255,255,0.7)" strokeWidth={5} fill="none" transform={`translate(0 ${-Math.abs(Math.sin(f * 0.05)) * 10})`} />
        </g>
        {[460, 560, 660].map((cx, i) => (
          <g key={cx} transform={`translate(${cx} 540)`}>
            <path d="M-34 0 L-26 -90 L26 -90 L34 0 Z" fill="rgba(255,255,255,0.4)" stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-30} r={22} fill={['#ffb6d0', '#ffd16a', '#c98a5a'][i]} stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
      <PendantLamp x={300} y={-10} len={120} />
      <PendantLamp x={760} y={-10} len={180} color="#3aa3a0" />
      <PendantLamp x={1500} y={-10} len={90} />
      <Plant x={900} y={floorY} s={0.9} />
      <rect x={-400} y={floorY} width={W + 800} height={H - floorY + 400} fill="#c9905a" />
      {new Array(14).fill(0).map((_, i) => (
        <line key={i} x1={-400 + i * 200} y1={floorY} x2={-700 + i * 260} y2={H + 200} stroke="rgba(0,0,0,0.12)" strokeWidth={5} />
      ))}
      <line x1={-400} x2={W + 400} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/* ------------------------------------------------------------ 2. school hallway */
export const Hallway: React.FC<{scroll?: number; floorY?: number}> = ({scroll = 0, floorY = 880}) => {
  const unit = 900;
  const start = Math.floor(scroll / unit) - 1;
  const blocks = [];
  for (let b = start; b < start + 4; b++) {
    const ox = b * unit - scroll;
    blocks.push(
      <g key={b} transform={`translate(${ox} 0)`}>
        {/* row of lockers */}
        {new Array(5).fill(0).map((_, i) => {
          const col = ['#4a8ae8', '#e85a7a', '#4ab3a0', '#f2a23a', '#9a6ad8'][(i + Math.abs(b)) % 5];
          return (
            <g key={i} transform={`translate(${20 + i * 90} ${floorY - 520})`}>
              <rect x={0} y={0} width={86} height={520} fill={col} stroke={INK} strokeWidth={5} />
              <rect x={14} y={30} width={58} height={8} rx={4} fill="rgba(0,0,0,0.25)" />
              <rect x={14} y={46} width={58} height={8} rx={4} fill="rgba(0,0,0,0.25)" />
              <rect x={14} y={62} width={58} height={8} rx={4} fill="rgba(0,0,0,0.25)" />
              <rect x={62} y={240} width={10} height={40} rx={4} fill="#e8e8f0" stroke={INK} strokeWidth={3} />
              {i === 2 && b % 2 === 0 && <path d="M30 140 c-10 -14 -28 -2 -16 12 l16 14 l16 -14 c12 -14 -6 -26 -16 -12 Z" fill="#ffffff" opacity={0.8} />}
            </g>
          );
        })}
        {/* classroom door + window */}
        <g transform={`translate(500 ${floorY})`}>
          <rect x={0} y={-560} width={200} height={560} fill="#c9905a" stroke={INK} strokeWidth={6} />
          <rect x={40} y={-500} width={120} height={150} fill="#bfe6ff" stroke={INK} strokeWidth={5} />
          <circle cx={170} cy={-280} r={10} fill="#f2d23a" stroke={INK} strokeWidth={3} />
        </g>
        {/* bulletin board with colourful flyers (shapes only) */}
        <g transform={`translate(730 ${floorY - 600})`}>
          <rect x={0} y={0} width={150} height={200} fill="#d9a066" stroke={INK} strokeWidth={5} />
          {[[14, 14, '#ffd1e6'], [80, 20, '#c2e8ff'], [20, 100, '#fff2b0'], [86, 110, '#d4f0b0']].map(([px, py, c], i) => (
            <g key={i}>
              <rect x={px as number} y={py as number} width={52} height={70} fill={c as string} stroke={INK} strokeWidth={3} transform={`rotate(${i % 2 ? 4 : -5} ${(px as number) + 26} ${(py as number) + 35})`} />
              <circle cx={(px as number) + 26} cy={(py as number) + 4} r={5} fill="#e85a5a" />
            </g>
          ))}
        </g>
      </g>,
    );
  }
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={floorY + 400} fill="#f6eedc" />
      <rect x={-400} y={floorY - 600} width={W + 800} height={20} fill="#e2d4b8" />
      {/* ceiling lights */}
      {new Array(6).fill(0).map((_, i) => {
        const lx = ((i * 420 - scroll * 0.9) % 2520 + 2520) % 2520 - 300;
        return <rect key={i} x={lx} y={30} width={220} height={26} rx={8} fill="#fffbe8" stroke={INK} strokeWidth={4} />;
      })}
      {/* school banner: hearts + stars garland */}
      <g>
        {new Array(12).fill(0).map((_, i) => {
          const gx = ((i * 180 - scroll * 0.95) % 2160 + 2160) % 2160 - 120;
          return <path key={i} d={`M${gx} 120 l40 70 l40 -70 Z`} fill={['#ff6fae', '#ffd16a', '#4ab3e8', '#7ad07a'][i % 4]} stroke={INK} strokeWidth={4} />;
        })}
        <path d="M-200 120 L2200 120" stroke={INK} strokeWidth={4} />
      </g>
      {blocks}
      <rect x={-400} y={floorY} width={W + 800} height={H - floorY + 400} fill="#d9cbb0" />
      {new Array(16).fill(0).map((_, i) => {
        const tx = ((i * 160 - scroll * 1.1) % 2560 + 2560) % 2560 - 320;
        return <line key={i} x1={tx} y1={floorY} x2={tx - 220} y2={H + 100} stroke="rgba(0,0,0,0.1)" strokeWidth={4} />;
      })}
      <rect x={-400} y={floorY + 70} width={W + 800} height={4} fill="rgba(0,0,0,0.08)" />
      <line x1={-400} x2={W + 400} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
    </g>
  );
};

/* ------------------------------------------------- 3. café exterior / sidewalk */
export const Sidewalk: React.FC<{scroll?: number; groundY?: number}> = ({scroll = 0, groundY = 880}) => {
  const f = useCurrentFrame();
  const unit = 1400;
  const start = Math.floor(scroll / unit) - 1;
  const fronts = [];
  for (let b = start; b < start + 4; b++) {
    const ox = b * unit - scroll;
    fronts.push(
      <g key={b} transform={`translate(${ox} 0)`}>
        {/* café storefront with striped awning */}
        <rect x={0} y={groundY - 640} width={760} height={640} fill="#ffe9d6" stroke={INK} strokeWidth={6} />
        <rect x={40} y={groundY - 420} width={420} height={360} fill="#bfe6ff" stroke={INK} strokeWidth={6} />
        <rect x={520} y={groundY - 460} width={180} height={460} fill="#3aa3a0" stroke={INK} strokeWidth={6} />
        <circle cx={680} cy={groundY - 220} r={10} fill="#f2d23a" />
        <path d={`M-20 ${groundY - 470} L780 ${groundY - 470} L740 ${groundY - 390} L20 ${groundY - 390} Z`} fill="#ff6fae" stroke={INK} strokeWidth={6} />
        {new Array(8).fill(0).map((_, i) => (
          <path key={i} d={`M${20 + i * 90} ${groundY - 390} L${60 + i * 90} ${groundY - 390} L${70 + i * 95} ${groundY - 470} L${30 + i * 95} ${groundY - 470} Z`} fill="#ffffff" opacity={i % 2 ? 0 : 0.9} />
        ))}
        {/* cup icon sign */}
        <g transform={`translate(380 ${groundY - 560})`}>
          <circle r={56} fill="#fff8ef" stroke={INK} strokeWidth={6} />
          <path d="M-22 -16 L22 -16 L16 24 L-16 24 Z" fill="#c98a5a" />
          <path d="M22 -6 q14 4 0 18" stroke="#c98a5a" strokeWidth={5} fill="none" />
          <path d="M0 -28 c-6 -8 -16 -2 -10 6 l10 8 l10 -8 c6 -8 -4 -14 -10 -6 Z" fill="#ff6fae" />
        </g>
        {/* outdoor table */}
        <CafeTable x={240} y={groundY + 60} s={0.8} />
        <Plant x={-40} y={groundY} s={0.8} />
        {/* neighbour building */}
        <rect x={780} y={groundY - 820} width={600} height={820} fill="#c2d8f2" stroke={INK} strokeWidth={6} />
        {new Array(3).fill(0).map((_, r) =>
          new Array(3).fill(0).map((__, c) => <rect key={`${r}${c}`} x={830 + c * 190} y={groundY - 760 + r * 220} width={120} height={150} fill="#fff8ef" stroke={INK} strokeWidth={5} />),
        )}
        {/* street tree */}
        <g transform={`translate(1300 ${groundY + 40})`}>
          <rect x={-16} y={-300} width={32} height={300} fill="#8a5530" stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${Math.sin(f * 0.04 + b) * 2} 0 -300)`}>
            <circle cx={-60} cy={-360} r={90} fill="#5ab85a" stroke={INK} strokeWidth={6} />
            <circle cx={60} cy={-380} r={100} fill="#4aa84a" stroke={INK} strokeWidth={6} />
            <circle cx={0} cy={-460} r={90} fill="#6ac86a" stroke={INK} strokeWidth={6} />
          </g>
        </g>
      </g>,
    );
  }
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={groundY + 400} fill="url(#daySky)" />
      {[0, 1, 2].map((i) => {
        const cx = ((i * 760 + f * 0.6) % 2400) - 300;
        return (
          <g key={i} transform={`translate(${cx} ${120 + i * 50})`} opacity={0.95}>
            <ellipse cx={0} cy={0} rx={140} ry={48} fill="#ffffff" />
            <ellipse cx={-80} cy={14} rx={90} ry={38} fill="#ffffff" />
            <ellipse cx={90} cy={12} rx={100} ry={40} fill="#ffffff" />
          </g>
        );
      })}
      {fronts}
      <rect x={-400} y={groundY} width={W + 800} height={120} fill="#e8dccc" stroke={INK} strokeWidth={6} />
      {new Array(14).fill(0).map((_, i) => {
        const tx = ((i * 200 - scroll) % 2800 + 2800) % 2800 - 400;
        return <line key={i} x1={tx} y1={groundY} x2={tx - 30} y2={groundY + 120} stroke="rgba(0,0,0,0.12)" strokeWidth={4} />;
      })}
      <rect x={-400} y={groundY + 120} width={W + 800} height={300} fill="#5a5a6a" />
      <rect x={-400} y={groundY + 160} width={W + 800} height={10} fill="#f2f2f2" strokeDasharray="60 40" />
    </g>
  );
};

/* ------------------------------------------------------------ 4. mall / store / bakery */
export const Mall: React.FC<{floorY?: number}> = ({floorY = 900}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={floorY + 400} fill="#f2f6ff" />
      {/* glass ceiling */}
      <path d="M-400 -100 L960 -260 L2320 -100 L2320 120 L-400 120 Z" fill="#c2e8ff" stroke={INK} strokeWidth={6} />
      {new Array(10).fill(0).map((_, i) => (
        <line key={i} x1={-200 + i * 260} y1={120} x2={960} y2={-260} stroke={INK} strokeWidth={4} opacity={0.5} />
      ))}
      {/* upper level shops with railing */}
      {new Array(6).fill(0).map((_, i) => (
        <g key={i} transform={`translate(${-100 + i * 360} 170)`}>
          <rect x={0} y={0} width={320} height={220} fill={['#ffd1e6', '#fff2b0', '#c2e8ff', '#d4f0b0', '#e6d4ff', '#ffd9b8'][i]} stroke={INK} strokeWidth={5} />
          <rect x={30} y={60} width={260} height={160} fill="#ffffff" opacity={0.6} stroke={INK} strokeWidth={4} />
          <rect x={0} y={0} width={320} height={44} fill={['#ff6fae', '#f2c23a', '#4ab3e8', '#5ab85a', '#9a6ad8', '#f28a3a'][i]} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <rect x={-400} y={390} width={W + 800} height={20} fill="#e8e8f0" stroke={INK} strokeWidth={5} />
      {new Array(30).fill(0).map((_, i) => (
        <line key={i} x1={-400 + i * 90} y1={390} x2={-400 + i * 90} y2={330} stroke={INK} strokeWidth={4} />
      ))}
      <line x1={-400} y1={330} x2={W + 400} y2={330} stroke={INK} strokeWidth={6} />
      {/* escalator */}
      <g transform="translate(1300 410)">
        <path d="M0 490 L420 0 L520 0 L100 490 Z" fill="#c9ced6" stroke={INK} strokeWidth={6} />
        {new Array(10).fill(0).map((_, i) => {
          const p = ((i / 10 + f * 0.004) % 1);
          return <line key={i} x1={p * 420 + 10} y1={490 - p * 490} x2={p * 420 + 100} y2={490 - p * 490} stroke={INK} strokeWidth={3} opacity={0.5} />;
        })}
        <path d="M-10 470 L410 -20" stroke="#2a2a36" strokeWidth={14} strokeLinecap="round" />
      </g>
      <Plant x={160} y={floorY} s={1.2} />
      <Plant x={1180} y={floorY} s={1.0} />
      <rect x={-400} y={floorY} width={W + 800} height={H - floorY + 400} fill="url(#marble)" />
      {new Array(10).fill(0).map((_, i) => (
        <line key={i} x1={-400 + i * 300} y1={floorY} x2={-800 + i * 360} y2={H + 200} stroke="rgba(0,0,0,0.08)" strokeWidth={4} />
      ))}
      <line x1={-400} x2={W + 400} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
    </g>
  );
};

export const ClothingStore: React.FC<{floorY?: number; curtain?: number}> = ({floorY = 900, curtain = 1}) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={floorY + 400} fill="#fff0f6" />
    {/* clothing racks */}
    {[[-120, '#ff9ac8', '#9ad0ff', '#fff2b0'], [1340, '#c9a8f2', '#9ad8a0', '#ffb88a']].map(([rx, ...cols], k) => (
      <g key={k} transform={`translate(${rx} ${floorY})`}>
        <rect x={0} y={-480} width={14} height={480} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        <rect x={500} y={-480} width={14} height={480} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        <rect x={0} y={-490} width={514} height={14} fill="#c9ced6" stroke={INK} strokeWidth={4} />
        {new Array(7).fill(0).map((_, i) => (
          <g key={i} transform={`translate(${40 + i * 66} -476)`}>
            <path d="M0 0 L-34 30 L34 30 Z" fill="none" stroke={INK} strokeWidth={3} />
            <path d="M-34 30 L34 30 L28 200 L-28 200 Z" fill={(cols as string[])[i % 3]} stroke={INK} strokeWidth={4} />
          </g>
        ))}
      </g>
    ))}
    {/* fitting room with curtain */}
    <g transform={`translate(700 ${floorY})`}>
      <rect x={0} y={-720} width={520} height={720} fill="#ffd9ea" stroke={INK} strokeWidth={6} />
      <rect x={0} y={-740} width={520} height={30} fill="#c9a24a" stroke={INK} strokeWidth={5} />
      <path d={`M10 -710 L${10 + 500 * curtain} -710 L${10 + 500 * curtain} -20 L10 -20 Z`} fill="#c9446e" stroke={INK} strokeWidth={6} />
      {new Array(Math.max(1, Math.floor(10 * curtain))).fill(0).map((_, i) => (
        <line key={i} x1={20 + i * 50 * curtain} y1={-700} x2={20 + i * 50 * curtain} y2={-24} stroke="rgba(0,0,0,0.2)" strokeWidth={5} />
      ))}
    </g>
    {/* tall mirror */}
    <g transform={`translate(1240 ${floorY})`}>
      <rect x={0} y={-640} width={90} height={640} rx={40} fill="#d4f0ff" stroke={INK} strokeWidth={6} />
      <path d="M20 -560 L60 -620 M20 -500 L70 -580" stroke="#ffffff" strokeWidth={6} />
    </g>
    <rect x={-400} y={floorY} width={W + 800} height={H - floorY + 400} fill="#f2d4c4" />
    <line x1={-400} x2={W + 400} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
  </g>
);

export const BakeryInterior: React.FC<{floorY?: number}> = ({floorY = 900}) => (
  <g>
    <rect x={-400} y={-400} width={W + 800} height={floorY + 400} fill="#fff4e6" />
    {/* wallpaper stripes */}
    {new Array(30).fill(0).map((_, i) => (
      <rect key={i} x={-400 + i * 100} y={-400} width={50} height={floorY + 400} fill="#ffe2ec" />
    ))}
    {/* shop window (Mia will appear outside it) */}
    <g>
      <rect x={1180} y={140} width={640} height={520} fill="#c2e8ff" stroke={INK} strokeWidth={10} />
      <rect x={1180} y={520} width={640} height={140} fill="#e8dccc" />
      <path d="M1200 160 L1300 300 M1240 160 L1380 360" stroke="#ffffff" strokeWidth={10} opacity={0.6} />
      <line x1={1500} y1={140} x2={1500} y2={660} stroke={INK} strokeWidth={8} />
    </g>
    {/* display case of cakes */}
    <g transform={`translate(-40 ${floorY})`}>
      <rect x={0} y={-330} width={900} height={330} fill="#fff8ef" stroke={INK} strokeWidth={8} />
      <rect x={20} y={-310} width={860} height={200} fill="rgba(200,235,255,0.6)" stroke={INK} strokeWidth={5} />
      {new Array(5).fill(0).map((_, i) => (
        <g key={i} transform={`translate(${110 + i * 170} -140)`}>
          <ellipse cx={0} cy={0} rx={60} ry={14} fill="#ffffff" stroke={INK} strokeWidth={4} />
          <rect x={-46} y={-80} width={92} height={80} rx={10} fill={['#7a4a2a', '#ffb6d0', '#fff2b0', '#7a4a2a', '#c2e8b0'][i]} stroke={INK} strokeWidth={5} />
          <rect x={-46} y={-54} width={92} height={12} fill={['#ffb6d0', '#ffffff', '#ff8a8a', '#ffffff', '#ffffff'][i]} />
          <circle cx={0} cy={-90} r={12} fill="#e8304a" stroke={INK} strokeWidth={3} />
        </g>
      ))}
    </g>
    {/* hanging garland of mini pennants */}
    <path d="M-100 60 Q500 140 1100 60" stroke={INK} strokeWidth={4} fill="none" />
    {new Array(10).fill(0).map((_, i) => {
      const t = i / 9;
      const px = -100 + 1200 * t;
      const py = 60 + Math.sin(t * Math.PI) * 80;
      return <path key={i} d={`M${px - 22} ${py} L${px + 22} ${py} L${px} ${py + 46} Z`} fill={['#ff6fae', '#ffd16a', '#7ad0e8'][i % 3]} stroke={INK} strokeWidth={3} />;
    })}
    <PendantLamp x={1000} y={-10} len={120} color="#ff9ac8" />
    <rect x={-400} y={floorY} width={W + 800} height={H - floorY + 400} fill="#e8b48a" />
    {new Array(20).fill(0).map((_, r) =>
      new Array(3).fill(0).map((__, c) => <rect key={`${r}${c}`} x={-400 + r * 140 + (c % 2) * 70} y={floorY + c * 70} width={70} height={70} fill="#f2c8a0" opacity={(r + c) % 2 ? 0.6 : 0} />),
    )}
    <line x1={-400} x2={W + 400} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
  </g>
);

/* ------------------------------------------------------------ 5–7. wedding hotel */
export const Chandelier: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={-200} x2={0} y2={0} stroke="#c9a24a" strokeWidth={6} />
      <circle cx={0} cy={60} r={260} fill="url(#warmGlow)" opacity={0.5 + 0.08 * Math.sin(f * 0.1)} />
      <path d="M-160 40 Q0 120 160 40" stroke="#c9a24a" strokeWidth={10} fill="none" />
      <path d="M-100 0 Q0 70 100 0" stroke="#c9a24a" strokeWidth={8} fill="none" />
      {[-160, -110, -55, 0, 55, 110, 160].map((cx, i) => (
        <g key={i}>
          <line x1={cx} y1={40 + Math.abs(cx) * -0.1} x2={cx} y2={80} stroke="#e8d4a0" strokeWidth={3} />
          <path d={`M${cx} 80 l-8 18 l8 18 l8 -18 Z`} fill="#e8f6ff" stroke="#c9a24a" strokeWidth={2} />
          <ellipse cx={cx} cy={30} rx={8} ry={14} fill="#fff2b0" />
        </g>
      ))}
    </g>
  );
};

export const FlowerArch: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-220 0 L-220 -420 Q0 -620 220 -420 L220 0" stroke="#e8dccc" strokeWidth={22} fill="none" />
    {new Array(26).fill(0).map((_, i) => {
      const t = i / 25;
      const a = Math.PI * t;
      const px = -Math.cos(a) * 220;
      const py = t < 0.15 || t > 0.85 ? -420 + (Math.abs(t - 0.5) - 0.35) * 2600 : -420 - Math.sin(a) * 200;
      return <circle key={i} cx={px} cy={Math.min(0, py)} r={26 - (i % 3) * 4} fill={['#ff9ac8', '#ffffff', '#ffd1e6', '#ff6fae'][i % 4]} stroke={INK} strokeWidth={3} />;
    })}
  </g>
);

export const BanquetTable: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-220 -140 L220 -140 L250 0 L-250 0 Z" fill="#ffffff" stroke={INK} strokeWidth={5} />
    <path d="M-220 -140 Q-110 -90 0 -140 Q110 -90 220 -140" stroke="#ffd1e6" strokeWidth={10} fill="none" />
    <rect x={-230} y={-160} width={460} height={24} rx={6} fill="#fff8f0" stroke={INK} strokeWidth={5} />
    {/* centerpiece + candles + food */}
    <g transform="translate(0 -170)">
      <ellipse cx={0} cy={0} rx={50} ry={14} fill="#c9a24a" />
      {[[-20, -20, '#ff9ac8'], [16, -24, '#ffffff'], [0, -44, '#ff6fae'], [-30, -40, '#ffd1e6'], [32, -42, '#ffb6d0']].map(([cx, cy, c], i) => (
        <circle key={i} cx={cx as number} cy={cy as number} r={16} fill={c as string} stroke={INK} strokeWidth={3} />
      ))}
    </g>
    {[-150, 150].map((cx) => (
      <g key={cx} transform={`translate(${cx} -164)`}>
        <rect x={-6} y={-50} width={12} height={50} fill="#fff8ef" stroke={INK} strokeWidth={3} />
        <ellipse cx={0} cy={-58} rx={5} ry={10} fill="#ffcf5a" />
        <circle cx={0} cy={-58} r={30} fill="url(#warmGlow)" opacity={0.7} />
      </g>
    ))}
    {[-90, 90].map((cx) => (
      <g key={cx} transform={`translate(${cx} -166)`}>
        <ellipse cx={0} cy={0} rx={40} ry={10} fill="#ffffff" stroke={INK} strokeWidth={3} />
        <circle cx={-10} cy={-8} r={10} fill="#ffb6d0" />
        <circle cx={10} cy={-8} r={10} fill="#c98a5a" />
      </g>
    ))}
  </g>
);

export const Musician: React.FC<{x: number; y: number; s?: number; kind: 'violin' | 'piano' | 'cello'; f: number}> = ({x, y, s = 1, kind, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {kind === 'piano' ? (
      <g>
        <path d="M-160 -200 L160 -200 L200 -120 L-160 -120 Z" fill="#14141c" stroke={INK} strokeWidth={5} />
        <rect x={-160} y={-120} width={360} height={30} fill="#14141c" />
        <rect x={-150} y={-112} width={300} height={16} fill="#ffffff" />
        <rect x={-150} y={-90} width={16} height={90} fill="#14141c" />
        <rect x={170} y={-90} width={16} height={90} fill="#14141c" />
        <path d="M-160 -200 Q0 -420 180 -200" fill="#22222c" stroke={INK} strokeWidth={5} />
      </g>
    ) : (
      <g transform={`rotate(${Math.sin(f * 0.2) * 3})`}>
        <ellipse cx={0} cy={kind === 'cello' ? -110 : -230} rx={kind === 'cello' ? 70 : 34} ry={kind === 'cello' ? 110 : 22} fill="#a8582a" stroke={INK} strokeWidth={5} transform={kind === 'violin' ? 'rotate(-30 0 -230)' : undefined} />
        <line x1={kind === 'cello' ? -80 : -60} y1={kind === 'cello' ? -110 + Math.sin(f * 0.3) * 30 : -250 + Math.sin(f * 0.3) * 20} x2={kind === 'cello' ? 80 : 40} y2={kind === 'cello' ? -130 + Math.sin(f * 0.3) * 30 : -200 + Math.sin(f * 0.3) * 20} stroke="#e8dccc" strokeWidth={4} />
      </g>
    )}
  </g>
);

/** Grand reception hall: staircase, chandeliers, lake view windows, flower arch. */
export const WeddingHall: React.FC<{floorY?: number; doorsOpen?: number}> = ({floorY = 880, doorsOpen = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-500} y={-400} width={W + 1000} height={floorY + 400} fill="#3a2a4a" />
      {/* tall arched windows onto the night lake */}
      {[0, 1, 2, 3, 4].map((i) => {
        const wx = -300 + i * 520;
        return (
          <g key={i}>
            <path d={`M${wx} ${floorY - 80} L${wx} 200 Q${wx + 170} 20 ${wx + 340} 200 L${wx + 340} ${floorY - 80} Z`} fill="url(#nightSky)" stroke="#e8d4a0" strokeWidth={10} />
            <rect x={wx} y={floorY - 320} width={340} height={240} fill="url(#lake)" />
            <circle cx={wx + 240} cy={260} r={i === 3 ? 40 : 0} fill="#fff8e0" />
            {new Array(8).fill(0).map((_, k) => (
              <circle key={k} cx={wx + 20 + random(`ws${i}${k}`) * 300} cy={150 + random(`wy${i}${k}`) * 300} r={2 + random(`wr${i}${k}`) * 2} fill="#ffffff" opacity={0.5 + 0.5 * Math.sin(f * 0.1 + k)} />
            ))}
            {/* city lights across the lake */}
            {new Array(10).fill(0).map((_, k) => (
              <rect key={`c${k}`} x={wx + 10 + k * 32} y={floorY - 330 - random(`cl${i}${k}`) * 40} width={20} height={20 + random(`ch${i}${k}`) * 40} fill="#2a1f4e" />
            ))}
            {new Array(10).fill(0).map((_, k) => (
              <line key={`r${k}`} x1={wx + 20 + k * 32} y1={floorY - 300 + (k % 3) * 40} x2={wx + 34 + k * 32} y2={floorY - 300 + (k % 3) * 40} stroke="#ffd16a" strokeWidth={3} opacity={0.6 + 0.4 * Math.sin(f * 0.1 + k)} />
            ))}
            <line x1={wx + 170} y1={110} x2={wx + 170} y2={floorY - 80} stroke="#e8d4a0" strokeWidth={6} />
          </g>
        );
      })}
      {/* drapes */}
      {[-320, 210, 730, 1250, 1770].map((dx) => (
        <path key={dx} d={`M${dx} 60 Q${dx + 40} 400 ${dx + 10} ${floorY} L${dx + 60} ${floorY} Q${dx + 80} 400 ${dx + 70} 60 Z`} fill="#c9446e" stroke={INK} strokeWidth={5} />
      ))}
      <rect x={-500} y={-400} width={W + 1000} height={460} fill="#4a2f5a" />
      <rect x={-500} y={40} width={W + 1000} height={30} fill="#c9a24a" />
      <Chandelier x={480} y={60} s={0.9} />
      <Chandelier x={1440} y={60} s={0.9} />
      <StringLights x0={-200} x1={980} y={120} sag={90} />
      <StringLights x0={940} x1={2140} y={120} sag={90} />
      <rect x={-500} y={floorY} width={W + 1000} height={H - floorY + 400} fill="#f2e2cc" />
      {new Array(16).fill(0).map((_, i) => (
        <line key={i} x1={-500 + i * 200} y1={floorY} x2={-900 + i * 260} y2={H + 200} stroke="rgba(0,0,0,0.08)" strokeWidth={4} />
      ))}
      {/* reflections of the lights on the polished floor */}
      <ellipse cx={480} cy={floorY + 90} rx={300} ry={40} fill="rgba(255,220,150,0.25)" />
      <ellipse cx={1440} cy={floorY + 90} rx={300} ry={40} fill="rgba(255,220,150,0.25)" />
      <line x1={-500} x2={W + 500} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
      {doorsOpen > 0 && (
        <g>
          <rect x={760} y={floorY - 560} width={400} height={560} fill="#fff2d0" opacity={doorsOpen} />
          <circle cx={960} cy={floorY - 280} r={500} fill="url(#warmGlow)" opacity={doorsOpen * 0.6} />
        </g>
      )}
    </g>
  );
};

/** The grand staircase Emma walks down. */
export const Staircase: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {new Array(10).fill(0).map((_, i) => (
      <g key={i}>
        <rect x={-300 + i * 10} y={-i * 60} width={600 - i * 20} height={60} fill={i % 2 ? '#f6ecdc' : '#efe2cc'} stroke={INK} strokeWidth={4} />
        <rect x={-260 + i * 10} y={-i * 60} width={520 - i * 20} height={60} fill="#c9446e" opacity={0.85} />
      </g>
    ))}
    <path d="M-300 0 L-210 -600 M300 0 L210 -600" stroke="#e8d4a0" strokeWidth={16} />
    {new Array(10).fill(0).map((_, i) => (
      <g key={i}>
        <line x1={-300 + i * 9} y1={-i * 60} x2={-300 + i * 9} y2={-i * 60 - 90} stroke="#e8d4a0" strokeWidth={6} />
        <line x1={300 - i * 9} y1={-i * 60} x2={300 - i * 9} y2={-i * 60 - 90} stroke="#e8d4a0" strokeWidth={6} />
      </g>
    ))}
    <path d="M-300 -90 L-210 -690 M300 -90 L210 -690" stroke="#c9a24a" strokeWidth={14} strokeLinecap="round" />
  </g>
);

export const DrinksTable: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-420 -200 L420 -200 L440 0 L-440 0 Z" fill="#ffffff" stroke={INK} strokeWidth={6} />
    <path d="M-420 -200 Q-280 -140 -140 -200 Q0 -140 140 -200 Q280 -140 420 -200" stroke="#ffd1e6" strokeWidth={12} fill="none" />
    <rect x={-440} y={-222} width={880} height={26} rx={6} fill="#fff8f0" stroke={INK} strokeWidth={5} />
    {/* champagne tower */}
    <g transform="translate(0 -222)">
      {[4, 3, 2, 1].map((n, row) =>
        new Array(n).fill(0).map((_, i) => (
          <g key={`${row}${i}`} transform={`translate(${(i - (n - 1) / 2) * 56} ${-row * 62})`}>
            <path d="M-20 -60 L20 -60 L14 -20 Q0 -10 -14 -20 Z" fill="rgba(255,236,160,0.85)" stroke={INK} strokeWidth={3} />
            <line x1={0} y1={-14} x2={0} y2={0} stroke={INK} strokeWidth={3} />
          </g>
        )),
      )}
    </g>
    {[-320, -240, 240, 320].map((gx, i) => (
      <g key={gx} transform={`translate(${gx} -222)`}>
        <path d="M-18 -60 L18 -60 L12 -24 Q0 -14 -12 -24 Z" fill={i % 2 ? 'rgba(255,160,190,0.85)' : 'rgba(255,236,160,0.85)'} stroke={INK} strokeWidth={3} />
        <line x1={0} y1={-18} x2={0} y2={0} stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <g transform="translate(-160 -222)">
      <rect x={-20} y={-120} width={40} height={120} rx={10} fill="#2a6a4a" stroke={INK} strokeWidth={4} />
      <rect x={-8} y={-150} width={16} height={34} fill="#2a6a4a" stroke={INK} strokeWidth={3} />
      <rect x={-20} y={-80} width={40} height={36} fill="#f2d4a0" />
    </g>
  </g>
);

/* ------------------------------------------------------------ 8–9. balcony */
export const Balcony: React.FC<{doorOpen?: number; railY?: number}> = ({doorOpen = 0, railY = 760}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-500} y={-400} width={W + 1000} height={H + 800} fill="url(#nightSky)" />
      {/* stars + moon */}
      {new Array(60).fill(0).map((_, i) => (
        <circle key={i} cx={random(`st${i}`) * (W + 400) - 200} cy={random(`sy${i}`) * 500 - 100} r={1.5 + random(`sr${i}`) * 2.5} fill="#ffffff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
      <circle cx={1500} cy={200} r={180} fill="url(#moonGlow)" />
      <circle cx={1500} cy={200} r={70} fill="#fff8e0" />
      <circle cx={1530} cy={185} r={14} fill="#f2e8c8" />
      {/* far shore city lights */}
      <g>
        {new Array(40).fill(0).map((_, i) => {
          const bx = -200 + i * 60;
          const bh = 40 + random(`bh${i}`) * 140;
          return <rect key={i} x={bx} y={560 - bh} width={50} height={bh} fill="#231a4a" />;
        })}
        {new Array(70).fill(0).map((_, i) => (
          <rect key={`l${i}`} x={-180 + random(`lx${i}`) * 2400} y={440 + random(`ly${i}`) * 110} width={8} height={10} fill="#ffd16a" opacity={0.5 + 0.5 * Math.sin(f * 0.08 + i)} />
        ))}
      </g>
      {/* lake with shimmering reflections */}
      <rect x={-500} y={560} width={W + 1000} height={700} fill="url(#lake)" />
      {new Array(30).fill(0).map((_, i) => {
        const ry = 580 + (i % 10) * 34;
        const rx = ((random(`rx${i}`) * 2200 + f * (0.5 + (i % 3) * 0.3)) % 2400) - 300;
        return <line key={i} x1={rx} y1={ry} x2={rx + 40 + random(`rl${i}`) * 80} y2={ry} stroke={i % 4 === 0 ? '#fff8e0' : '#ffd16a'} strokeWidth={3} opacity={0.35 + 0.3 * Math.sin(f * 0.1 + i)} />;
      })}
      <path d={`M1460 580 L1540 580 L1600 ${900} L1400 ${900} Z`} fill="rgba(255,248,224,0.18)" />
      {/* hotel wall with French door on the left */}
      <rect x={-500} y={-400} width={640} height={H + 800} fill="#e8d8c4" stroke={INK} strokeWidth={6} />
      <g transform={`translate(-20 ${railY + 160})`}>
        <rect x={-200} y={-720} width={300} height={720} fill="#fff2d0" />
        <circle cx={-50} cy={-360} r={360} fill="url(#warmGlow)" opacity={0.5} />
        <g transform={`translate(-200 0) scale(${1 - doorOpen * 0.75} 1)`}>
          <rect x={0} y={-720} width={300} height={720} fill="#7a4a3a" stroke={INK} strokeWidth={6} />
          {[0, 1, 2].map((r) => (
            <rect key={r} x={30} y={-690 + r * 220} width={240} height={190} fill="rgba(255,240,200,0.75)" stroke={INK} strokeWidth={5} />
          ))}
          <circle cx={270} cy={-330} r={10} fill="#c9a24a" />
        </g>
      </g>
      {/* potted flowers + wall lantern */}
      <Plant x={260} y={railY + 160} s={0.8} />
      <g transform="translate(140 300)">
        <rect x={-20} y={-60} width={40} height={70} rx={8} fill="#2a2a36" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-20} r={110} fill="url(#warmGlow)" opacity={0.7} />
        <ellipse cx={0} cy={-24} rx={10} ry={16} fill="#fff2b0" />
      </g>
      {/* stone floor + balustrade */}
      <rect x={-500} y={railY + 160} width={W + 1000} height={400} fill="#cbb8a6" />
      <g>
        <rect x={140} y={railY - 20} width={W + 600} height={30} rx={8} fill="#efe4d6" stroke={INK} strokeWidth={6} />
        {new Array(26).fill(0).map((_, i) => (
          <path key={i} d={`M${170 + i * 72} ${railY + 10} q-16 40 0 74 q16 34 0 70 l24 0 q-16 -36 0 -70 q16 -34 0 -74 Z`} fill="#efe4d6" stroke={INK} strokeWidth={4} />
        ))}
        <rect x={140} y={railY + 150} width={W + 600} height={20} fill="#d9cbb8" stroke={INK} strokeWidth={5} />
      </g>
    </g>
  );
};

/* ------------------------------------------------------------ 10. lakeside street */
export const LakeStreet: React.FC<{scroll?: number; groundY?: number; fireworks?: number}> = ({scroll = 0, groundY = 880, fireworks = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-500} y={-400} width={W + 1000} height={H + 800} fill="url(#nightSky)" />
      {new Array(70).fill(0).map((_, i) => (
        <circle key={i} cx={((random(`ls${i}`) * 2400 - scroll * 0.05) % 2400 + 2400) % 2400 - 240} cy={random(`ly${i}`) * 420 - 80} r={1.5 + random(`lr${i}`) * 2.5} fill="#ffffff" opacity={0.4 + 0.6 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
      <circle cx={380 - scroll * 0.03} cy={180} r={160} fill="url(#moonGlow)" />
      <circle cx={380 - scroll * 0.03} cy={180} r={60} fill="#fff8e0" />
      {/* fireworks over the lake */}
      {fireworks > 0 &&
        [0, 1, 2].map((k) => {
          const p = Math.max(0, Math.min(1, fireworks * 3 - k * 0.9));
          if (p <= 0 || p >= 1) return null;
          const cx = 900 + k * 360;
          const cy = 220 + (k % 2) * 80;
          return (
            <g key={k} opacity={1 - p}>
              {new Array(16).fill(0).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return <line key={i} x1={cx + Math.cos(a) * p * 40} y1={cy + Math.sin(a) * p * 40} x2={cx + Math.cos(a) * p * 160} y2={cy + Math.sin(a) * p * 160 + p * p * 30} stroke={['#ff6fae', '#ffd16a', '#7ad0ff'][k]} strokeWidth={6} strokeLinecap="round" />;
              })}
            </g>
          );
        })}
      {/* far shore */}
      {new Array(40).fill(0).map((_, i) => {
        const bx = ((-200 + i * 70 - scroll * 0.2) % 2800 + 2800) % 2800 - 400;
        const bh = 30 + random(`fb${i}`) * 110;
        return <rect key={i} x={bx} y={560 - bh} width={60} height={bh} fill="#231a4a" />;
      })}
      <rect x={-500} y={560} width={W + 1000} height={300} fill="url(#lake)" />
      {new Array(26).fill(0).map((_, i) => {
        const ry = 580 + (i % 8) * 34;
        const rx = ((random(`lrx${i}`) * 2400 + f * 0.6 - scroll * 0.3) % 2400 + 2400) % 2400 - 300;
        return <line key={i} x1={rx} y1={ry} x2={rx + 60} y2={ry} stroke="#ffd16a" strokeWidth={3} opacity={0.3 + 0.3 * Math.sin(f * 0.1 + i)} />;
      })}
      {/* promenade railing */}
      <rect x={-500} y={groundY - 100} width={W + 1000} height={14} fill="#2a2a36" />
      {new Array(40).fill(0).map((_, i) => {
        const px = ((i * 80 - scroll) % 3200 + 3200) % 3200 - 400;
        return <rect key={i} x={px} y={groundY - 100} width={8} height={100} fill="#2a2a36" />;
      })}
      {/* warm streetlights */}
      {new Array(6).fill(0).map((_, i) => {
        const lx = ((i * 520 - scroll) % 3120 + 3120) % 3120 - 400;
        return (
          <g key={`sl${i}`} transform={`translate(${lx} ${groundY})`}>
            <ellipse cx={0} cy={20} rx={220} ry={40} fill="rgba(255,210,130,0.3)" />
            <circle cx={0} cy={-520} r={200} fill="url(#warmGlow)" opacity={0.8} />
            <rect x={-8} y={-520} width={16} height={520} fill="#2a2a36" />
            <path d="M-34 -540 L34 -540 L24 -500 L-24 -500 Z" fill="#2a2a36" />
            <ellipse cx={0} cy={-506} rx={20} ry={10} fill="#fff2b0" />
          </g>
        );
      })}
      <rect x={-500} y={groundY} width={W + 1000} height={H - groundY + 400} fill="#5a4a6a" />
      {new Array(18).fill(0).map((_, i) => {
        const tx = ((i * 180 - scroll * 1.1) % 3240 + 3240) % 3240 - 400;
        return <line key={i} x1={tx} y1={groundY} x2={tx - 200} y2={H + 100} stroke="rgba(255,255,255,0.06)" strokeWidth={4} />;
      })}
    </g>
  );
};

/* ------------------------------------------------------------ 11. bedrooms */
export const Bedroom: React.FC<{who: 'noah' | 'emma'; floorY?: number}> = ({who, floorY = 900}) => {
  const f = useCurrentFrame();
  const noah = who === 'noah';
  const wall = noah ? '#cfe4ff' : '#ffe0ee';
  const accent = noah ? '#2a55d6' : '#ff6fae';
  return (
    <g>
      <rect x={-400} y={-400} width={W + 800} height={floorY + 400} fill={wall} />
      {/* window with morning sun */}
      <g transform="translate(1180 120)">
        <rect x={0} y={0} width={520} height={460} fill="url(#morning)" stroke={INK} strokeWidth={10} />
        <circle cx={360} cy={140} r={70} fill="#fff2b0" />
        <circle cx={360} cy={140} r={130} fill="url(#warmGlow)" opacity={0.6} />
        <line x1={260} y1={0} x2={260} y2={460} stroke={INK} strokeWidth={8} />
        <path d="M-40 -20 Q40 240 -10 480 L-50 480 Z" fill={accent} stroke={INK} strokeWidth={6} opacity={0.9} />
        <path d="M560 -20 Q480 240 530 480 L570 480 Z" fill={accent} stroke={INK} strokeWidth={6} opacity={0.9} />
      </g>
      {/* sunbeam */}
      <path d="M1180 140 L1700 140 L1400 1080 L600 1080 Z" fill="rgba(255,240,190,0.18)" />
      {/* wall art (shapes) */}
      {noah ? (
        <g>
          <rect x={160} y={140} width={220} height={300} fill="#2a2a36" stroke={INK} strokeWidth={6} />
          <circle cx={270} cy={260} r={70} fill="#ef5a2a" />
          <path d="M200 400 L340 400" stroke="#ffd16a" strokeWidth={10} />
          <rect x={440} y={180} width={180} height={180} fill="#ffd16a" stroke={INK} strokeWidth={6} />
          <path d="M470 330 L530 230 L590 330 Z" fill="#2a55d6" />
        </g>
      ) : (
        <g>
          <path d="M260 300 c-60 -80 -160 -10 -90 70 l90 80 l90 -80 c70 -80 -30 -150 -90 -70 Z" fill="#ff9ac8" stroke={INK} strokeWidth={6} />
          <StringLights x0={100} x1={1100} y={60} sag={60} n={12} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={480 + i * 130} y={200 + (i % 2) * 30} width={100} height={130} fill="#ffffff" stroke={INK} strokeWidth={5} transform={`rotate(${i % 2 ? 5 : -5} ${530 + i * 130} 265)`} />
          ))}
        </g>
      )}
      {/* bed */}
      <g transform={`translate(${noah ? 150 : 200} ${floorY})`}>
        <rect x={0} y={-460} width={60} height={460} fill="#8a5530" stroke={INK} strokeWidth={6} />
        <rect x={0} y={-260} width={900} height={170} rx={20} fill="#ffffff" stroke={INK} strokeWidth={6} />
        <path d="M200 -280 Q550 -330 900 -270 L900 -100 L200 -100 Z" fill={noah ? '#5a8ae8' : '#ffb6d0'} stroke={INK} strokeWidth={6} />
        <path d="M260 -250 Q550 -290 880 -240" stroke="rgba(255,255,255,0.5)" strokeWidth={8} fill="none" />
        <ellipse cx={130} cy={-290} rx={90} ry={44} fill="#ffffff" stroke={INK} strokeWidth={6} />
        <rect x={20} y={-90} width={880} height={90} fill="#8a5530" stroke={INK} strokeWidth={6} />
      </g>
      {/* nightstand + lamp */}
      <g transform={`translate(${noah ? 1120 : 1150} ${floorY})`}>
        <rect x={0} y={-220} width={160} height={220} fill="#c9905a" stroke={INK} strokeWidth={6} />
        <rect x={60} y={-300} width={20} height={80} fill="#2a2a36" />
        <path d="M30 -300 L110 -300 L90 -360 L50 -360 Z" fill={accent} stroke={INK} strokeWidth={5} />
        {!noah && <circle cx={120} cy={-240} r={18} fill="#ff6fae" opacity={0.6 + 0.4 * Math.sin(f * 0.1)} />}
      </g>
      <rect x={-400} y={floorY} width={W + 800} height={H - floorY + 400} fill={noah ? '#c9a07a' : '#e8c4b0'} />
      <ellipse cx={900} cy={floorY + 100} rx={360} ry={60} fill={noah ? '#5a8ae8' : '#ff9ac8'} opacity={0.5} />
      <line x1={-400} x2={W + 400} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
    </g>
  );
};
