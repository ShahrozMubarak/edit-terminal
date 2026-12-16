import React from 'react';
import { Composition } from 'remotion';
import { GeoStudioDemo } from './compositions/GeoStudioDemo';
import { DEMO_VIDEO } from './theme/brand';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id={DEMO_VIDEO.id}
      component={GeoStudioDemo}
      durationInFrames={DEMO_VIDEO.totalFrames}
      fps={DEMO_VIDEO.fps}
      width={DEMO_VIDEO.width}
      height={DEMO_VIDEO.height}
    />
  );
};
