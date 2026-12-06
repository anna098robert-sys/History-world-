import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {W, H} from './FX';

/** Cinematic Late-Cretaceous environments + the museum, for RED CAP HISTORY. */
const INK = '#14100c';

export const WorldDefs: React.FC = () => (
  <defs>
    <linearGradient id="skyDay" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#5aa0d8" />
      <stop offset="55%" stopColor="#a8d4e8" />
      <stop offset="100%" stopColor="#f2e8c8" />
    </linearGradient>
    <linearGradient id="skyJungle" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#4a7a6a" />
      <stop offset="100%" stopColor="#c8dcb0" />
    </linearGradient>
    <linearGradient id="skySunset" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#2a2a5a" />
      <stop offset="40%" stopColor="#a84a6a" />
      <stop offset="75%" stopColor="#f2864a" />
      <stop offset="100%" stopColor="#ffd88a" />
    </linearGradient>
    <linearGradient id="river" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#6ab0c8" />
      <stop offset="100%" stopColor="#2a6a80" />
    </linearGradient>
    <linearGradient id="ground" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#7a8a4a" />
      <stop offset="100%" stopColor="#4a5a2a" />
    </linearGradient>
    <linearGradient id="mud" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#8a6a42" />
      <stop offset="100%" stopColor="#5a4228" />
    </linearGradient>
    <radialGradient id="sunGlow">
      <stop offset="0%" stopColor="rgba(255,240,190,0.95)" />
      <stop offset="100%" stopColor="rgba(255,220,150,0)" />
    </radialGradient>
    <radialGradient id="portalG">
      <stop offset="0%" stopColor="rgba(255,255,255,1)" />
      <stop offset="35%" stopColor="rgba(255,210,120,0.9)" />
      <stop offset="70%" stopColor="rgba(255,120,40,0.5)" />
      <stop offset="100%" stopColor="rgba(255,80,20,0)" />
    </radialGradient>
    <filter id="haze">
      <feGaussianBlur stdDeviation={5} />
    </filter>
    <filter id="bigBlur">
      <feGaussianBlur stdDeviation={18} />
    </filter>
  </defs>
);

/* ---------------------------------------------------------------- plants */
export const Fern: React.FC<{x: number; y: number; s?: number; c?: string; sway?: number; rustle?: number}> = ({x, y, s = 1, c = '#3a7a3a', sway = 0, rustle = 0}) => {
  const f = useCurrentFrame();
  const r = rustle * Math.sin(f * 1.6) * 8;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-70, -40, -12, 14, 40, 68].map((a, i) => (
        <g key={i} transform={`rotate(${a + Math.sin(f * 0.05 + x * 0.01 + i) * 3 + sway + r})`}>
          <path d="M0 0 Q-20 -160 0 -300" stroke={c} strokeWidth={8} fill="none" />
          {new Array(10).fill(0).map((_, k) => (
            <g key={k}>
              <ellipse cx={-14} cy={-30 - k * 26} rx={22 - k} ry={7} fill={c} transform={`rotate(-30 -14 ${-30 - k * 26})`} />
              <ellipse cx={14} cy={-30 - k * 26} rx={22 - k} ry={7} fill={c} transform={`rotate(30 14 ${-30 - k * 26})`} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
};

export const Cycad: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-40 0 L-30 -220 L30 -220 L40 0 Z" fill="#6a5a3a" stroke={INK} strokeWidth={5} />
      {new Array(6).fill(0).map((_, i) => <path key={i} d={`M-36 ${-30 - i * 34} l72 0`} stroke="#4a3e28" strokeWidth={6} />)}
      {[-60, -30, 0, 30, 60, 90, -90].map((a, i) => (
        <g key={i} transform={`translate(0 -220) rotate(${a + Math.sin(f * 0.04 + i) * 2})`}>
          <path d="M0 0 Q30 -100 0 -220" stroke="#2a6a3a" strokeWidth={10} fill="none" />
          {new Array(9).fill(0).map((_, k) => <path key={k} d={`M${10 - k * 1} ${-20 - k * 22} l30 -14 M${10 - k} ${-20 - k * 22} l-26 -14`} stroke="#3a8a4a" strokeWidth={6} />)}
        </g>
      ))}
    </g>
  );
};

export const TreeFern: React.FC<{x: number; y: number; s?: number; dark?: number}> = ({x, y, s = 1, dark = 0}) => {
  const f = useCurrentFrame();
  const c = dark ? '#1e3a2a' : '#2e5a3a';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-24 0 Q-10 -300 -20 -620 L20 -620 Q10 -300 24 0 Z" fill={dark ? '#2a2018' : '#5a4430'} stroke={INK} strokeWidth={5} />
      {[-150, -110, -70, -30, 10, 50, 90, 130, 170].map((a, i) => (
        <g key={i} transform={`translate(0 -620) rotate(${a + Math.sin(f * 0.03 + i + x) * 3})`}>
          <path d="M0 0 Q60 -80 0 -280" stroke={c} strokeWidth={10} fill="none" />
          {new Array(8).fill(0).map((_, k) => <ellipse key={k} cx={18} cy={-40 - k * 30} rx={26} ry={8} fill={c} transform={`rotate(20 18 ${-40 - k * 30})`} />)}
        </g>
      ))}
    </g>
  );
};

export const Conifer: React.FC<{x: number; y: number; s?: number; c?: string}> = ({x, y, s = 1, c = '#2a4a3a'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-16} y={-200} width={32} height={200} fill="#4a3424" />
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d={`M${-180 + i * 30} ${-150 - i * 140} L0 ${-380 - i * 140} L${180 - i * 30} ${-150 - i * 140} Z`} fill={c} />
    ))}
  </g>
);

