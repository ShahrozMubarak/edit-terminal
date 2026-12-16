import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { CinematicCamera } from '../../components/map/CinematicCamera';
import { CountryHighlightLayer } from '../../components/map/CountryHighlightLayer';
import { MapTerrainBackdrop } from '../../components/map/MapTerrainBackdrop';
import { LowerThird, SourceCitation } from '../../components/ui/DocumentaryChrome';
import { buildWorldMapAtlas } from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export const MAP_CAMERA_SHOWCASE_META = {
  id: 'MapCameraShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 300,
} as const;

export const MapCameraShowcase: React.FC = () => {
  const { atlas110m, atlas50m } = useMemo(
    () => ({
      atlas110m: buildWorldMapAtlas('110m', 1920, 1080),
      atlas50m: buildWorldMapAtlas('50m', 1920, 1080),
    }),
    []
  );

  const p = (c: [number, number]): [number, number] =>
    atlas50m.projectPoint(c) ?? [960, 540];

  const keyframes = [
    { frame: 0, focus: [960, 520] as [number, number], zoom: 1.0, rotationDeg: 0 },
    { frame: 120, focus: p([32, 26]), zoom: 2.5, rotationDeg: 0.6 },
    { frame: 240, focus: p([55, 22]), zoom: 2.2, rotationDeg: -0.4 },
    { frame: 299, focus: [960, 520] as [number, number], zoom: 1.15, rotationDeg: 0 },
  ];

  const highlights = [
    { isoId: '818', color: BRAND.colors.conflictAccent, startFrame: 45, borderDrawFrames: 40, fillOpacity: 0.45, hatched: true },
    { isoId: '682', color: BRAND.colors.goldAccent, startFrame: 85, borderDrawFrames: 40, fillOpacity: 0.35 },
    { isoId: '887', color: BRAND.colors.conflictAccent, startFrame: 125, borderDrawFrames: 40, fillOpacity: 0.45, hatched: true },
    { isoId: '512', color: BRAND.colors.goldAccent, startFrame: 165, borderDrawFrames: 35, fillOpacity: 0.35 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <CinematicCamera keyframes={keyframes} parallaxFactor={0.3}>
        {({ zoom }) => (
          <g>
            <MapTerrainBackdrop
              landPath={atlas110m.landPath}
              graticulePath={atlas110m.graticulePath}
              zoom={zoom}
              showBathymetry
              showTerrainTexture
            />
            <CountryHighlightLayer
              countries={atlas110m.countries}
              countryById={atlas50m.countryById}
              highlights={highlights}
              zoom={zoom}
            />
          </g>
        )}
      </CinematicCamera>
      <LowerThird
        tag="COMPONENT SHOWCASE // MAP CAMERA & BORDERS"
        title="Multi-Keyframe Glide, Bathymetry & Animated Borders"
        accent="gold"
      />
      <SourceCitation text="Map data: Natural Earth 110m/50m (Public Domain)" />
    </AbsoluteFill>
  );
};
