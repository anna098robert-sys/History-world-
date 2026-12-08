import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {CAST, Person} from './components/Person';

export const CastCheck: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#2a1a4a'}}>
      <svg width={1920} height={1080}>
        <Person look={CAST.noahRef} x={420} y={1000} s={0.95} expr="blush" blush={1} turn={0.4} lookX={0.7} armR="chin" frame={f} seed={1} />
        <Person look={CAST.emmaRef} x={1500} y={1000} s={0.95} expr="smile" blush={0.8} turn={-0.4} lookX={-0.7} armL="chin" frame={f} seed={2} />
      </svg>
      <Img src={staticFile('ref.jpg')} style={{position: 'absolute', left: 660, top: 280, width: 600}} />
    </AbsoluteFill>
  );
};
