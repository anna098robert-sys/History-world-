import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {W, H} from './FX';

/** Locations for "What If You and Your Crush Were the Last Two People on Earth?" */
const INK = '#1a1220';
const LW = 6;

export const LastDefs: React.FC = () => (
  <defs>
    <linearGradient id="dawnSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#7a9ad8" />
      <stop offset="60%" stopColor="#f2c8b8" />
      <stop offset="100%" stopColor="#ffe2b0" />
    </linearGradient>
    <linearGradient id="greySky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#8a96b0" />
      <stop offset="100%" stopColor="#d8d4cc" />
    </linearGradient>
    <linearGradient id="sunsetSky" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#3a3a8a" />
      <stop offset="40%" stopColor="#c8509a" />
      <stop offset="72%" stopColor="#ff8a5a" />
      <stop offset="100%" stopColor="#ffd88a" />
    </linearGradient>
    <linearGradient id="milky" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stopColor="rgba(200,180,255,0)" />
      <stop offset="50%" stopColor="rgba(230,210,255,0.35)" />
      <stop offset="100%" stopColor="rgba(200,180,255,0)" />
    </linearGradient>
    <linearGradient id="glassA" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stopColor="#bcd4f0" />
      <stop offset="100%" stopColor="#7a96c8" />
    </linearGradient>
    <radialGradient id="starGlowPink">
      <stop offset="0%" stopColor="rgba(255,160,210,0.95)" />
      <stop offset="100%" stopColor="rgba(255,120,190,0)" />
    </radialGradient>
    <radialGradient id="starGlowBlue">
      <stop offset="0%" stopColor="rgba(150,200,255,0.95)" />
      <stop offset="100%" stopColor="rgba(100,160,255,0)" />
    </radialGradient>
  </defs>
);

/** Falling sakura petals (the channel's signature). */
export const Petals: React.FC<{n?: number; seed?: string; o?: number}> = ({n = 26, seed = 'pt', o = 1}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => {
        const sp = 0.6 + random(`${seed}s${i}`);
        const x = ((random(`${seed}x${i}`) * (W + 400) + f * 1.2 * sp) % (W + 400)) - 200;
        const y = ((random(`${seed}y${i}`) * (H + 200) + f * 1.6 * sp) % (H + 200)) - 100;
        const r = f * 3 * sp + i * 40;
        return <ellipse key={i} cx={x + Math.sin(f * 0.04 + i) * 30} cy={y} rx={9} ry={5} fill={i % 3 ? '#ffb6d6' : '#ffd6e8'} transform={`rotate(${r} ${x} ${y})`} opacity={0.85} />;
      })}
    </g>
  );
};

export const Rain: React.FC<{n?: number; o?: number}> = ({n = 120, o = 1}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o}>
      {new Array(n).fill(0).map((_, i) => {
        const x = random(`rx${i}`) * (W + 400) - 200;
        const y = ((random(`ry${i}`) * (H + 200) + f * 34) % (H + 200)) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="rgba(210,225,255,0.55)" strokeWidth={2.5} />;
      })}
    </g>
  );
};

/** Glowing folded paper wishing star. */
export const PaperStar: React.FC<{x: number; y: number; s?: number; color: 'pink' | 'blue'; glow?: number; rot?: number}> = ({x, y, s = 1, color, glow = 0, rot = 0}) => {
  const f = useCurrentFrame();
  const c = color === 'pink' ? '#ff8ac0' : '#7ab0ff';
  const c2 = color === 'pink' ? '#e85a9a' : '#4a80e0';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {glow > 0 && <circle r={90 + Math.sin(f * 0.2) * 8} fill={`url(#${color === 'pink' ? 'starGlowPink' : 'starGlowBlue'})`} opacity={glow} />}
      <path d="M0 -40 L11 -13 L40 -12 L17 6 L25 34 L0 18 L-25 34 L-17 6 L-40 -12 L-11 -13 Z" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M0 -40 L0 18 M-40 -12 L17 6 M40 -12 L-17 6" stroke={c2} strokeWidth={2} />
    </g>
  );
};

/** Shooting star streak. p 0..1 */
export const ShootingStar: React.FC<{x0: number; y0: number; p: number}> = ({x0, y0, p}) => {
  if (p <= 0 || p >= 1) return null;
  const x = x0 + p * 900;
  const y = y0 + p * 300;
  return (
    <g opacity={Math.sin(p * Math.PI)}>
      <line x1={x} y1={y} x2={x - 260} y2={y - 86} stroke="rgba(255,250,220,0.8)" strokeWidth={5} strokeLinecap="round" />
      <circle cx={x} cy={y} r={7} fill="#ffffff" />
      <circle cx={x} cy={y} r={26} fill="url(#starGlowBlue)" />
    </g>
  );
};

