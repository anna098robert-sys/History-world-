// "The moon is gone" — a single cinematic shot with a soft 3D cartoon look: gradients for volume, blue rim light from the window,
// blurred shadows and glow. 9 s: calm stargazing → searching → the shock.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

const W = 1920, H = 1080;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const ease = (x: number) => x * x * (3 - 2 * x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const rng = (seed: number) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#04061a" /><stop offset="0.55" stopColor="#0d1640" /><stop offset="1" stopColor="#24306e" /></linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#141a36" /><stop offset="0.5" stopColor="#1b2348" /><stop offset="1" stopColor="#0c1026" /></linearGradient>
    <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1e34" /><stop offset="1" stopColor="#0a0c18" /></linearGradient>
    <radialGradient id="head" cx="0.35" cy="0.35" r="0.75"><stop offset="0" stopColor="#4a4c5e" /><stop offset="0.55" stopColor="#2a2b38" /><stop offset="1" stopColor="#14151e" /></radialGradient>
    <radialGradient id="rim" cx="0.62" cy="0.45" r="0.62"><stop offset="0.82" stopColor="#7ab8ff" stopOpacity="0" /><stop offset="1" stopColor="#9ccaff" stopOpacity="0.8" /></radialGradient>
    <linearGradient id="hoodie" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ff5a5a" /><stop offset="0.45" stopColor="#d8262e" /><stop offset="1" stopColor="#7a0e18" /></linearGradient>
    <linearGradient id="hoodieDark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#e03a40" /><stop offset="1" stopColor="#6a0c14" /></linearGradient>
    <linearGradient id="jeans" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#3a4a7a" /><stop offset="1" stopColor="#141c38" /></linearGradient>
    <linearGradient id="blanket" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4a6ab8" /><stop offset="1" stopColor="#1a2a5a" /></linearGradient>
    <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2e3a" /><stop offset="1" stopColor="#1e1620" /></linearGradient>
    <linearGradient id="shaft" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#8ab8ff" stopOpacity="0.32" /><stop offset="1" stopColor="#8ab8ff" stopOpacity="0" /></linearGradient>
    <radialGradient id="eyeGlow"><stop offset="0" stopColor="#ffffff" stopOpacity="0.9" /><stop offset="0.4" stopColor="#d8ecff" stopOpacity="0.45" /><stop offset="1" stopColor="#a8d0ff" stopOpacity="0" /></radialGradient>
    <radialGradient id="vig" cx="0.45" cy="0.45" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.7" /></radialGradient>
    <filter id="blur8" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="8" /></filter>
    <filter id="blur20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20" /></filter>
    <filter id="blur3"><feGaussianBlur stdDeviation="3" /></filter>
  </defs>
);

