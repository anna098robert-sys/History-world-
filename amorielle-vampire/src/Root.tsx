import React from 'react';
import {Composition} from 'remotion';
import {Amorielle} from './Amorielle';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="Amorielle" component={Amorielle} durationInFrames={Math.round(timeline.durationSec * timeline.fps)} fps={timeline.fps} width={1920} height={1080} />
);