/* ------------------------------------------------ empty city street (front perspective) */
export const EmptyStreet: React.FC<{sky?: string; blink?: boolean; vpY?: number}> = ({sky = 'url(#dawnSky)', blink = true, vpY = 560}) => {
  const f = useCurrentFrame();
  const vx = W / 2;
  const tower = (side: -1 | 1, i: number) => {
    const z = i / 6;
    const xNear = vx + side * (980 - z * 820);
    const xFar = vx + side * (980 - (z + 1 / 6) * 820);
    const top = vpY - 620 * (1 - z) - 120 - random(`tw${side}${i}`) * 200 * (1 - z);
    const bot = vpY + 520 * (1 - z);
    const topF = vpY - 620 * (1 - z - 1 / 6) - 120;
    const botF = vpY + 520 * (1 - z - 1 / 6);
    const col = ['#c8b8d8', '#b8c8e0', '#d8c0c0', '#c0d0c8', '#d0c8b0', '#b8b8d0'][(i + (side > 0 ? 2 : 0)) % 6];
    return (
      <g key={`${side}${i}`}>
        <path d={`M${xNear} ${top} L${xFar} ${topF} L${xFar} ${botF} L${xNear} ${bot} Z`} fill={col} stroke={INK} strokeWidth={4} />
        {new Array(5).fill(0).map((_, r) => (
          <line key={r} x1={xNear} y1={top + (bot - top) * (0.15 + r * 0.16)} x2={xFar} y2={topF + (botF - topF) * (0.15 + r * 0.16)} stroke="rgba(60,60,100,0.35)" strokeWidth={3} />
        ))}
      </g>
    );
  };
  return (
    <g>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill={sky} />
      <circle cx={vx} cy={vpY - 40} r={160} fill="rgba(255,240,200,0.6)" />
      {[5, 4, 3, 2, 1, 0].map((i) => tower(-1, i))}
      {[5, 4, 3, 2, 1, 0].map((i) => tower(1, i))}
      {/* road */}
      <path d={`M${vx - 60} ${vpY} L${vx + 60} ${vpY} L${W + 500} ${H + 300} L-500 ${H + 300} Z`} fill="#5a5a6a" />
      {new Array(8).fill(0).map((_, i) => {
        const z = i / 8;
        const y = vpY + (H + 200 - vpY) * Math.pow(z, 1.6);
        const w = 4 + z * 30;
        return <rect key={i} x={vx - w / 2} y={y} width={w} height={8 + z * 50} fill="#f2e8c8" opacity={0.8} />;
      })}
      {/* abandoned cars */}
      {[[-1, 0.55, '#e85a5a'], [1, 0.75, '#5a8ae8'], [-1, 0.3, '#f2c23a']].map(([side, z, c], i) => {
        const zz = z as number;
        const y = vpY + (H + 200 - vpY) * Math.pow(zz, 1.6);
        const x = vx + (side as number) * (80 + zz * 520);
        const sc = 0.2 + zz * 0.9;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <rect x={-160} y={-120} width={320} height={110} rx={30} fill={c as string} stroke={INK} strokeWidth={6} />
            <path d="M-110 -120 L-70 -180 L70 -180 L110 -120 Z" fill={c as string} stroke={INK} strokeWidth={6} />
            <path d="M-90 -126 L-60 -170 L60 -170 L90 -126 Z" fill="#bfe6ff" />
            <circle cx={-100} cy={-10} r={30} fill="#2a2a36" />
            <circle cx={100} cy={-10} r={30} fill="#2a2a36" />
          </g>
        );
      })}
      {/* traffic light blinking for nobody */}
      <g transform={`translate(${vx + 420} ${vpY + 60})`}>
        <rect x={-6} y={0} width={12} height={240} fill="#2a2a36" />
        <rect x={-26} y={-110} width={52} height={120} rx={10} fill="#2a2a36" stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={-80} r={13} fill={blink && Math.floor(f / 20) % 2 ? '#ffb02e' : '#5a4a2a'} />
        <circle cx={0} cy={-40} r={13} fill="#3a2a2a" />
      </g>
      {/* drifting newspaper */}
      <g transform={`translate(${((f * 4) % (W + 600)) - 300} ${vpY + 330 + Math.sin(f * 0.08) * 30}) rotate(${f * 3})`}>
        <rect x={-40} y={-28} width={80} height={56} fill="#f2ead8" stroke={INK} strokeWidth={3} />
        <path d="M-30 -14 L30 -14 M-30 0 L20 0 M-30 14 L24 14" stroke="#8a8a8a" strokeWidth={3} />
      </g>
    </g>
  );
};