/** Rolling fog band. */
export const Fog: React.FC<{y: number; o?: number; color?: string; speed?: number; seed?: string}> = ({y, o = 0.6, color = '230,240,235', speed = 0.4, seed = 'fg'}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o} filter="url(#bigBlur)">
      {new Array(12).fill(0).map((_, i) => {
        const span = W + 1600;
        const x = ((random(`${seed}${i}`) * span + f * speed * (0.5 + random(`${seed}v${i}`))) % span) - 800;
        return <ellipse key={i} cx={x} cy={y + (random(`${seed}y${i}`) - 0.5) * 120} rx={300 + random(`${seed}r${i}`) * 300} ry={60 + random(`${seed}h${i}`) * 60} fill={`rgba(${color},0.55)`} />;
      })}
    </g>
  );
};

export const LightRays: React.FC<{x: number; o?: number}> = ({x, o = 0.35}) => {
  const f = useCurrentFrame();
  return (
    <g opacity={o * (0.8 + 0.2 * Math.sin(f * 0.03))}>
      {[0, 1, 2, 3, 4].map((i) => (
        <path key={i} d={`M${x + i * 90} -200 L${x - 300 + i * 160} 1400 L${x - 180 + i * 160} 1400 L${x + 40 + i * 90} -200 Z`} fill="rgba(255,245,200,0.18)" />
      ))}
    </g>
  );
};

