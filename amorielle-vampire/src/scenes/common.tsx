import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EnvDefs} from '../components/Env';
import {Stage} from '../components/FX';
import {CAST, Look} from '../components/Person';
import {VDefs} from '../components/VEnv';

export const Scene: React.FC<{children: React.ReactNode; overlay?: React.ReactNode; bg?: string}> = ({children, overlay, bg = '#0c0a1e'}) => (
  <AbsoluteFill>
    <Stage bg={bg}>
      <EnvDefs />
      <VDefs />
      {children}
    </Stage>
    {overlay}
  </AbsoluteFill>
);

export const faceY = (y: number, s: number, look?: Look) => y - 800 * s * (look?.height ?? 1);
export const C = CAST;

/** Noah's great-grandfather in 1926: same family face, period sweater (only in the sepia photo/flashback). */
export const GRANDPA_1926: Look = {...CAST.noah, top: 'sweater', topColor: '#8a6a4a', bottomColor: '#4a3a2a'};
/** Emma in 1926 (same design, period-coloured hoodie stays pink — she never changes). */
export const EMMA_1926: Look = CAST.emma;

export const MemoryFrame: React.FC<{o: number; children: React.ReactNode}> = ({o, children}) => (
  <g opacity={o}>
    <defs>
      <filter id="sepia">
        <feColorMatrix type="matrix" values="0.45 0.6 0.2 0 0.06  0.38 0.55 0.18 0 0.04  0.3 0.45 0.15 0 0.02  0 0 0 1 0" />
      </filter>
    </defs>
    <g filter="url(#sepia)">{children}</g>
  </g>
);

/** Mia's shadow (a silhouette with a ponytail and red eyes) used as a hidden clue. */
export const MiaShadow: React.FC<{x: number; y: number; s?: number; o?: number; eyes?: number}> = ({x, y, s = 1, o = 0.6, eyes = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M-90 0 L-70 -380 Q0 -420 70 -380 L90 0 Z" fill="#05030a" />
    <circle cx={0} cy={-520} r={130} fill="#05030a" />
    <path d="M60 -600 Q190 -620 210 -480 Q220 -360 160 -260 Q130 -380 110 -460 Z" fill="#05030a" />
    {eyes > 0 && (
      <g opacity={eyes}>
        <circle cx={-46} cy={-520} r={14} fill="#ff2a40" />
        <circle cx={46} cy={-520} r={14} fill="#ff2a40" />
        <circle cx={-46} cy={-520} r={40} fill="url(#redGlow)" />
        <circle cx={46} cy={-520} r={40} fill="url(#redGlow)" />
        <path d="M-50 -440 Q0 -400 50 -440" stroke="#ff2a40" strokeWidth={6} fill="none" />
      </g>
    )}
  </g>
);
