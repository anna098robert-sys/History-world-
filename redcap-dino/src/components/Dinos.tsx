import React from 'react';
import {random} from 'remotion';

/**
 * Cinematic dinosaurs (side view, facing right; use flip to face left).
 * Late Cretaceous, Hell Creek (66 Ma): Tyrannosaurus, Triceratops, a feathered
 * dromaeosaur ("raptor"), Edmontosaurus and the giant pterosaur Quetzalcoatlus.
 * Shaded with gradients, scale texture and eye catch-lights for a more
 * realistic look next to the minimalist doodle hero.
 */
const INK = '#14100c';

export const DinoDefs: React.FC = () => (
  <defs>
    <linearGradient id="rexSkin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#3e3426" />
      <stop offset="45%" stopColor="#6a5a3c" />
      <stop offset="100%" stopColor="#b8a07a" />
    </linearGradient>
    <linearGradient id="trikeSkin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#4a5a3a" />
      <stop offset="55%" stopColor="#7a8a58" />
      <stop offset="100%" stopColor="#c8bf90" />
    </linearGradient>
    <linearGradient id="frill" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stopColor="#c8702a" />
      <stop offset="60%" stopColor="#8a3a1e" />
      <stop offset="100%" stopColor="#4a2414" />
    </linearGradient>
    <linearGradient id="raptorSkin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#3a2a22" />
      <stop offset="60%" stopColor="#7a5236" />
      <stop offset="100%" stopColor="#d0b08a" />
    </linearGradient>
    <linearGradient id="edmoSkin" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#5a5a6a" />
      <stop offset="100%" stopColor="#a8a8a0" />
    </linearGradient>
    <linearGradient id="pteroWing" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0%" stopColor="#6a4a3a" />
      <stop offset="100%" stopColor="#c89a7a" />
    </linearGradient>
    <radialGradient id="eyeAmber">
      <stop offset="0%" stopColor="#ffe08a" />
      <stop offset="70%" stopColor="#d88a1a" />
      <stop offset="100%" stopColor="#5a2a08" />
    </radialGradient>
  </defs>
);

const Scales: React.FC<{seed: string; x: number; y: number; w: number; h: number; n?: number; color?: string}> = ({seed, x, y, w, h, n = 40, color = 'rgba(0,0,0,0.18)'}) => (
  <g>
    {new Array(n).fill(0).map((_, i) => (
      <ellipse key={i} cx={x + random(`${seed}x${i}`) * w} cy={y + random(`${seed}y${i}`) * h} rx={4 + random(`${seed}r${i}`) * 8} ry={3 + random(`${seed}r${i}`) * 5} fill={color} />
    ))}
  </g>
);

const Eye: React.FC<{x: number; y: number; r: number; blink?: number; angry?: boolean}> = ({x, y, r, blink = 0, angry}) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * Math.max(0.1, 1 - blink)} fill="url(#eyeAmber)" stroke={INK} strokeWidth={3} />
    <ellipse cx={x + r * 0.1} cy={y} rx={r * 0.22} ry={r * 0.8 * Math.max(0.1, 1 - blink)} fill={INK} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill="#ffffff" opacity={blink > 0.5 ? 0 : 0.9} />
    {angry && <path d={`M${x - r * 1.6} ${y - r * 1.6} L${x + r * 1.4} ${y - r * 0.9}`} stroke={INK} strokeWidth={r * 0.6} strokeLinecap="round" />}
  </g>
);

const autoBlink = (f: number, seed: number) => {
  const p = (f + seed * 41) % 140;
  return p < 3 ? 1 : 0;
};