export const Dust: React.FC<{n?: number; color?: string}> = ({n = 40, color = 'rgba(255,245,210,0.7)'}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => (
        <circle key={i} cx={(random(`dx${i}`) * W + f * 0.5 * (0.3 + random(`dv${i}`))) % W} cy={(random(`dy${i}`) * H - f * 0.3 + H * 10) % H} r={1.5 + random(`dr${i}`) * 3} fill={color} opacity={0.3 + 0.5 * Math.abs(Math.sin(f * 0.05 + i))} />
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- locations */
/** Dense jungle, layered for parallax. scroll moves the layers at different speeds. */
export const Jungle: React.FC<{scroll?: number; groundY?: number; dim?: number; rustle?: number}> = ({scroll = 0, groundY = 900, dim = 0, rustle = 0}) => {
  const layer = (speed: number, children: (ox: number) => React.ReactNode, span = 2400) => {
    const ox = -((scroll * speed) % span);
    return (
      <g>
        <g transform={`translate(${ox} 0)`}>{children(0)}</g>
        <g transform={`translate(${ox + span} 0)`}>{children(span)}</g>
        <g transform={`translate(${ox - span} 0)`}>{children(-span)}</g>
      </g>
    );
  };
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#skyJungle)" />
      <LightRays x={900} o={0.45} />
      {layer(0.2, () => [0, 400, 800, 1200, 1600, 2000].map((cx, i) => <Conifer key={i} x={cx} y={groundY - 120} s={1.2 + (i % 2) * 0.3} c="#5a7a6a" />))}
      <Fog y={groundY - 260} o={0.7} seed="j1" />
      {layer(0.45, () => [100, 560, 1000, 1480, 1950, 2300].map((cx, i) => <TreeFern key={i} x={cx} y={groundY - 40} s={1.0 + (i % 3) * 0.15} />))}
      {layer(0.6, () => [300, 900, 1500, 2100].map((cx, i) => <Cycad key={i} x={cx} y={groundY} s={1.0} />))}
      <rect x={-800} y={groundY} width={W + 1600} height={H - groundY + 800} fill="url(#ground)" />
      {layer(1.0, () => new Array(14).fill(0).map((_, i) => <ellipse key={i} cx={i * 180} cy={groundY + 40 + (i % 3) * 30} rx={60} ry={12} fill="rgba(0,0,0,0.12)" />))}
      <Fog y={groundY - 40} o={0.45} seed="j2" speed={0.7} />
      {layer(1.4, () => [0, 340, 700, 1080, 1420, 1800, 2160].map((cx, i) => <Fern key={i} x={cx} y={groundY + 160} s={1.2 + (i % 2) * 0.4} c={i % 2 ? '#2a5a2a' : '#3a6a32'} rustle={rustle} />))}
      <Dust n={30} />
      {dim > 0 && <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="#0a140e" opacity={dim} />}
    </g>
  );
};

export const Volcano: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-500 0 L-120 -460 L-60 -440 L0 -470 L60 -440 L500 0 Z" fill="#6a5a6a" />
      <path d="M-120 -460 L-60 -440 L0 -470 L60 -440 L80 -420 L-140 -420 Z" fill="#e8602a" opacity={0.7 + 0.3 * Math.sin(f * 0.2)} />
      {new Array(8).fill(0).map((_, i) => {
        const p = ((f * 0.006 + i / 8) % 1);
        return <circle key={i} cx={p * 260 + Math.sin(i) * 30} cy={-480 - p * 420} r={50 + p * 140} fill="rgba(90,80,90,0.5)" filter="url(#haze)" />;
      })}
    </g>
  );
};

