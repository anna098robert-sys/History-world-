import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EnvDefs} from '../components/Env';
import {Stage, Vignette} from '../components/FX';
import {HomeDefs} from '../components/Home';
import {LastDefs} from '../components/LastEnv';
import {CAST, Look} from '../components/Person';

export const Scene: React.FC<{children: React.ReactNode; overlay?: React.ReactNode; bg?: string; tint?: string}> = ({children, overlay, bg = '#f6e2cc', tint}) => (
  <AbsoluteFill>
    <Stage bg={bg}>
      <EnvDefs />
      <HomeDefs />
      <LastDefs />
      {children}
    </Stage>
    {tint && <AbsoluteFill style={{background: tint, mixBlendMode: 'multiply', pointerEvents: 'none'}} />}
    {overlay ?? <Vignette strength={0.3} />}
  </AbsoluteFill>
);

export const faceY = (y: number, s: number) => y - 800 * s;
/** The two leads, matched to the channel banner. */
export const N: Look = CAST.noahRef;
export const E: Look = CAST.emmaRef;
/** Rain variants: Noah gives Emma his hoodie. */
export const N_TEE: Look = {...CAST.noahRef, top: 'tee', topColor: '#f4f4f8', topColor2: '#d8d8e0'};
export const E_HOOD: Look = {...CAST.emmaRef, top: 'hoodie', topColor: '#2338c8', topColor2: '#1a2a9a'};

/** Floating hearts rising from a point. */
export const Hearts: React.FC<{x: number; y: number; n?: number; on: boolean; s?: number}> = ({x, y, n = 6, on, s = 1}) => {
  const f = useCurrentFrame();
  if (!on) return null;
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const p = (f * 0.012 + i / n) % 1;
        return <path key={i} transform={`translate(${x + Math.sin(p * 6 + i) * 60 * s} ${y - p * 300 * s}) scale(${(0.8 + (i % 3) * 0.3) * s})`} opacity={Math.sin(p * Math.PI)} d="M0 10 C-30 -14 -14 -40 0 -22 C14 -40 30 -14 0 10 Z" fill="#ff6fae" stroke="#1a1220" strokeWidth={3} />;
      })}
    </g>
  );
};

/** Steaming coffee mug. */
export const Mug: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${-20 + i * 20} -70 q ${12 * Math.sin(f * 0.1 + i)} -30 0 -60 q ${-12 * Math.sin(f * 0.1 + i)} -30 0 -60`} stroke="rgba(255,255,255,0.7)" strokeWidth={6} fill="none" opacity={0.5 + 0.4 * Math.sin(f * 0.08 + i)} />
      ))}
      <rect x={-50} y={-70} width={100} height={90} rx={14} fill="#ff8ab8" stroke="#1a1220" strokeWidth={5} />
      <path d="M50 -50 q 34 0 34 26 q 0 26 -34 26" stroke="#1a1220" strokeWidth={8} fill="none" />
      <path d="M-14 -36 C-30 -50 -22 -66 -14 -56 C-6 -66 2 -50 -14 -36 Z" fill="#ffffff" />
    </g>
  );
};

/** Cereal box held / on the floor. */
export const CerealBox: React.FC<{x: number; y: number; s?: number; rot?: number; color?: string}> = ({x, y, s = 1, rot = 0, color = '#ffd84a'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-50} y={-80} width={100} height={160} rx={6} fill={color} stroke="#1a1220" strokeWidth={5} />
    <circle cx={0} cy={-10} r={28} fill="#ffffff" opacity={0.8} />
    {[0, 1, 2, 3].map((d) => <circle key={d} cx={-18 + d * 12} cy={40} r={6} fill={['#ff4f6a', '#4ab8f0', '#7ad07a', '#ff9a4a'][d]} />)}
  </g>
);

/** Phone screen with "no signal" (icons only, no words). */
export const NoSignal: React.FC<{show: number}> = ({show}) => {
  if (show <= 0) return null;
  return (
    <g opacity={show} transform={`translate(960 560) scale(${0.85 + show * 0.15})`}>
      <rect x={-230} y={-400} width={460} height={800} rx={60} fill="#1a1a26" stroke="#0a0a10" strokeWidth={10} />
      <rect x={-200} y={-360} width={400} height={720} rx={36} fill="#2a2a46" />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-90 + i * 48} y={-60 - i * 36} width={32} height={60 + i * 36} rx={6} fill="rgba(255,255,255,0.18)" />)}
      <path d="M-100 80 L100 280 M100 80 L-100 280" stroke="#ff4f6a" strokeWidth={22} strokeLinecap="round" />
    </g>
  );
};

/** Pencil scribble "handwriting" on the paper star (kept wordless). */
export const Scribble: React.FC<{x: number; y: number; p: number; w?: number; color?: string}> = ({x, y, p, w = 340, color = '#5a2a4a'}) => {
  if (p <= 0) return null;
  const pts: string[] = [];
  const n = 60;
  for (let i = 0; i <= n * p; i++) {
    const u = i / n;
    const row = Math.floor(u * 3);
    const lu = (u * 3) % 1;
    pts.push(`${x - w / 2 + lu * w},${y + row * 46 + Math.sin(i * 1.7) * 12}`);
  }
  return <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />;
};
