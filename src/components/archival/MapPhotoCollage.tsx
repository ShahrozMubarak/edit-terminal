import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {
  ArchivalGrade,
  MapCollageSpec,
} from '../../archival/archivalSchema';
import { resolveMapRegion } from '../../geo/regions';
import { BRAND } from '../../theme/brand';
import { CinematicMapV2 } from '../map/v2/CinematicMapV2';
import { ArchivalGradeOverlay } from './ArchivalImage';
import { CutoutLayerStack } from './CutoutLayerStack';

export interface MapPhotoCollageProps {
  collage: MapCollageSpec;
  cameraPanX?: number;
  cameraPanY?: number;
  sceneGrade?: ArchivalGrade;
}

export const MapPhotoCollage: React.FC<MapPhotoCollageProps> = ({
  collage,
  cameraPanX = 30,
  cameraPanY = 0,
  sceneGrade,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const regionConfig = useMemo(
    () => resolveMapRegion(collage.region),
    [collage.region]
  );

  const keyframes = useMemo(() => {
    const center: [number, number] = regionConfig.defaultCenter ?? [
      (regionConfig.bounds.minLon + regionConfig.bounds.maxLon) / 2,
      (regionConfig.bounds.minLat + regionConfig.bounds.maxLat) / 2,
    ];
    return [
      { frame: 0, lonLat: center, zoom: collage.mapZoomStart },
      {
        frame: Math.max(1, durationInFrames - 1),
        lonLat: center,
        zoom: collage.mapZoomEnd,
      },
    ];
  }, [regionConfig, collage.mapZoomStart, collage.mapZoomEnd, durationInFrames]);

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background, overflow: 'hidden' }}>
      {/* Live Georeferenced Map Base */}
      <CinematicMapV2
        styleMode={collage.mapStyle}
        region={collage.region}
        cameraMode="regional"
        keyframes={keyframes}
        showHistoricalChrome={collage.mapStyle === 'historical-paper'}
      />

      {/* Subtle Dark Readability Scrim on Left/Bottom for Mixed-Media Collage */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, rgba(8, 20, 35, 0.72) 0%, rgba(8, 20, 35, 0.25) 48%, rgba(8, 20, 35, 0.12) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Layered Cutout Assets (PNG / SVG) */}
      <CutoutLayerStack
        layers={collage.cutoutLayers}
        cameraPanX={cameraPanX}
        cameraPanY={cameraPanY}
        backgroundColor="transparent"
      />

      {/* Editable Configuration-Driven Editorial Text Blocks */}
      {collage.textBlocks.map((block) => {
        const enter = interpolate(
          frame,
          [block.startFrame, block.startFrame + 22],
          [0, 1],
          {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: BRAND.easing.editorialSettle,
          }
        );
        const accentColor =
          block.accent === 'conflict'
            ? BRAND.colors.conflictAccent
            : BRAND.colors.goldAccent;

        return (
          <div
            key={block.id}
            style={{
              position: 'absolute',
              left: block.x,
              top: block.y,
              maxWidth: block.maxWidth,
              padding: '24px 28px',
              backgroundColor: 'rgba(16, 31, 51, 0.92)',
              border: `1px solid ${BRAND.colors.borderSubtle}`,
              borderLeft: `4px solid ${accentColor}`,
              borderRadius: 6,
              boxShadow: '0 18px 48px rgba(4, 10, 20, 0.55)',
              opacity: enter,
              transform: `translateY(${interpolate(enter, [0, 1], [18, 0]).toFixed(1)}px)`,
            }}
          >
            {block.kicker ? (
              <div
                style={{
                  fontFamily: BRAND.fonts.mono,
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  color: accentColor,
                  textTransform: 'uppercase',
                  marginBottom: 8,
                }}
              >
                {block.kicker}
              </div>
            ) : null}
            <div
              style={{
                fontFamily: BRAND.fonts.displaySerif,
                fontSize: 38,
                fontWeight: 700,
                lineHeight: 1.12,
                color: BRAND.colors.primaryText,
                marginBottom: block.body ? 12 : 0,
              }}
            >
              {block.heading}
            </div>
            {block.body ? (
              <div
                style={{
                  fontFamily: BRAND.fonts.uiSans,
                  fontSize: 20,
                  lineHeight: 1.45,
                  color: BRAND.colors.mutedText,
                }}
              >
                {block.body}
              </div>
            ) : null}
          </div>
        );
      })}

      <ArchivalGradeOverlay grade={collage.grade ?? sceneGrade} />
    </AbsoluteFill>
  );
};