/** Wide river valley: mountains, volcano, river, open plain. */
export const Valley: React.FC<{sunset?: number; groundY?: number; scroll?: number}> = ({sunset = 0, groundY = 860, scroll = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#skyDay)" />
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#skySunset)" opacity={sunset} />
      <circle cx={sunset > 0 ? 1500 : 1400} cy={sunset > 0 ? 640 : 180} r={300} fill="url(#sunGlow)" />
      <circle cx={sunset > 0 ? 1500 : 1400} cy={sunset > 0 ? 640 : 180} r={80} fill={sunset > 0 ? '#ffcf7a' : '#fff8e0'} />
      {[0, 1, 2].map((i) => {
        const cx = ((i * 700 + f * 0.3) % 2600) - 400;
        return (
          <g key={i} transform={`translate(${cx} ${140 + i * 70})`} opacity={0.85}>
            <ellipse rx={220} ry={50} fill={sunset > 0 ? '#f2b090' : '#ffffff'} />
            <ellipse cx={-120} cy={16} rx={140} ry={40} fill={sunset > 0 ? '#f2b090' : '#ffffff'} />
          </g>
        );
      })}
      <g transform={`translate(${-scroll * 0.1} 0)`}>
        <path d={`M-800 ${groundY - 120} L-300 ${groundY - 420} L100 ${groundY - 250} L500 ${groundY - 480} L900 ${groundY - 240} L1400 ${groundY - 440} L2000 ${groundY - 200} L2800 ${groundY - 360} L2800 ${groundY} L-800 ${groundY} Z`} fill={sunset > 0 ? '#6a4a6a' : '#7a9ab0'} />
        <Volcano x={1600} y={groundY - 160} s={0.9} />
      </g>
      <Fog y={groundY - 180} o={0.55} seed="v1" />
      <g transform={`translate(${-scroll * 0.3} 0)`}>
        <path d={`M-800 ${groundY - 60} Q200 ${groundY - 160} 900 ${groundY - 80} Q1600 ${groundY - 20} 2800 ${groundY - 110} L2800 ${groundY} L-800 ${groundY} Z`} fill={sunset > 0 ? '#4a4a3a' : '#5a7a4a'} />
        {[-500, -200, 200, 1300, 1700, 2100].map((cx, i) => <Conifer key={i} x={cx} y={groundY - 60} s={0.45} c={sunset > 0 ? '#2a2a2a' : '#3a5a3a'} />)}
      </g>
      <rect x={-800} y={groundY} width={W + 1600} height={H - groundY + 800} fill={sunset > 0 ? '#5a5a32' : 'url(#ground)'} />
      {/* winding river */}
      <path d={`M-800 ${groundY + 60} Q200 ${groundY + 20} 700 ${groundY + 90} Q1300 ${groundY + 160} 2800 ${groundY + 80} L2800 ${groundY + 150} Q1300 ${groundY + 240} 700 ${groundY + 170} Q200 ${groundY + 100} -800 ${groundY + 140} Z`} fill="url(#river)" />
      {new Array(14).fill(0).map((_, i) => {
        const rx = ((i * 230 + f * 2) % 2800) - 600;
        return <line key={i} x1={rx} y1={groundY + 110 + Math.sin(i) * 20} x2={rx + 60} y2={groundY + 110 + Math.sin(i) * 20} stroke="rgba(255,255,255,0.5)" strokeWidth={3} />;
      })}
      {sunset > 0 && <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="rgba(255,150,80,0.08)" />}
    </g>
  );
};

/** Close riverbank, for the raptor splash and the water bottle. */
export const RiverBank: React.FC<{groundY?: number}> = ({groundY = 820}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="url(#skyDay)" />
      <path d={`M-800 ${groundY - 200} L200 ${groundY - 420} L900 ${groundY - 260} L1600 ${groundY - 460} L2800 ${groundY - 220} L2800 ${groundY} L-800 ${groundY} Z`} fill="#7a9ab0" />
      <Volcano x={1500} y={groundY - 200} s={0.7} />
      <Fog y={groundY - 160} o={0.5} seed="rb" />
      {[-200, 300, 1700, 2100].map((cx, i) => <TreeFern key={i} x={cx} y={groundY + 40} s={0.8} />)}
      <rect x={-800} y={groundY} width={W + 1600} height={140} fill="url(#mud)" />
      <rect x={-800} y={groundY + 120} width={W + 1600} height={800} fill="url(#river)" />
      {new Array(20).fill(0).map((_, i) => {
        const rx = ((i * 190 + f * 3) % 2800) - 600;
        return <line key={i} x1={rx} y1={groundY + 180 + (i % 5) * 50} x2={rx + 80} y2={groundY + 180 + (i % 5) * 50} stroke="rgba(255,255,255,0.45)" strokeWidth={4} />;
      })}
    </g>
  );
};

