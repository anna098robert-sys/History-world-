import React from 'react';
import {AbsoluteFill} from 'remotion';
import {EnvDefs} from '../components/Env';
import {Stage} from '../components/FX';
import {CAST, Look} from '../components/Person';

export const Scene: React.FC<{children: React.ReactNode; overlay?: React.ReactNode; bg?: string}> = ({children, overlay, bg = '#ffe9f2'}) => (
  <AbsoluteFill>
    <Stage bg={bg}>
      <EnvDefs />
      {children}
    </Stage>
    {overlay}
  </AbsoluteFill>
);

/** Face centre in world space for a character standing at (x, y) with scale s. */
export const faceY = (y: number, s: number, look?: Look) => y - 800 * s * (look?.height ?? 1);

export const C = CAST;

/** Comedy outfits for the try-on montage (Noah's face/hair never change). */
export const NOAH_TRY1: Look = {...CAST.noah, top: 'sweater', topColor: '#ffd84a', topColor2: '#ffb020', bottomColor: '#ff7a3a'};
export const NOAH_TRY2: Look = {...CAST.noah, top: 'tee', topColor: '#7ad07a', bottom: 'pants', bottomColor: '#ff6fae'};

/** Sepia "memory / imagination" frame used for flashbacks. */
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
