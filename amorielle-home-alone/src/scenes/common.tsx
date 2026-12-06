import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {EnvDefs} from '../components/Env';
import {Stage, Vignette} from '../components/FX';
import {HomeDefs} from '../components/Home';
import {CAST, Look} from '../components/Person';

export const Scene: React.FC<{children: React.ReactNode; overlay?: React.ReactNode; bg?: string; toCam?: boolean}> = ({children, overlay, bg = '#f6e2cc', toCam}) => (
  <AbsoluteFill>
    <Stage bg={bg}>
      <EnvDefs />
      <HomeDefs />
      {children}
    </Stage>
    {/* "talking to viewers" look: a little desaturated with a soft vignette */}
    {toCam && <AbsoluteFill style={{backdropFilter: 'saturate(0.55) brightness(1.03)', pointerEvents: 'none'}} />}
    {toCam && <Vignette strength={0.45} color="40,20,60" />}
    {overlay}
  </AbsoluteFill>
);

export const faceY = (y: number, s: number, look?: Look) => y - 800 * s * (look?.height ?? 1);
export const C = CAST;

/** Lines where Noah talks straight to the viewers (BOY – TO VIEWERS). */
export const TO_CAM = new Set(['h01', 'h03', 'a01', 'a02', 'a04', 'b03', 'b08', 'c03', 'c07', 'd01', 'd07', 'e02', 'f06', 'g03', 'g12', 'p05', 'p06', 'o01', 'o02', 'o03']);

/** World position of a character's hand (mirrors Person.tsx limb maths). */
export const hand = (x: number, y: number, s: number, a: number, e: number, side: 'L' | 'R', hgt = 1) => {
  const sx = side === 'L' ? -1 : 1;
  const r1 = (a * Math.PI) / 180;
  const ex = 104 + 150 * Math.sin(r1);
  const ey = -646 + 150 * Math.cos(r1);
  const r2 = ((a - e) * Math.PI) / 180;
  const hx = ex + 158 * Math.sin(r2);
  const hy = ey + 158 * Math.cos(r2);
  return {x: x + sx * hx * s, y: y + hy * s * hgt};
};

/** White extinguisher powder / flour / red foam splats covering a character. */
export const Splat: React.FC<{x: number; y: number; s: number; amt: number; color?: string; seed?: string}> = ({x, y, s, amt, color = '#ffffff', seed = 'sp'}) => {
  if (amt <= 0) return null;
  return (
    <g opacity={amt}>
      {new Array(22).fill(0).map((_, i) => {
        const px = x + (random(`${seed}x${i}`) - 0.5) * 300 * s;
        const py = y - random(`${seed}y${i}`) * 980 * s;
        const r = (26 + random(`${seed}r${i}`) * 40) * s;
        return <circle key={i} cx={px} cy={py} r={r} fill={color} opacity={0.85} />;
      })}
    </g>
  );
};

/** Floating hearts rising from a point. */
export const Hearts: React.FC<{x: number; y: number; n?: number; on: boolean}> = ({x, y, n = 6, on}) => {
  const f = useCurrentFrame();
  if (!on) return null;
  return (
    <g>
      {new Array(n).fill(0).map((_, i) => {
        const p = ((f * 0.012 + i / n) % 1);
        return <path key={i} transform={`translate(${x + Math.sin(p * 6 + i) * 60} ${y - p * 300}) scale(${0.8 + (i % 3) * 0.3})`} opacity={Math.sin(p * Math.PI)} d="M0 10 C-30 -14 -14 -40 0 -22 C14 -40 30 -14 0 10 Z" fill="#ff6fae" stroke="#1a1220" strokeWidth={3} />;
      })}
    </g>
  );
};