/* =============================================================== T. REX */
export const TRex: React.FC<{
  x: number;
  y: number; // ground under the feet
  s?: number;
  flip?: boolean;
  frame: number;
  walk?: number; // phase; undefined = standing
  jaw?: number; // 0 closed .. 1 roaring
  head?: number; // head pitch degrees (+ down)
  lunge?: number; // body lean forward 0..1
  angry?: boolean;
}> = ({x, y, s = 1, flip, frame: f, walk, jaw = 0, head = 0, lunge = 0, angry}) => {
  const w = walk !== undefined;
  const sw = w ? Math.sin(walk!) : 0;
  const bob = w ? Math.abs(Math.cos(walk!)) * 24 : 0;
  const breathe = Math.sin(f * 0.06) * 6;
  const tail = Math.sin(f * 0.05) * 6 + sw * 6;
  const leg = (back: boolean) => {
    const a = (back ? -1 : 1) * sw * 26;
    return (
      <g transform={`translate(${back ? 40 : 110} -560) rotate(${a})`} opacity={back ? 0.85 : 1}>
        <path d="M-80 0 Q-110 140 -40 220 L40 220 Q90 120 70 0 Z" fill={back ? '#4a3e2c' : 'url(#rexSkin)'} stroke={INK} strokeWidth={6} />
        <g transform="translate(-10 210) rotate(14)">
          <path d="M-36 0 L-60 230 L-20 240 L30 10 Z" fill={back ? '#4a3e2c' : '#5a4c34'} stroke={INK} strokeWidth={6} />
          <path d="M-70 230 L60 230 L90 262 L-80 262 Z" fill={back ? '#3a3022' : '#4a3e2c'} stroke={INK} strokeWidth={6} />
          {[-40, 10, 60].map((c) => <path key={c} d={`M${c + 20} 262 l14 0 l-6 14 Z`} fill="#e8dcc0" stroke={INK} strokeWidth={3} />)}
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      <ellipse cx={60} cy={10} rx={520} ry={44} fill="rgba(0,0,0,0.3)" />
      <g transform={`rotate(${lunge * 8} 100 -560)`}>
        {leg(true)}
        {/* tail */}
        <path d={`M-160 -700 Q-560 ${-720 + tail * 3} -900 ${-640 + tail * 8} Q-560 ${-560 + tail * 2} -160 -520 Z`} fill="url(#rexSkin)" stroke={INK} strokeWidth={7} />
        {/* body */}
        <path d={`M-200 -720 Q0 ${-860 - breathe} 260 -780 Q360 -720 340 -600 Q300 -470 120 -440 Q-120 -440 -200 -520 Z`} fill="url(#rexSkin)" stroke={INK} strokeWidth={7} />
        <Scales seed="rexb" x={-180} y={-800} w={500} h={260} n={60} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-120 + i * 90} -800 q20 40 0 80`} stroke="rgba(30,20,10,0.35)" strokeWidth={10} fill="none" />)}
        {/* tiny arm */}
        <g transform={`translate(300 -600) rotate(${20 + Math.sin(f * 0.1) * 6})`}>
          <path d="M0 0 Q40 30 30 80 L16 84 Q14 40 -8 16 Z" fill="#5a4c34" stroke={INK} strokeWidth={5} />
          <path d="M30 80 l10 14 M22 84 l4 16" stroke="#e8dcc0" strokeWidth={5} strokeLinecap="round" />
        </g>
        {leg(false)}
        {/* neck + head */}
        <g transform={`translate(330 -740) rotate(${head + lunge * 6})`}>
          <path d="M-60 -40 Q40 -90 120 -60 L130 60 Q40 90 -40 60 Z" fill="url(#rexSkin)" stroke={INK} strokeWidth={7} />
          <g transform="translate(100 -40)">
            {/* lower jaw */}
            <g transform={`rotate(${jaw * 32} 0 70)`}>
              <path d="M0 70 L360 100 Q380 120 360 140 L20 150 Q-20 120 0 70 Z" fill="#7a6648" stroke={INK} strokeWidth={7} />
              {new Array(9).fill(0).map((_, i) => <path key={i} d={`M${60 + i * 34} 100 l10 -${18 + (i % 2) * 6} l10 ${18 + (i % 2) * 6} Z`} fill="#f2ead0" stroke={INK} strokeWidth={2} />)}
              {jaw > 0.2 && <path d="M30 100 Q200 120 340 104" stroke="#8a2a2a" strokeWidth={20} fill="none" opacity={0.9} />}
            </g>
            {/* skull */}
            <path d="M-20 -10 Q60 -110 260 -90 Q380 -70 400 30 Q404 70 380 90 L10 90 Q-40 50 -20 -10 Z" fill="url(#rexSkin)" stroke={INK} strokeWidth={7} />
            <Scales seed="rexh" x={20} y={-80} w={340} h={150} n={30} />
            {new Array(10).fill(0).map((_, i) => <path key={i} d={`M${50 + i * 34} 88 l10 ${22 + (i % 2) * 8} l10 -${22 + (i % 2) * 8} Z`} fill="#f2ead0" stroke={INK} strokeWidth={2} />)}
            {/* brow ridge + eye + nostril */}
            <path d="M120 -60 Q170 -100 220 -66" stroke="#3a2e1e" strokeWidth={16} fill="none" strokeLinecap="round" />
            <Eye x={170} y={-30} r={20} blink={autoBlink(f, 3)} angry={angry} />
            <ellipse cx={360} cy={-20} rx={16} ry={9} fill={INK} />
            {jaw > 0.4 && <path d="M380 40 q40 -10 60 -40 M380 60 q50 0 80 -20" stroke="rgba(255,255,255,0.5)" strokeWidth={4} fill="none" />}
          </g>
        </g>
      </g>
    </g>
  );
};

/* =============================================================== TRICERATOPS */
export const Triceratops: React.FC<{x: number; y: number; s?: number; flip?: boolean; frame: number; walk?: number; head?: number; baby?: boolean; charge?: number}> = ({x, y, s = 1, flip, frame: f, walk, head = 0, baby, charge = 0}) => {
  const w = walk !== undefined;
  const sw = w ? Math.sin(walk!) : 0;
  const bob = w ? Math.abs(Math.cos(walk!)) * 12 : 0;
  const breathe = Math.sin(f * 0.07) * 4;
  const horn = baby ? 0.35 : 1;
  const leg = (lx: number, ph: number, back: boolean) => (
    <g transform={`translate(${lx} -260) rotate(${sw * 18 * ph})`} opacity={back ? 0.85 : 1}>
      <rect x={-50} y={0} width={100} height={250} rx={40} fill={back ? '#4a5636' : 'url(#trikeSkin)'} stroke={INK} strokeWidth={6} />
      <path d="M-60 230 L60 230 L70 262 L-70 262 Z" fill={back ? '#3a4428' : '#4a5636'} stroke={INK} strokeWidth={6} />
      {[-40, 0, 40].map((c) => <ellipse key={c} cx={c} cy={262} rx={14} ry={7} fill="#e8dcc0" stroke={INK} strokeWidth={2} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      <ellipse cx={40} cy={8} rx={460} ry={36} fill="rgba(0,0,0,0.3)" />
      <g transform={`rotate(${charge * -4} 200 -300)`}>
        {leg(-220, -1, true)}
        {leg(180, 1, true)}
        {/* tail */}
        <path d={`M-300 -420 Q-520 ${-380 + Math.sin(f * 0.05) * 10} -600 -300 Q-480 -320 -300 -300 Z`} fill="url(#trikeSkin)" stroke={INK} strokeWidth={6} />
        {/* body */}
        <path d={`M-340 -380 Q-200 ${-600 - breathe} 120 -580 Q320 -540 340 -380 Q300 -250 0 -240 Q-280 -240 -340 -380 Z`} fill="url(#trikeSkin)" stroke={INK} strokeWidth={7} />
        <Scales seed={`tb${baby ? 'b' : 'a'}`} x={-300} y={-560} w={600} h={300} n={70} />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${-240 + i * 90} -560 q16 36 0 70`} stroke="rgba(30,40,20,0.3)" strokeWidth={9} fill="none" />)}
        {leg(-180, 1, false)}
        {leg(220, -1, false)}
        {/* head with frill + three horns + beak */}
        <g transform={`translate(330 -440) rotate(${head + charge * 14})`}>
          <path d="M-60 -220 Q-40 -320 60 -300 Q160 -260 140 -60 Q60 20 -40 -20 Q-110 -110 -60 -220 Z" fill="url(#frill)" stroke={INK} strokeWidth={7} />
          {new Array(9).fill(0).map((_, i) => {
            const a = -2.4 + i * 0.32;
            return <path key={i} d={`M${40 + Math.cos(a) * 150} ${-140 + Math.sin(a) * 150} l14 -10 l4 16 Z`} fill="#e8dcc0" stroke={INK} strokeWidth={3} />;
          })}
          <path d="M10 -160 Q160 -170 230 -60 Q250 0 210 30 L60 40 Q0 -20 10 -160 Z" fill="url(#trikeSkin)" stroke={INK} strokeWidth={7} />
          <path d="M210 -20 Q270 0 250 50 Q220 40 200 30 Z" fill="#3a3428" stroke={INK} strokeWidth={5} />
          {/* brow horns */}
          <path d={`M110 -130 Q${140 + 120 * horn} ${-210 - 80 * horn} ${180 + 200 * horn} ${-200 - 110 * horn} Q${150 + 100 * horn} ${-150 - 30 * horn} 140 -110 Z`} fill="#efe4c8" stroke={INK} strokeWidth={5} />
          <path d={`M80 -140 Q${100 + 90 * horn} ${-230 - 60 * horn} ${130 + 160 * horn} ${-230 - 90 * horn} Q${110 + 80 * horn} ${-170 - 20 * horn} 100 -120 Z`} fill="#e0d4b4" stroke={INK} strokeWidth={5} opacity={0.9} />
          {/* nose horn */}
          <path d={`M200 -60 Q${215 + 10 * horn} ${-110 - 20 * horn} ${230 + 14 * horn} ${-120 - 30 * horn} Q230 -70 220 -50 Z`} fill="#efe4c8" stroke={INK} strokeWidth={4} />
          <Eye x={120} y={-80} r={baby ? 20 : 14} blink={autoBlink(f, baby ? 7 : 5)} />
          {baby && <path d="M190 20 Q205 34 222 22" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />}
        </g>
      </g>
    </g>
  );
};

