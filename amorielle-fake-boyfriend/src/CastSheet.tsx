import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CAST, extra, Person, Expr} from './components/Person';

/** Character reference sheet: the six leads, outfit variants and expressions. */
export const CastSheet: React.FC = () => {
  const f = useCurrentFrame();
  const leads: [string, Expr][] = [
    ['noah', 'nervous'],
    ['emma', 'smile'],
    ['jake', 'smug'],
    ['mia', 'happy'],
    ['daniel', 'smug'],
    ['olivia', 'neutral'],
    ['noahSuit', 'blush'],
    ['emmaDress', 'love'],
  ];
  const exprs: Expr[] = ['neutral', 'smile', 'happy', 'laugh', 'shocked', 'nervous', 'blush', 'sad', 'angry', 'smug', 'determined', 'love', 'curious', 'teary'];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#fff4fa, #ffe0ef)'}}>
      <svg width={1920} height={1080} viewBox="0 0 1920 1080">
        {leads.map(([k, e], i) => (
          <Person key={k} look={CAST[k]} x={130 + i * 235} y={640} s={0.5} expr={e} frame={f} seed={i} blush={e === 'blush' ? 1 : 0} armR={i === 1 ? 'wave' : i === 3 ? 'hips' : 'rest'} />
        ))}
        {exprs.map((e, i) => (
          <Person key={e} look={i % 2 ? CAST.emma : CAST.noah} x={70 + i * 135} y={1340} s={0.42} bust expr={e} frame={f} seed={i} blush={e === 'blush' || e === 'love' ? 1 : 0} tears={e === 'teary' ? 1 : 0} talk={e === 'laugh' ? 0.6 : 0} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <Person key={`x${i}`} look={extra(i + 3, false, 'student')} x={1540 + i * 70} y={1000} s={0.18} frame={f} seed={i} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};