/* ------------------------------------------------ supermarket cereal aisle */
export const Supermarket: React.FC<{floorY?: number; scroll?: number}> = ({floorY = 920, scroll = 0}) => {
  const boxColors = ['#ff6f8a', '#ffd84a', '#5ab8f0', '#7ad07a', '#c9a8f2', '#ff9a4a'];
  return (
    <g>
      <rect x={-600} y={-600} width={W + 1200} height={floorY + 600} fill="#f2f4f8" />
      {/* ceiling lights */}
      {new Array(6).fill(0).map((_, i) => <rect key={i} x={-200 + i * 420 - (scroll % 420)} y={20} width={260} height={24} rx={8} fill="#ffffff" stroke="#c8ccd6" strokeWidth={3} />)}
      {/* shelves full of cereal */}
      <g transform={`translate(${-(scroll % 600)} 0)`}>
        {new Array(5).fill(0).map((_, b) => (
          <g key={b} transform={`translate(${-300 + b * 600} 0)`}>
            <rect x={0} y={180} width={580} height={740} fill="#d8dce6" stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3].map((r) => (
              <g key={r}>
                <rect x={0} y={330 + r * 160} width={580} height={14} fill="#a8aeb8" stroke={INK} strokeWidth={3} />
                {new Array(7).fill(0).map((__, k) => (
                  <g key={k}>
                    <rect x={14 + k * 80} y={210 + r * 160} width={70} height={120} rx={4} fill={boxColors[(k + r + b) % 6]} stroke={INK} strokeWidth={3} />
                    <circle cx={49 + k * 80} cy={260 + r * 160} r={16} fill="#ffffff" opacity={0.7} />
                    {(k + r) % 3 === 0 && [0, 1, 2].map((d) => <circle key={d} cx={40 + k * 80 + d * 9} cy={300 + r * 160} r={4} fill={['#ff4f6a', '#4ab8f0', '#ffd84a'][d]} />)}
                  </g>
                ))}
              </g>
            ))}
          </g>
        ))}
      </g>
      <rect x={-600} y={floorY} width={W + 1200} height={H - floorY + 600} fill="#e2e6ee" />
      {new Array(14).fill(0).map((_, i) => <line key={i} x1={-400 + i * 200} y1={floorY} x2={-700 + i * 240} y2={H + 200} stroke="rgba(0,0,0,0.06)" strokeWidth={4} />)}
      <line x1={-600} x2={W + 600} y1={floorY} y2={floorY} stroke={INK} strokeWidth={5} />
    </g>
  );
};

/** Supermarket front with sliding doors (for the approach). */
export const StoreFront: React.FC<{open?: number}> = ({open = 0}) => (
  <g>
    <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="url(#dawnSky)" />
    <rect x={160} y={180} width={1600} height={720} fill="#e8e2d8" stroke={INK} strokeWidth={LW} />
    <rect x={160} y={180} width={1600} height={110} fill="#3aa36a" stroke={INK} strokeWidth={LW} />
    {/* cart icon on the sign (no text) */}
    <g transform="translate(960 236)">
      <path d="M-50 -20 L-36 -20 L-20 20 L36 20 L46 -10 L-28 -10" stroke="#ffffff" strokeWidth={8} fill="none" strokeLinejoin="round" />
      <circle cx={-14} cy={32} r={7} fill="#ffffff" />
      <circle cx={30} cy={32} r={7} fill="#ffffff" />
    </g>
    <rect x={260} y={360} width={1400} height={540} fill="rgba(190,225,255,0.6)" stroke={INK} strokeWidth={5} />
    <g>
      <rect x={760 - open * 200} y={420} width={200} height={480} fill="rgba(210,235,255,0.8)" stroke={INK} strokeWidth={5} />
      <rect x={960 + open * 200} y={420} width={200} height={480} fill="rgba(210,235,255,0.8)" stroke={INK} strokeWidth={5} />
    </g>
    <rect x={-600} y={900} width={W + 1200} height={600} fill="#9a9aa6" />
    <line x1={-600} x2={W + 600} y1={900} y2={900} stroke={INK} strokeWidth={5} />
  </g>
);

