import React from 'react';
import {Composition} from 'remotion';
import {Amorielle} from './Amorielle';
import {CastCheck} from './CastCheck';
import timeline from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <>
  <Composition id="CastCheck" component={CastCheck} durationInFrames={30} fps={30} width={1920} height={1080} />
  <Composition id="Amorielle" component={Amorielle} durationInFrames={Math.round(timeline.durationSec * timeline.fps)} fps={timeline.fps} width={1920} height={1080} />
  </>
);
