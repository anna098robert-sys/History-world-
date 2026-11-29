import React from 'react';
import {Composition} from 'remotion';
import {Pompeii} from './Video';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="Pompeii" component={Pompeii} durationInFrames={timeline.frames} fps={timeline.fps} width={1920} height={1080} />
);