/* ------------------------------------------------ autumn boulevard (side scroll) */
export const Boulevard: React.FC<{scroll?: number; groundY?: number}> = ({scroll = 0, groundY = 900}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-600} y={-600} width={W + 1200} height={groundY + 600} fill="url(#greySky)" />
      {new Array(10).fill(0).map((_, i) => {
        const bx = ((i * 320 - scroll * 0.3) % 3200 + 3200) % 3200 - 400;
        return <rect key={i} x={bx} y={groundY - 520 - (i % 3) * 120} width={260} height={620} fill={['#c8c0d0', '#b8c4d4', '#d4c4b8'][i % 3]} stroke="rgba(0,0,0,0.15)" strokeWidth={3} />;
      })}
      {new Array(7).fill(0).map((_, i) => {
        const tx = ((i * 380 - scroll) % 2660 + 2660) % 2660 - 300;
        return (
          <g key={i} transform={`translate(${tx} ${groundY})`}>
            <rect x={-16} y={-360} width={32} height={360} fill="#6a4a2a" stroke={INK} strokeWidth={4} />
            <g transform={`rotate(${Math.sin(f * 0.03 + i) * 1.5} 0 -360)`}>
              {[[-70, -420, 100], [60, -440, 110], [0, -520, 100], [-20, -380, 80]].map(([cx, cy, r], k) => (
                <circle key={k} cx={cx} cy={cy} r={r} fill={['#e8902a', '#d8602a', '#f2b23a', '#c8402a'][k]} stroke={INK} strokeWidth={5} />
              ))}
            </g>
          </g>
        );
      })}
      <rect x={-600} y={groundY} width={W + 1200} height={H - groundY + 600} fill="#a8a092" />
      <rect x={-600} y={groundY} width={W + 1200} height={20} fill="#8a8274" />
      {/* falling leaves */}
      {new Array(22).fill(0).map((_, i) => {
        const x = ((random(`lx${i}`) * (W + 400) + f * 1.5) % (W + 400)) - 200;
        const y = ((random(`ly${i}`) * H + f * 2) % H);
        return <ellipse key={i} cx={x + Math.sin(f * 0.05 + i) * 30} cy={y} rx={12} ry={7} fill={['#e8902a', '#d8602a', '#f2b23a'][i % 3]} transform={`rotate(${f * 4 + i * 30} ${x} ${y})`} />;
      })}
    </g>
  );
};

/* ------------------------------------------------ the downhill street (cart race) */
export const DownHill: React.FC<{scroll?: number}> = ({scroll = 0}) => {
  // the street tilts down to the right
  return (
    <g>
      <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="url(#dawnSky)" />
      <g transform="rotate(12 960 540)">
        {new Array(14).fill(0).map((_, i) => {
          const bx = ((i * 260 - scroll) % 3640 + 3640) % 3640 - 700;
          return (
            <g key={i}>
              <rect x={bx} y={160 - (i % 3) * 80} width={240} height={700 + (i % 3) * 80} fill={['#ffd1e6', '#c2e8ff', '#fff2b0', '#d4f0b0', '#e6d4ff'][i % 5]} stroke={INK} strokeWidth={5} />
              {[0, 1, 2].map((r) => <rect key={r} x={bx + 40} y={240 + r * 160 - (i % 3) * 80} width={160} height={90} fill="#7ab8e8" stroke={INK} strokeWidth={3} />)}
            </g>
          );
        })}
        <rect x={-800} y={860} width={W + 1600} height={600} fill="#6a6a78" />
        {new Array(16).fill(0).map((_, i) => {
          const lx = ((i * 260 - scroll * 1.2) % 4160 + 4160) % 4160 - 800;
          return <rect key={i} x={lx} y={1000} width={130} height={14} fill="#f2e8c8" />;
        })}
        <rect x={-800} y={850} width={W + 1600} height={20} fill="#c8c0b0" stroke={INK} strokeWidth={4} />
      </g>
    </g>
  );
};

export const Cart: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-170 -200 L170 -200 L140 -20 L-140 -20 Z" fill="rgba(200,210,225,0.25)" stroke={INK} strokeWidth={7} />
    {[-120, -60, 0, 60, 120].map((gx) => <line key={gx} x1={gx} y1={-200} x2={gx * 0.86} y2={-20} stroke={INK} strokeWidth={4} />)}
    {[-150, -100].map((gy) => <line key={gy} x1={-160} y1={gy} x2={160} y2={gy} stroke={INK} strokeWidth={4} />)}
    <path d="M170 -200 L230 -250" stroke={INK} strokeWidth={8} />
    <rect x={200} y={-270} width={70} height={20} rx={8} fill="#e8302a" stroke={INK} strokeWidth={4} />
    <circle cx={-110} cy={10} r={26} fill="#2a2a36" stroke={INK} strokeWidth={4} />
    <circle cx={110} cy={10} r={26} fill="#2a2a36" stroke={INK} strokeWidth={4} />
  </g>
);