const Window: React.FC<{t: number}> = ({t}) => {
  const R = rng(7);
  const stars = Array.from({length: 260}).map((_, i) => ({x: 250 + R() * 860, y: 110 + R() * 600, r: 0.8 + R() * 2.4, ph: R() * 6}));
  return (
    <g>
      {/* sky behind the glass */}
      <rect x={250} y={100} width={860} height={620} fill="url(#sky)" />
      <path d="M250,560 C420,520 560,540 700,510 C840,480 980,500 1110,470 L1110,720 L250,720 Z" fill="#1a2458" opacity={0.6} />
      {/* milky band */}
      <path d="M250,300 C500,230 800,400 1110,260 L1110,330 C800,470 500,300 250,380 Z" fill="#6a7ac8" opacity={0.12} filter="url(#blur20)" />
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.4 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + s.ph))} />)}
      {[[420, 210], [860, 180], [980, 420], [560, 470]].map(([x, y], i) => (
        <g key={i} opacity={0.6 + 0.4 * Math.sin(t * 1.7 + i)}><circle cx={x} cy={y} r={3.5} fill="#fff" /><path d={`M${x - 12},${y} L${x + 12},${y} M${x},${y - 12} L${x},${y + 12}`} stroke="#fff" strokeWidth={1.2} opacity={0.7} /></g>
      ))}
      {/* distant rooftops silhouette */}
      <path d="M250,720 L250,640 L330,640 L330,600 L400,600 L400,650 L520,650 L520,620 L560,590 L600,620 L600,660 L760,660 L760,610 L860,610 L860,640 L960,640 L960,600 L1020,600 L1020,650 L1110,650 L1110,720 Z" fill="#070914" />
      {[[360, 620], [780, 630], [990, 620]].map(([x, y], i) => <rect key={i} x={x} y={y} width={10} height={14} fill="#f6d27a" opacity={0.7} />)}
      {/* glass reflections */}
      <path d="M300,100 L420,100 L280,720 L250,720 L250,330 Z" fill="#9ac4ff" opacity={0.05} />
      {/* frame */}
      <rect x={235} y={85} width={890} height={650} fill="none" stroke="url(#wood)" strokeWidth={30} />
      <rect x={668} y={100} width={24} height={620} fill="url(#wood)" />
      <rect x={250} y={398} width={860} height={22} fill="url(#wood)" />
      <rect x={210} y={732} width={940} height={34} rx={6} fill="#2a2232" />
      <rect x={210} y={732} width={940} height={8} fill="#5a6aa8" opacity={0.5} />
      {/* curtains */}
      <path d={`M160,60 C${190 + Math.sin(t) * 4},300 150,520 ${180 + Math.sin(t * 0.8) * 5},800 L250,800 C270,520 230,300 260,60 Z`} fill="#3a1e44" />
      <path d={`M1100,60 C${1130 + Math.sin(t * 0.9) * 4},300 1090,520 ${1120 + Math.sin(t * 0.7) * 5},800 L1220,800 C1240,520 1200,300 1220,60 Z`} fill="#2e1838" />
      <path d="M180,60 C200,300 170,520 195,800" stroke="#5a3a6a" strokeWidth={6} fill="none" opacity={0.6} />
      <rect x={130} y={48} width={1120} height={18} rx={9} fill="#1a1420" />
      {/* plant on the sill */}
      <path d="M980,732 L1050,732 L1040,690 L990,690 Z" fill="#2a2030" />
      {[[-30, -60], [-10, -80], [12, -70], [30, -50]].map(([dx, dy], i) => <path key={i} d={`M1015,690 q${dx * 0.4},${dy * 0.6} ${dx},${dy}`} stroke="#1e3a2a" strokeWidth={10} strokeLinecap="round" fill="none" />)}
    </g>
  );
};

const Room: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={1100} fill="url(#wall)" />
    {/* poster + shelf in the dark */}
    <rect x={1420} y={140} width={220} height={300} rx={8} fill="#141a34" stroke="#2a3058" strokeWidth={6} />
    <circle cx={1530} cy={260} r={60} fill="#1e2648" />
    <path d="M1460,400 L1530,320 L1600,400 Z" fill="#1a2040" />
    <rect x={1700} y={300} width={260} height={16} fill="#1e1828" />
    {[1720, 1760, 1790, 1840].map((x, i) => <rect key={x} x={x} y={300 - [80, 64, 90, 70][i]} width={[30, 24, 40, 30][i]} height={[80, 64, 90, 70][i]} fill={['#2a2448', '#1e2a44', '#30203e', '#22283e'][i]} />)}
    <rect x={-200} y={900} width={W + 400} height={400} fill="url(#floor)" />
    {/* window light on the wall + floor */}
    <path d="M250,766 L1110,766 L1400,1080 L120,1080 Z" fill="#6a9aff" opacity={0.10} filter="url(#blur8)" />
    <path d="M250,100 L1110,100 L1700,1080 L300,1080 Z" fill="url(#shaft)" opacity={0.9} />
    <Window t={t} />
    {/* dust motes in the moonless starlight */}
    {Array.from({length: 40}).map((_, i) => {
      const R = rng(i + 3);
      const x = 400 + ((R() * 1000 + t * (6 + R() * 8)) % 1100);
      const y = 150 + ((R() * 800 + Math.sin(t * 0.5 + i) * 20) % 850);
      return <circle key={i} cx={x} cy={y} r={1.5 + R() * 2} fill="#b8d4ff" opacity={0.35} />;
    })}
  </g>
);

const Bed: React.FC = () => (
  <g>
    <ellipse cx={1340} cy={1050} rx={720} ry={60} fill="#000" opacity={0.55} filter="url(#blur20)" />
    <rect x={760} y={800} width={1200} height={230} rx={20} fill="#1a1626" />
    <rect x={1880} y={540} width={90} height={500} rx={24} fill="#221a2c" />
    <rect x={780} y={760} width={1170} height={90} rx={40} fill="#d8dcef" />
    <path d="M780,800 C900,770 1100,790 1300,760 C1500,740 1700,770 1950,760 L1950,900 C1700,940 1300,910 1000,940 C900,950 820,930 780,900 Z" fill="url(#blanket)" />
    <path d="M900,840 C1000,820 1100,850 1200,830 M1400,820 C1520,800 1640,840 1760,815" stroke="#6a8ad8" strokeWidth={6} fill="none" opacity={0.5} />
    <path d="M780,800 C900,770 1100,790 1300,760" stroke="#9ab8ff" strokeWidth={4} fill="none" opacity={0.6} />
    <path d="M1690,640 C1680,590 1880,580 1890,640 L1880,760 L1690,760 Z" fill="#c8cce8" />
    <path d="M1700,650 C1740,620 1840,615 1880,650" stroke="#fff" strokeWidth={4} opacity={0.4} fill="none" />
  </g>
);

