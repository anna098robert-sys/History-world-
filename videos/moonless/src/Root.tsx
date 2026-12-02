import React from 'react';
import {Composition} from 'remotion';
import {Moonless} from './Scene';
export const Root: React.FC = () => <Composition id="Moonless" component={Moonless} durationInFrames={270} fps={30} width={1920} height={1080} />;
