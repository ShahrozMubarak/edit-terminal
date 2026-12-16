import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from 'remotion';
import { EarthCameraKeyframe } from '../../geo/earthCamera';
import { MapRegionConfig, resolveMapRegion } from '../../geo/regions';
import { computeGlobeTargetForRegion } from '../../geo/spherical';
import { CountryHighlightSpec } from '../map/CountryHighlightLayer';
import {
  CinematicMapV2,
  CinematicMapV2Props,
} from '../map/v2/CinematicMapV2';
import { MapVisualStyle } from '../map/v2/MapStyleThemes';
import { EarthGlobe, EarthGlobeProps, EarthLabelSpec } from './EarthGlobe';
import { EarthMarkerSpec, EarthRouteSpec } from './EarthRoutesAndMarkers';
import { EarthBorderMode, EarthQualityProfile, EarthThemeId } from './EarthThemes';

export interface EarthToMapTransitionProps {
  /** Target preset ID or inline MapRegionConfig (defaults to 'taiwan-strait'). */
  region: string | MapRegionConfig;
  earthTheme?: EarthThemeId;
  mapStyle?: MapVisualStyle;
  quality?: EarthQualityProfile;
  renderMode?: 'webgl' | '2d-fallback';
  /** Frame when the crossfade from 3D Globe into 2D Regional Map begins. */
  handoffFrame?: number;
  /** Crossfade + momentum-match duration in frames. */
  handoffDurationFrames?: number;
  /** Starting orbital view before rotating & diving toward target region. */
  startView?: {
    lon?: number;
    lat?: number;
    distance?: number;
    tiltDeg?: number;
    rollDeg?: number;
    earthRotationDeg?: number;
  };
  earthHighlights?: readonly CountryHighlightSpec[];
  earthRoutes?: readonly EarthRouteSpec[];
  earthMarkers?: readonly EarthMarkerSpec[];
  earthLabels?: readonly EarthLabelSpec[];
  showClouds?: boolean;
  atmosphereIntensity?: number;
  borderMode?: EarthBorderMode;
  earthKicker?: string;
  earthHeadline?: string;
  earthSubtitle?: string;
  earthCaptionSource?: string;
  /** Overrides/props forwarded directly into CinematicMapV2 once landed. */
  mapProps?: Partial<Omit<CinematicMapV2Props, 'styleMode' | 'region'>>;
  /** Optional extra EarthGlobe overrides. */
  earthOverrides?: Partial<EarthGlobeProps>;
}

/**
 * Reusable Phase 4B Globe-to-Map transition component:
 * 1. Opens in orbit on 3D Earth -> 2. Rotates toward target region -> 3. Highlights destination
 * -> 4. Approaches surface -> 5. Momentum-matched zoom crossfade into CinematicMapV2 -> 6. Unmounts WebGL cleanly.
 */
