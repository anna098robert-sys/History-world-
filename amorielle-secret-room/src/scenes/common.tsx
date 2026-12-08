import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {EnvDefs} from '../components/Env';
import {Stage, Vignette} from '../components/FX';
import {HomeDefs} from '../components/Home';
import {SchoolDefs} from '../components/SchoolEnv';
import {CAST, Look} from '../components/Person';

export const Scene: React.FC<{children: React.ReactNode; overlay?: React.ReactNode; bg?: string; tint?: string}> = ({children, overlay, bg = '#f6e2cc', tint}) => (
  <AbsoluteFill>
    <Stage bg={bg}>
      <EnvDefs />
      <HomeDefs />
      <SchoolDefs />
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