export const HollowLog: React.FC<{x: number; y: number; s?: number; shake?: number}> = ({x, y, s = 1, shake = 0}) => {
  const f = useCurrentFrame();
  const sx = shake ? Math.sin(f * 2) * shake : 0;
  return (
    <g transform={`translate(${x + sx} ${y}) scale(${s})`}>
      <rect x={-420} y={-200} width={840} height={200} rx={100} fill="#6a4a2a" stroke={INK} strokeWidth={7} />
      {new Array(8).fill(0).map((_, i) => <path key={i} d={`M${-360 + i * 100} -190 q20 90 0 180`} stroke="#4a3018" strokeWidth={6} fill="none" />)}
      <ellipse cx={420} cy={-100} rx={70} ry={100} fill="#8a6a42" stroke={INK} strokeWidth={7} />
      <ellipse cx={420} cy={-100} rx={48} ry={72} fill="#1a120a" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={420} cy={-100} rx={60 - i * 6} ry={90 - i * 8} fill="none" stroke="#6a4a2a" strokeWidth={3} />)}
      <path d="M-200 -200 q-20 -40 10 -60 q30 10 10 60" fill="#3a7a3a" />
    </g>
  );
};

/** Grassy hilltop at sunset. */
export const Hill: React.FC<{groundY?: number}> = ({groundY = 880}) => (
  <g>
    <path d={`M-800 ${groundY + 40} Q600 ${groundY - 140} 1400 ${groundY - 20} Q2000 ${groundY + 40} 2800 ${groundY + 60} L2800 ${H + 800} L-800 ${H + 800} Z`} fill="#4a5a2a" stroke={INK} strokeWidth={6} />
    {new Array(30).fill(0).map((_, i) => <path key={i} d={`M${-400 + i * 90} ${groundY + 10 + (i % 3) * 20} l-8 -24 m8 24 l0 -30 m0 30 l8 -24`} stroke="#6a7a3a" strokeWidth={4} />)}
  </g>
);

/** Asteroid: a tiny light that grows into a burning streak. p 0..1 */
export const Asteroid: React.FC<{x: number; y: number; p: number}> = ({x, y, p}) => {
  const f = useCurrentFrame();
  if (p <= 0) return null;
  const r = 3 + p * 26;
  return (
    <g>
      <line x1={x} y1={y} x2={x + 120 + p * 520} y2={y - 60 - p * 260} stroke="rgba(255,200,140,0.7)" strokeWidth={r * 1.3} strokeLinecap="round" opacity={0.5 + p * 0.4} />
      <circle cx={x} cy={y} r={r * 4} fill="url(#sunGlow)" opacity={0.7} />
      <circle cx={x} cy={y} r={r} fill="#fff4d0" />
      <circle cx={x} cy={y} r={r * (1.4 + 0.2 * Math.sin(f * 0.5))} fill="none" stroke="#ffb060" strokeWidth={3} opacity={0.6} />
    </g>
  );
};