/** the character, sitting on the bed edge, 3/4 view turned toward the window (left) */
const Kid: React.FC<{t: number; shock: number; look: number; breathe: number; shiver: number}> = ({t, shock, look, breathe, shiver}) => {
  const lean = -shock * 0.06;
  const blink = shock < 0.2 && ((t + 0.4) % 3.4) < 0.12 ? 0.1 : 1;
  const eyeS = 1 + 0.32 * shock;
  const sx = shiver * Math.sin(t * 50) * 2;
  return (
    <g transform={`translate(${1250 + sx},${780}) rotate(${(lean * 180) / Math.PI})`}>
      {/* contact shadow on the bed */}
      <ellipse cx={0} cy={0} rx={190} ry={30} fill="#000" opacity={0.45} filter="url(#blur8)" />
      {/* legs over the edge */}
      <path d="M-120,-10 C-130,40 -150,120 -170,230 L-100,240 C-80,140 -60,60 -40,10 Z" fill="url(#jeans)" />
      <path d="M40,-10 C40,40 30,130 20,240 L90,240 C100,140 110,60 120,0 Z" fill="url(#jeans)" />
      {[[-140, 250], [55, 250]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y} rx={58} ry={26} fill="#e8e8f2" /><ellipse cx={x} cy={y + 14} rx={60} ry={12} fill="#9aa0c0" /></g>)}
      {/* torso: red hoodie */}
      <g transform={`translate(0,${-breathe * 4})`}>
        <path d="M-150,-10 C-170,-120 -150,-260 -60,-300 L70,-300 C160,-260 175,-120 155,-10 Z" fill="url(#hoodie)" />
        <path d="M-150,-10 C-170,-120 -150,-260 -60,-300 C-110,-240 -120,-120 -100,-10 Z" fill="#ff7a7a" opacity={0.35} />
        <path d="M60,-300 C150,-250 170,-120 155,-10 L110,-10 C125,-120 115,-230 60,-300 Z" fill="#5a0a12" opacity={0.5} />
        <rect x={-150} y={-40} width={305} height={34} rx={14} fill="url(#hoodieDark)" />
        {/* pocket */}
        <path d="M-80,-110 L80,-110 L100,-50 L-100,-50 Z" fill="#b81e26" opacity={0.8} />
        {/* the white question mark */}
        <g transform="translate(-6,-205) scale(1.15)">
          <path d="M-26,-30 C-26,-62 26,-66 30,-36 C34,-12 4,-6 2,14 L2,22" fill="none" stroke="#f6f6fb" strokeWidth={15} strokeLinecap="round" />
          <circle cx={2} cy={46} r={10} fill="#f6f6fb" />
        </g>
        {/* drawstrings */}
        {[-34, 34].map((dx) => <path key={dx} d={`M${dx},-290 C${dx},-250 ${dx - 4},-235 ${dx + 2},-215`} stroke="#f2f2f8" strokeWidth={6} strokeLinecap="round" fill="none" />)}
        {/* arms: hands on the blanket, grip harder on shock */}
        <path d={`M-140,-250 C-210,-200 -230,-110 ${-215 - shock * 20},-20 L${-160 - shock * 20},-10 C-170,-90 -150,-170 -110,-220 Z`} fill="url(#hoodie)" />
        <path d={`M130,-250 C200,-200 225,-110 ${215 + shock * 18},-20 L${160 + shock * 18},-10 C170,-90 150,-170 110,-220 Z`} fill="#a8141e" />
        <ellipse cx={-190 - shock * 20} cy={-8} rx={34} ry={24} fill="#2a2b38" />
        <ellipse cx={190 + shock * 18} cy={-8} rx={34} ry={24} fill="#1e1f2a" />
        {/* hood behind the neck */}
        <path d="M-110,-290 C-140,-330 -100,-360 0,-362 C100,-360 140,-330 110,-290 C60,-310 -60,-310 -110,-290 Z" fill="#a8141e" />
        {/* head */}
        <g transform={`translate(${-6 - shock * 6},${-470 - shock * 10}) rotate(${-6 + look * 6})`}>
          {/* hair back spikes */}
          {Array.from({length: 11}).map((_, i) => {
            const a = Math.PI * (0.95 + i * 0.11);
            const r1 = 150, r2 = 215 + (i % 3) * 22 + shock * 18;
            return <path key={i} d={`M${Math.cos(a - 0.14) * r1},${Math.sin(a - 0.14) * r1} L${Math.cos(a) * r2 + Math.sin(t * 1.3 + i) * 2},${Math.sin(a) * r2} L${Math.cos(a + 0.14) * r1},${Math.sin(a + 0.14) * r1} Z`} fill="#0c0c12" />;
          })}
          <circle r={165} fill="url(#head)" />
          <circle r={165} fill="url(#rim)" />
          {/* front fringe */}
          <path d="M-160,-40 C-170,-150 -60,-200 40,-190 C120,-185 170,-120 165,-40 L130,-90 L110,-30 L80,-110 L40,-50 L20,-130 L-20,-60 L-50,-130 L-80,-55 L-110,-120 L-130,-40 Z" fill="#0e0e16" />
          <path d="M-60,-170 C-20,-185 40,-188 80,-170" stroke="#3a4a7a" strokeWidth={6} fill="none" opacity={0.7} />
          {/* glowing eyes, shifted toward the window */}
          {[[-62, 10], [58, 6]].map(([ex, ey], i) => {
            const x = ex - 26 + look * -10;
            return (
              <g key={i} transform={`translate(${x},${ey}) scale(${eyeS})`}>
                <ellipse rx={95} ry={95} fill="url(#eyeGlow)" opacity={0.55 + 0.4 * shock} />
                <ellipse rx={i ? 40 : 46} ry={(i ? 54 : 60) * blink} fill="#fbfdff" />
                <ellipse cx={-10} cy={-16} rx={10} ry={8 * blink} fill="#ffffff" />
              </g>
            );
          })}
          {/* mouth: calm line → small open "o" */}
          {shock < 0.15 ? <path d={`M-40,96 C-26,${104 + 0} -6,${104} 6,96`} stroke="#0a0a10" strokeWidth={6} strokeLinecap="round" fill="none" />
            : <ellipse cx={-22} cy={102} rx={12 + 10 * shock} ry={14 + 16 * shock} fill="#0a0a10" />}
          {shock > 0.5 && <path d="M130,-40 C140,-20 140,0 128,8 C118,0 120,-20 130,-40 Z" fill="#8ac4ff" opacity={0.85} transform={`translate(0,${((t * 40) % 50)})`} />}
        </g>
      </g>
    </g>
  );
};