/** Ice cream cone with a tall stack of scoops. */
export const Cone: React.FC<{x: number; y: number; s?: number; tilt?: number}> = ({x, y, s = 1, tilt = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <path d="M-40 0 L0 140 L40 0 Z" fill="#e8b46a" stroke={INK} strokeWidth={5} />
    <path d="M-30 20 L20 100 M-10 0 L30 60 M30 20 L-20 100" stroke="#b8803a" strokeWidth={3} />
    {['#ff9ac8', '#fff2c8', '#7a4a2a', '#9ae0a0', '#ffd84a'].map((c, i) => (
      <circle key={i} cx={Math.sin(i * 1.3) * 6} cy={-34 - i * 56} r={46} fill={c} stroke={INK} strokeWidth={5} />
    ))}
    <circle cx={0} cy={-320} r={12} fill="#e8304a" stroke={INK} strokeWidth={3} />
  </g>
);

/** Stairwell with light at the top. */
export const Stairwell: React.FC = () => (
  <g>
    <rect x={-600} y={-600} width={W + 1200} height={H + 1200} fill="#4a4a6a" />
    <rect x={760} y={-100} width={400} height={300} fill="#fff2d0" />
    <circle cx={960} cy={60} r={400} fill="rgba(255,230,170,0.35)" />
    {new Array(14).fill(0).map((_, i) => (
      <g key={i}>
        <rect x={200 + i * 70} y={1000 - i * 60} width={260} height={60} fill={i % 2 ? '#8a8aa6' : '#7a7a96'} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <path d="M220 940 L1180 100" stroke="#c9ced6" strokeWidth={14} strokeLinecap="round" />
  </g>
);

/** City rooftop: sunset (sunset=1) or starry night (night=1, with the Milky Way). */
export const Roof: React.FC<{sunset?: number; night?: number; lightsBack?: number; railY?: number}> = ({sunset = 1, night = 0, lightsBack = 0, railY = 780}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#sunsetSky)" opacity={1 - night} />
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="#0a0a2a" opacity={night} />
      {night > 0 && (
        <g opacity={night}>
          <path d="M-400 900 Q900 100 2400 -200 L2400 120 Q900 400 -400 1200 Z" fill="url(#milky)" />
          {new Array(220).fill(0).map((_, i) => (
            <circle key={i} cx={random(`ns${i}`) * (W + 800) - 400} cy={random(`ny${i}`) * 900 - 200} r={0.8 + random(`nr${i}`) * 2.4} fill="#ffffff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f * 0.04 + i))} />
          ))}
        </g>
      )}
      {sunset > 0 && night < 1 && (
        <g opacity={1 - night}>
          <circle cx={1500} cy={640} r={360} fill="rgba(255,220,150,0.45)" />
          <circle cx={1500} cy={640} r={110} fill="#ffe2a0" />
          {[0, 1, 2].map((i) => <ellipse key={i} cx={((i * 700 + f * 0.4) % 2600) - 300} cy={240 + i * 90} rx={260} ry={34} fill="rgba(255,190,200,0.55)" />)}
        </g>
      )}
      {/* empty city skyline */}
      {new Array(28).fill(0).map((_, i) => {
        const bx = -400 + i * 100;
        const bh = 160 + random(`sk${i}`) * 360;
        return (
          <g key={i}>
            <rect x={bx} y={760 - bh} width={92} height={bh + 200} fill={night > 0.5 ? '#14143a' : '#5a4a8a'} />
            {new Array(6).fill(0).map((__, k) => (
              <rect key={k} x={bx + 14 + (k % 2) * 36} y={780 - bh + k * 46} width={18} height={22} fill="#ffd88a" opacity={(lightsBack > 0 && random(`lt${i}${k}`) < lightsBack ? 0.95 : 0) + (night < 0.5 ? 0.15 : 0)} />
            ))}
          </g>
        );
      })}
      <rect x={-800} y={railY + 120} width={W + 1600} height={600} fill={night > 0.5 ? '#2a2a46' : '#6a5a7a'} />
      <rect x={-800} y={railY - 10} width={W + 1600} height={22} fill="#c9ced6" stroke={INK} strokeWidth={5} />
      {new Array(30).fill(0).map((_, i) => <rect key={i} x={-760 + i * 120} y={railY + 10} width={10} height={110} fill="#a8aeb8" />)}
      {/* puddles reflecting the sky */}
      {night < 1 && [[400, railY + 200], [1300, railY + 240]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={160} ry={24} fill="rgba(255,170,190,0.5)" opacity={1 - night} />)}
    </g>
  );
};
