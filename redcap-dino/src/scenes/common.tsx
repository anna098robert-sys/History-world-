import React from 'react';
import {AbsoluteFill} from 'remotion';
import {DinoDefs} from '../components/Dinos';
import {Stage} from '../components/FX';
import {WorldDefs} from '../components/World';

export const Scene: React.FC<{children: React.ReactNode; overlay?: React.ReactNode; bg?: string}> = ({children, overlay, bg = '#a8d4e8'}) => (
  <AbsoluteFill>
    <Stage bg={bg}>
      <WorldDefs />
      <DinoDefs />
      {children}
    </Stage>
    {overlay}
  </AbsoluteFill>
);

/** Head centre of the doodle hero standing at (x, y) with scale s. */
export const headY = (y: number, s: number) => y - 340 * s;

/** Hand position of the doodle hero (front arm = 'R', back arm = 'L'). */
export const heroHand = (x: number, y: number, s: number, facing: 1 | -1, angleDeg: number, arm: 'L' | 'R') => {
  const a = (angleDeg * Math.PI) / 180;
  const sx = arm === 'L' ? -34 : 34;
  return {x: x + facing * s * (sx - 104 * Math.sin(a)), y: y + s * (-238 + 104 * Math.cos(a))};
};

/** A small fern frond held in the hero's hand (for Spike). */
export const Frond: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-30)`}>
    <path d="M0 0 Q-6 -60 0 -110" stroke="#2a6a2a" strokeWidth={6} fill="none" />
    {new Array(6).fill(0).map((_, k) => (
      <g key={k}>
        <ellipse cx={-10} cy={-16 - k * 16} rx={14 - k} ry={5} fill="#3a8a3a" transform={`rotate(-30 -10 ${-16 - k * 16})`} />
        <ellipse cx={10} cy={-16 - k * 16} rx={14 - k} ry={5} fill="#3a8a3a" transform={`rotate(30 10 ${-16 - k * 16})`} />
      </g>
    ))}
  </g>
);

export const Bottle: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-22} y={-90} width={44} height={100} rx={12} fill="rgba(160,210,255,0.8)" stroke="#14100c" strokeWidth={4} />
    <rect x={-12} y={-108} width={24} height={20} rx={4} fill="#e8302a" stroke="#14100c" strokeWidth={3} />
  </g>
);