/* =============================================================== RAPTOR (feathered dromaeosaur) */
export const Raptor: React.FC<{x: number; y: number; s?: number; flip?: boolean; frame: number; run?: number; hiss?: number; head?: number}> = ({x, y, s = 1, flip, frame: f, run, hiss = 0, head = 0}) => {
  const r = run !== undefined;
  const sw = r ? Math.sin(run!) : 0;
  const bob = r ? Math.abs(Math.cos(run!)) * 20 : 0;
  const leg = (back: boolean, ph: number) => (
    <g transform={`translate(20 -230) rotate(${sw * 40 * ph})`} opacity={back ? 0.8 : 1}>
      <path d="M-30 0 Q-40 80 0 120 L30 120 Q40 60 30 0 Z" fill={back ? '#5a3e2a' : 'url(#raptorSkin)'} stroke={INK} strokeWidth={5} />
      <path d="M0 116 L-20 220 L10 222 L30 120 Z" fill="#5a3e2a" stroke={INK} strokeWidth={5} />
      <path d="M-30 220 L50 220 L60 236 L-36 236 Z" fill="#3a2a1e" stroke={INK} strokeWidth={4} />
      <path d="M0 214 q-6 -24 12 -34" stroke="#f2ead0" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - bob * s}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      <ellipse cx={20} cy={6} rx={220} ry={20} fill="rgba(0,0,0,0.28)" />
      {leg(true, -1)}
      {/* feathered tail */}
      <path d={`M-60 -310 Q-280 ${-330 + Math.sin(f * 0.3) * 20} -400 ${-300 + Math.sin(f * 0.3) * 30} Q-280 -260 -60 -250 Z`} fill="url(#raptorSkin)" stroke={INK} strokeWidth={5} />
      {new Array(6).fill(0).map((_, i) => <path key={i} d={`M${-150 - i * 40} ${-300 + Math.sin(f * 0.3) * 10 * (i / 6)} l-40 ${(i % 2 ? -1 : 1) * 20} l30 6 Z`} fill="#3a2a22" />)}
      {/* body */}
      <path d="M-80 -320 Q20 -380 120 -340 Q160 -280 100 -230 Q0 -210 -80 -250 Z" fill="url(#raptorSkin)" stroke={INK} strokeWidth={6} />
      {/* feather stripes */}
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-40 + i * 40} -350 q10 30 0 60`} stroke="#2a1e18" strokeWidth={7} fill="none" />)}
      {/* feathered arm / wing */}
      <g transform={`translate(80 -300) rotate(${30 + sw * 30})`}>
        <path d="M0 0 L30 90 L-50 110 Z" fill="#3a2a22" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => <path key={i} d={`M${-10 - i * 14} ${100 + i * 4} l-20 30`} stroke="#3a2a22" strokeWidth={7} strokeLinecap="round" />)}
      </g>
      {leg(false, 1)}
      {/* neck + head */}
      <g transform={`translate(110 -340) rotate(${head - 10 + sw * 4})`}>
        <path d="M-20 0 Q20 -80 70 -100 L90 -60 Q40 -40 20 20 Z" fill="url(#raptorSkin)" stroke={INK} strokeWidth={5} />
        <g transform="translate(70 -100)">
          <g transform={`rotate(${hiss * 26} 0 14)`}>
            <path d="M0 14 L130 20 L120 36 L10 34 Z" fill="#7a5236" stroke={INK} strokeWidth={5} />
            {new Array(5).fill(0).map((_, i) => <path key={i} d={`M${24 + i * 20} 22 l5 -10 l5 10 Z`} fill="#f2ead0" />)}
          </g>
          <path d="M-20 -20 Q40 -50 130 -10 L140 16 L0 20 Q-30 0 -20 -20 Z" fill="url(#raptorSkin)" stroke={INK} strokeWidth={5} />
          {new Array(5).fill(0).map((_, i) => <path key={i} d={`M${24 + i * 22} 16 l5 12 l5 -12 Z`} fill="#f2ead0" />)}
          <Eye x={30} y={-14} r={10} blink={autoBlink(f, 11)} angry />
          {/* head crest feathers */}
          {[0, 1, 2].map((i) => <path key={i} d={`M${-10 - i * 10} -20 l-30 ${-14 - i * 6}`} stroke="#2a1e18" strokeWidth={6} strokeLinecap="round" />)}
        </g>
      </g>
    </g>
  );
};

/* =============================================================== EDMONTOSAURUS (background herd) */
export const Edmontosaurus: React.FC<{x: number; y: number; s?: number; flip?: boolean; frame: number; walk?: number; graze?: number}> = ({x, y, s = 1, flip, frame: f, walk, graze = 0}) => {
  const sw = walk !== undefined ? Math.sin(walk) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      <ellipse cx={0} cy={6} rx={360} ry={26} fill="rgba(0,0,0,0.25)" />
      {[-1, 1].map((k) => (
        <g key={k} transform={`translate(${k * 40} -280) rotate(${sw * 20 * k})`}>
          <path d="M-40 0 Q-60 150 -10 280 L30 280 Q50 140 40 0 Z" fill={k < 0 ? '#5a5a62' : 'url(#edmoSkin)'} stroke={INK} strokeWidth={5} />
        </g>
      ))}
      <path d={`M-160 -420 Q-460 ${-420 + Math.sin(f * 0.04) * 10} -560 -340 Q-440 -320 -160 -300 Z`} fill="url(#edmoSkin)" stroke={INK} strokeWidth={6} />
      <path d="M-200 -380 Q0 -520 200 -420 Q240 -320 120 -280 Q-80 -260 -200 -320 Z" fill="url(#edmoSkin)" stroke={INK} strokeWidth={6} />
      <g transform={`translate(180 -400) rotate(${graze * 50})`}>
        <path d="M0 0 Q60 -60 120 -80 L140 -40 Q80 -10 40 40 Z" fill="url(#edmoSkin)" stroke={INK} strokeWidth={5} />
        <path d="M110 -100 Q200 -110 250 -70 Q260 -40 230 -40 L130 -40 Z" fill="url(#edmoSkin)" stroke={INK} strokeWidth={5} />
        <path d="M200 -60 Q250 -64 262 -50 L230 -40 Z" fill="#8a7a5a" />
        <circle cx={150} cy={-84} r={7} fill={INK} />
      </g>
    </g>
  );
};

/* =============================================================== QUETZALCOATLUS (flying) */
export const Quetzalcoatlus: React.FC<{x: number; y: number; s?: number; flip?: boolean; frame: number}> = ({x, y, s = 1, flip, frame: f}) => {
  const flap = Math.sin(f * 0.18);
  return (
    <g transform={`translate(${x} ${y}) scale(${s * (flip ? -1 : 1)} ${s})`}>
      {/* far wing */}
      <path d={`M0 0 Q-260 ${-140 - flap * 160} -560 ${-40 - flap * 220} Q-300 ${40 - flap * 40} 0 40 Z`} fill="#6a4a3a" stroke={INK} strokeWidth={5} opacity={0.75} />
      {/* body */}
      <ellipse cx={0} cy={20} rx={90} ry={34} fill="url(#pteroWing)" stroke={INK} strokeWidth={5} />
      {/* long neck + giant head with crest and beak */}
      <path d="M70 0 Q160 -60 240 -80" stroke="#c89a7a" strokeWidth={26} fill="none" strokeLinecap="round" />
      <path d="M70 0 Q160 -60 240 -80" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
      <g transform="translate(240 -80)">
        <path d="M-30 -10 Q0 -80 40 -60 Q20 -20 10 0 Z" fill="#c8402a" stroke={INK} strokeWidth={4} />
        <path d="M-20 -10 L240 10 L-10 20 Z" fill="#e8d4b4" stroke={INK} strokeWidth={4} />
        <circle cx={6} cy={-2} r={6} fill={INK} />
      </g>
      {/* near wing */}
      <path d={`M0 10 Q260 ${-120 - flap * 180} 580 ${-20 - flap * 240} Q300 ${60 - flap * 50} 0 50 Z`} fill="url(#pteroWing)" stroke={INK} strokeWidth={5} />
      <path d={`M0 20 L${560} ${-20 - flap * 240}`} stroke="rgba(40,20,10,0.3)" strokeWidth={4} />
    </g>
  );
};
