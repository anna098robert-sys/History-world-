import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

/** AMORIELLE end card: heart iris transition + logo + tagline. */
export const LogoCard: React.FC<{t: number}> = ({t}) => {
  const f = useCurrentFrame();
  const heart = interpolate(t, [0, 0.9], [0, 34], {extrapolateRight: 'clamp'});
  const logo = interpolate(t, [0.6, 1.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const tag = interpolate(t, [1.3, 1.9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <defs>
          <radialGradient id="logoBg">
            <stop offset="0%" stopColor="#ff9ac8" />
            <stop offset="100%" stopColor="#c9246e" />
          </radialGradient>
        </defs>
        <path transform={`translate(960 560) scale(${heart})`} d="M0 18 C-50 -22 -26 -64 0 -36 C26 -64 50 -22 0 18 Z" fill="url(#logoBg)" />
        {logo > 0 &&
          new Array(18).fill(0).map((_, i) => {
            const p = ((f * 0.01 + i / 18) % 1);
            return <path key={i} transform={`translate(${100 + ((i * 397) % 1720)} ${1100 - p * 1200}) scale(${0.6 + (i % 3) * 0.3})`} opacity={0.5 * logo} d="M0 10 C-30 -14 -14 -40 0 -22 C14 -40 30 -14 0 10 Z" fill="#ffffff" />;
          })}
      </svg>
      <div style={{position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', opacity: logo, transform: `scale(${0.8 + logo * 0.2})`}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 170, letterSpacing: 16, color: '#ffffff', WebkitTextStroke: '8px #8a1a4a', paintOrder: 'stroke fill', textShadow: '0 10px 30px rgba(120,0,60,0.5)'}}>
          AMORIELLE
        </div>
      </div>
      <div style={{position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', opacity: tag, fontFamily: 'GreatVibes', fontSize: 96, color: '#fff4fa', textShadow: '0 4px 16px rgba(120,0,60,0.6)'}}>
        Every Heart Has a Story.
      </div>
    </AbsoluteFill>
  );
};
