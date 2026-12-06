import React from 'react';
import {Composition} from 'remotion';
import {RedCap} from './RedCap';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="RedCap" component={RedCap} durationInFrames={Math.round(timeline.durationSec * timeline.fps)} fps={timeline.fps} width={1920} height={1080} />
);