export const Moonless: React.FC = () => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = f / fps;
  const shock = ease(prog(t, 4.3, 4.75));
  const look = t < 2.6 ? 0 : t < 4.2 ? Math.sin((t - 2.6) * 4) * 0.8 : lerp(Math.sin(1.6 * 4) * 0.8, 0, prog(t, 4.2, 4.5));
  const z = lerp(1.0, 1.06, ease(prog(t, 0, 4.2))) + 0.06 * ease(prog(t, 4.3, 4.7)) - 0.02 * ease(prog(t, 5, 9));
  const cx = lerp(960, 1000, ease(prog(t, 0, 4.2))) + 60 * ease(prog(t, 4.3, 4.7)) - 120 * ease(prog(t, 5.5, 9));
  const cy = lerp(540, 520, ease(prog(t, 0, 9)));
  const punch = t > 4.3 && t < 4.9 ? Math.sin((t - 4.3) * 40) * 4 * (1 - prog(t, 4.3, 4.9)) : 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#04060f'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <Defs />
        <g transform={`translate(${W / 2 + punch},${H / 2}) scale(${z}) translate(${-cx},${-cy})`}>
          <Room t={t} />
          <Bed />
          <Kid t={t} shock={shock} look={look} breathe={Math.sin(t * 1.6)} shiver={shock * (t > 5 ? 0.6 : 1)} />
          {/* cool rim light spill on the kid from the window */}
          <path d="M1000,200 L1500,200 L1400,1000 L1000,1000 Z" fill="#7ab0ff" opacity={0.05 + 0.04 * shock} filter="url(#blur20)" />
        </g>
        <rect x={0} y={0} width={W} height={H} fill="url(#vig)" />
        <rect x={0} y={0} width={W} height={H} fill="#000" opacity={1 - prog(t, 0, 0.8)} />
      </svg>
    </AbsoluteFill>
  );
};