/** Swirling time portal. */
export const Portal: React.FC<{x: number; y: number; open: number}> = ({x, y, open}) => {
  const f = useCurrentFrame();
  if (open <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${open})`}>
      <circle r={460} fill="url(#portalG)" />
      {new Array(8).fill(0).map((_, i) => (
        <ellipse key={i} rx={380 - i * 40} ry={(380 - i * 40) * 1.1} fill="none" stroke={i % 2 ? '#ffd88a' : '#ff8a3a'} strokeWidth={18 - i * 1.6} strokeDasharray={`${110 - i * 8} ${40 + i * 5}`} transform={`rotate(${f * (7 + i * 3) * (i % 2 ? -1 : 1)})`} />
      ))}
      <circle r={70} fill="#ffffff" />
    </g>
  );
};

/* ---------------------------------------------------------------- the museum */
export const Museum: React.FC<{floorY?: number; tooth?: number; windowBird?: number}> = ({floorY = 900, tooth = 0, windowBird = 0}) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={-800} y={-800} width={W + 1600} height={H + 1600} fill="#e8dcc8" />
      {/* tall arched window */}
      <g transform="translate(1500 120)">
        <path d="M0 560 L0 160 Q160 -40 320 160 L320 560 Z" fill="url(#skyDay)" stroke="#8a7a62" strokeWidth={14} />
        <line x1={160} y1={20} x2={160} y2={560} stroke="#8a7a62" strokeWidth={8} />
        <rect x={-20} y={556} width={360} height={30} fill="#c9b8a0" />
        {windowBird > 0 && (
          <g transform={`translate(${220} ${548 - Math.abs(Math.sin(f * 0.3)) * 4 * (1 - windowBird)}) scale(1.3)`} opacity={windowBird}>
            <ellipse cx={0} cy={-20} rx={26} ry={18} fill="#7a8a9a" stroke={INK} strokeWidth={3} />
            <circle cx={-22} cy={-34} r={12} fill="#7a8a9a" stroke={INK} strokeWidth={3} />
            <path d="M-34 -34 l-12 4 l12 3 Z" fill="#f2b84a" />
            <circle cx={-25} cy={-37} r={2.5} fill={INK} />
            <path d="M20 -16 l22 -6 l-6 12 Z" fill="#5a6a7a" />
            <path d="M-6 -4 l-4 10 M6 -4 l4 10" stroke="#f2b84a" strokeWidth={3} />
          </g>
        )}
      </g>
      {/* T. rex skeleton on its plinth */}
      <g transform="translate(560 640) scale(0.85)" stroke="#5a4a32" strokeWidth={8} fill="none" strokeLinecap="round">
        <rect x={-560} y={180} width={1120} height={80} fill="#a8987a" stroke="#6a5a42" strokeWidth={6} />
        <path d="M-480 -80 Q-200 -180 160 -160 Q300 -160 380 -200" strokeWidth={12} />
        {new Array(12).fill(0).map((_, i) => <path key={i} d={`M${-60 + i * 24} -170 q10 60 -10 120`} />)}
        <path d="M60 -150 L40 60 L80 180 M160 -150 L180 60 L150 180" strokeWidth={14} />
        <path d="M380 -200 Q460 -300 560 -260 Q620 -220 600 -160 L420 -140 Q370 -160 380 -200 Z" fill="#efe4cc" stroke="#5a4a32" />
        <circle cx={480} cy={-230} r={20} fill="#5a4a32" stroke="none" />
        <path d="M420 -150 L600 -160" strokeDasharray="10 8" />
        <path d="M300 -150 l30 50 l-10 6" />
      </g>
      {/* glass case with the real T. rex tooth */}
      <g transform="translate(1180 900)">
        <rect x={-120} y={-260} width={240} height={260} fill="#8a6a42" stroke={INK} strokeWidth={6} />
        <rect x={-140} y={-520} width={280} height={260} fill="rgba(200,235,255,0.35)" stroke="#6a8aa0" strokeWidth={6} />
        <circle cx={0} cy={-380} r={60 + tooth * 120} fill="url(#portalG)" opacity={tooth} />
        <path d="M-30 -330 Q-30 -420 0 -460 Q30 -420 30 -330 Z" fill="#e8d8b0" stroke={INK} strokeWidth={5} />
        <path d="M-8 -440 Q0 -400 -6 -350" stroke="#b8a070" strokeWidth={4} />
        {/* the "do not touch" sign is a red hand pictogram (no text) */}
        <g transform="translate(90 -230)">
          <circle r={30} fill="#ffffff" stroke="#e8302a" strokeWidth={6} />
          <path d="M-10 14 L-10 -10 M-2 14 L-2 -14 M6 14 L6 -12 M14 14 L14 -6 M-10 14 Q2 24 14 14" stroke={INK} strokeWidth={4} fill="none" />
          <path d="M-20 -20 L20 20" stroke="#e8302a" strokeWidth={6} />
        </g>
      </g>
      <rect x={-800} y={floorY} width={W + 1600} height={H - floorY + 800} fill="#c8b89c" />
      {new Array(14).fill(0).map((_, i) => <line key={i} x1={-600 + i * 220} y1={floorY} x2={-900 + i * 260} y2={H + 200} stroke="rgba(0,0,0,0.08)" strokeWidth={4} />)}
      <line x1={-800} x2={W + 800} y1={floorY} y2={floorY} stroke={INK} strokeWidth={5} />
    </g>
  );
};