export const EarthToMapTransition: React.FC<EarthToMapTransitionProps> = ({
  region,
  earthTheme = 'satellite',
  mapStyle = 'satellite',
  quality = 'medium',
  renderMode = 'webgl',
  handoffFrame = 96,
  handoffDurationFrames = 24,
  startView,
  earthHighlights = [],
  earthRoutes = [],
  earthMarkers = [],
  earthLabels = [],
  showClouds,
  atmosphereIntensity,
  borderMode,
  earthKicker,
  earthHeadline,
  earthSubtitle,
  earthCaptionSource,
  mapProps,
  earthOverrides,
}) => {
  const frame = useCurrentFrame();
  const resolvedRegion = useMemo(() => resolveMapRegion(region), [region]);
  const target = useMemo(
    () => computeGlobeTargetForRegion(resolvedRegion),
    [resolvedRegion]
  );

  const handoffEnd = handoffFrame + handoffDurationFrames;

  const cameraKeyframes: EarthCameraKeyframe[] = useMemo(() => {
    const startLon = startView?.lon ?? target.lon - 28;
    const startLat = startView?.lat ?? Math.max(-65, Math.min(65, target.lat - 6));
    const startDist = startView?.distance ?? 6.2;
    const approachFrame = Math.max(24, Math.round(handoffFrame * 0.52));

    return [
      {
        frame: 0,
        lon: startLon,
        lat: startLat,
        distance: startDist,
        tiltDeg: startView?.tiltDeg ?? 8,
        rollDeg: startView?.rollDeg ?? -3,
        earthRotationDeg: startView?.earthRotationDeg ?? 0,
      },
      {
        frame: approachFrame,
        lon: target.lon,
        lat: target.lat,
        distance: Math.max(target.approachDistance + 0.85, 4.3),
        tiltDeg: 3,
        rollDeg: 0,
        earthRotationDeg: 0,
        easing: 'cubicInOut',
      },
      {
        frame: handoffEnd,
        lon: target.lon,
        lat: target.lat,
        distance: target.approachDistance,
        tiltDeg: 0,
        rollDeg: 0,
        earthRotationDeg: 0,
        easing: 'cubicInOut',
      },
    ];
  }, [startView, target, handoffFrame, handoffEnd]);

  const showEarth = frame <= handoffEnd + 2;
  const showMap = frame >= handoffFrame;

  const transitionMix = interpolate(
    frame,
    [handoffFrame, handoffEnd],
    [0, 1],
    {
      easing: Easing.inOut(Easing.cubic),
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  const earthOpacity = 1 - transitionMix;
  const earthScale = interpolate(transitionMix, [0, 1], [1.0, 1.14]);
  const mapOpacity = transitionMix;
  const mapScale = interpolate(transitionMix, [0, 1], [0.94, 1.0]);
  const hideEarthTitle = frame >= handoffFrame - 6;

  const defaultMapKeyframes = useMemo(
    () => [
      {
        frame: 0,
        lonLat: [target.lon, target.lat] as [number, number],
        zoom: 1.08,
      },
      {
        frame: 90,
        lonLat: [target.lon, target.lat] as [number, number],
        zoom: resolvedRegion.defaultZoom ?? 1.4,
      },
    ],
    [target, resolvedRegion.defaultZoom]
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#030812', overflow: 'hidden' }}>
      {showEarth ? (
        <AbsoluteFill
          style={{
            opacity: earthOpacity,
            transform: `scale(${earthScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <EarthGlobe
            theme={earthTheme}
            quality={quality}
            renderMode={renderMode}
            cameraKeyframes={cameraKeyframes}
            highlights={earthHighlights}
            routes={earthRoutes}
            markers={earthMarkers}
            labels={earthLabels}
            showClouds={showClouds}
            atmosphereIntensity={atmosphereIntensity}
            borderMode={borderMode}
            kicker={earthKicker}
            headline={earthHeadline}
            subtitle={earthSubtitle}
            captionSource={hideEarthTitle ? undefined : earthCaptionSource}
            showTitleOverlay={!hideEarthTitle}
            {...earthOverrides}
          />
        </AbsoluteFill>
      ) : null}

      {showMap ? (
        <AbsoluteFill
          style={{
            opacity: mapOpacity,
            transform: `scale(${mapScale})`,
            transformOrigin: '50% 50%',
          }}
        >
          <Sequence from={handoffFrame}>
            <CinematicMapV2
              styleMode={mapStyle}
              region={resolvedRegion}
              cameraMode="regional"
              keyframes={mapProps?.keyframes ?? defaultMapKeyframes}
              highlights={mapProps?.highlights ?? earthHighlights}
              routes={mapProps?.routes ?? []}
              locations={mapProps?.locations ?? []}
              waterLabels={mapProps?.waterLabels ?? []}
              labelSolverZoom={mapProps?.labelSolverZoom ?? 1.45}
              kicker={mapProps?.kicker}
              headline={mapProps?.headline}
              subtitle={mapProps?.subtitle}
              captionSource={mapProps?.captionSource}
              measurementCallout={mapProps?.measurementCallout}
              terrainIntensity={mapProps?.terrainIntensity ?? 1}
              borderStyle={mapProps?.borderStyle}
              atmosphereIntensity={mapProps?.atmosphereIntensity ?? 1}
              filmGrainIntensity={mapProps?.filmGrainIntensity ?? 0.9}
              showHistoricalChrome={mapProps?.showHistoricalChrome}
            />
          </Sequence>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
