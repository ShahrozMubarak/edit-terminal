import React from 'react';
import { Composition, Folder } from 'remotion';
import { GeoStudioDemo } from './compositions/GeoStudioDemo';
import { MAP_SHOWCASE_META, MapShowcase } from './compositions/MapShowcase';
import { DEMO_VIDEO } from './theme/brand';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={DEMO_VIDEO.id}
        component={GeoStudioDemo}
        durationInFrames={DEMO_VIDEO.totalFrames}
        fps={DEMO_VIDEO.fps}
        width={DEMO_VIDEO.width}
        height={DEMO_VIDEO.height}
      />

      <Folder name="Maps">
        <Composition
          id={MAP_SHOWCASE_META.id}
          component={MapShowcase}
          durationInFrames={MAP_SHOWCASE_META.durationInFrames}
          fps={MAP_SHOWCASE_META.fps}
          width={MAP_SHOWCASE_META.width}
          height={MAP_SHOWCASE_META.height}
        />
      </Folder>
    </>
  );
};
