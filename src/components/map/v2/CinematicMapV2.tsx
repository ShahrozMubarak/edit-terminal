import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from 'remotion';
import {
  CameraKeyframe,
  CameraShakeOptions,
  evaluateCameraKeyframes,
  evaluateCameraShake,
} from '../../../geo/camera';
import { MapLabelInput } from '../../../geo/labels';
import {
  buildRegionalEquirectAtlas,
  buildWorldEquirectAtlas,
} from '../../../geo/regionalAtlas';
import {
  computeRegionWorldRect,
  MapRegionConfig,
  resolveMapRegion,
  resolveRegionRasterPath,
} from '../../../geo/regions';
import { AnimatedTradeRoute } from '../AnimatedTradeRoute';
import { CityMarker, CityMarkerVariant } from '../CityMarker';
import {
  CountryHighlightLayer,
  CountryHighlightSpec,
} from '../CountryHighlightLayer';
import { CinematicPostLayer } from './CinematicPostLayer';
import {
  FloatingMapLabels,
  RegionWaterLabels,
  RegionWaterLabelSpec,
} from './FloatingMapLabel';
import { HistoricalMapChrome } from './HistoricalMapChrome';
import {
  MAP_STYLE_THEMES,
  MapBorderMode,
  MapVisualStyle,
} from './MapStyleThemes';

export interface V2KeyframeSpec {
  frame: number;
  lonLat: [number, number];
  zoom: number;
  rotationDeg?: number;
}

export interface V2RouteSpec {
  id: string;
  coordinates: readonly [number, number][];
  startFrame: number;
  drawFrames: number;
  color?: string;
  strokeWidth?: number;
  dashed?: boolean;
  arrowCount?: number;
  showLeadMarker?: boolean;
}

export interface V2LocationSpec {
  id: string;
  label: string;
  coordinates: [number, number];
  variant: CityMarkerVariant;
  role: 'hub' | 'chokepoint' | 'city';
  priority: number;
  preferredDirection?: 'NE' | 'NW' | 'SE' | 'SW' | 'E' | 'W' | 'N' | 'S';
  startFrame: number;
}

export interface V2MeasurementCalloutSpec {
  from: [number, number];
  to: [number, number];
  label: string;
  startFrame?: number;
}

export interface V2BorderStyleSpec {
  mode?: MapBorderMode;
  color?: string;
  width?: number;
}

export interface CinematicMapV2Props {
  styleMode: MapVisualStyle;
  /** Preset ID ('hormuz', 'taiwan-strait', 'eastern-europe', 'mediterranean') or inline MapRegionConfig. */
  region?: string | MapRegionConfig;
  /** 'global-dive' starts in world equirectangular and nests the high-res regional raster; 'regional' locks directly to 1:10m regional space. */
  cameraMode?: 'global-dive' | 'regional';
  keyframes: readonly V2KeyframeSpec[];
  shake?: CameraShakeOptions;
  highlights?: readonly CountryHighlightSpec[];
  routes?: readonly V2RouteSpec[];
  locations?: readonly V2LocationSpec[];
  waterLabels?: readonly RegionWaterLabelSpec[];
  labelSolverZoom?: number;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  captionSource?: string;
  showTitleOverlay?: boolean;
  /** Generalized distance callout between any two [lon, lat] endpoints. */
  measurementCallout?: V2MeasurementCalloutSpec;
  /** Backwards-compatible Strait of Hormuz width callout flag (21 nmi / 39 km). */
  showNarrowestCallout?: boolean;
  narrowestStartFrame?: number;
  /** Optional explicit overrides for raster paths, terrain intensity, borders, atmosphere & grain. */
  regionalRasterPath?: string;
  worldRasterPath?: string;
  terrainIntensity?: number;
  borderStyle?: V2BorderStyleSpec;
  atmosphereIntensity?: number;
  filmGrainIntensity?: number;
  showHistoricalChrome?: boolean;
}

/**
 * Phase 4A.1 Universal Cinematic Map Engine V2:
 * Renders any geographic region from config/presets across Satellite, Dark Strategic,
 * and Historical Paper styles with sub-pixel 1:10m vector alignment, floating stroke-halo
 * typography, film grain, atmospheric rim, and historical coastline-only support.
 */
export const CinematicMapV2: React.FC<CinematicMapV2Props> = ({
  styleMode,
  region,
  cameraMode = 'regional',
  keyframes,
  shake,
  highlights = [],
  routes = [],
  locations = [],
  waterLabels = [],
  labelSolverZoom = 2.4,
  kicker,
  headline,
  subtitle,
  captionSource,
  showTitleOverlay = true,
  measurementCallout,
  showNarrowestCallout = false,
  narrowestStartFrame = 60,
  regionalRasterPath,
  worldRasterPath,
  terrainIntensity = 1,
  borderStyle,
  atmosphereIntensity = 1,
  filmGrainIntensity = 1,
  showHistoricalChrome,
}) => {
  const frame = useCurrentFrame();
  const theme = MAP_STYLE_THEMES[styleMode];
  const resolvedRegion = useMemo(() => resolveMapRegion(region), [region]);
  const isGlobalDive = cameraMode === 'global-dive';

  const resolvedRegionalRaster =
    regionalRasterPath ?? resolveRegionRasterPath(styleMode, resolvedRegion.id);
  const resolvedWorldRaster = worldRasterPath ?? theme.worldRasterPath;
  const regionWorldRect = useMemo(
    () => computeRegionWorldRect(resolvedRegion.bounds),
    [resolvedRegion]
  );

  const borderMode: MapBorderMode = borderStyle?.mode ?? theme.defaultBorderMode;
  const borderColor = borderStyle?.color ?? theme.borderStroke;
  const borderWidth = borderStyle?.width ?? theme.borderWidth;
  const useHistoricalChrome = showHistoricalChrome ?? theme.showHistoricalChrome;
  const rasterOpacity = Math.max(0, Math.min(1, terrainIntensity));

  const { worldAtlas, regionalAtlas, primaryAtlas } = useMemo(() => {
    const world = buildWorldEquirectAtlas();
    const regional = buildRegionalEquirectAtlas(resolvedRegion, {
      isoIds: resolvedRegion.isoIds,
    });
    return {
      worldAtlas: world,
      regionalAtlas: regional,
      primaryAtlas: isGlobalDive ? world : regional,
    };
  }, [isGlobalDive, resolvedRegion]);

  const evaluatedKeyframes: CameraKeyframe[] = useMemo(
    () =>
      keyframes.map((k) => ({
        frame: k.frame,
        focus: primaryAtlas.projectPoint(k.lonLat) ?? [960, 540],
        zoom: k.zoom,
        rotationDeg: k.rotationDeg ?? 0,
      })),
    [keyframes, primaryAtlas]
  );

  const cam = evaluateCameraKeyframes(frame, evaluatedKeyframes, [960, 540]);
  const shakeOff = shake
    ? evaluateCameraShake(frame, shake)
    : { x: 0, y: 0, rotationDeg: 0 };

  const uiScale = 1 / Math.pow(Math.max(1, cam.zoom), 0.85);
  const strokeScale = 1 / Math.sqrt(Math.max(1, cam.zoom));

  const regionalBlend = isGlobalDive
    ? interpolate(cam.zoom, [2.0, 3.8], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 1;

  const projectedLocations = useMemo(
    () =>
      locations.map((loc) => {
        const pt = primaryAtlas.projectPoint(loc.coordinates) ?? [960, 540];
        return { ...loc, x: pt[0], y: pt[1] };
      }),
    [locations, primaryAtlas]
  );

  const labelInputs: MapLabelInput[] = useMemo(
    () =>
      projectedLocations.map((l) => ({
        id: l.id,
        text: l.label,
        x: l.x,
        y: l.y,
        role: l.role,
        priority: l.priority,
        preferredDirection: l.preferredDirection,
        startFrame: l.startFrame + 6,
      })),
    [projectedLocations]
  );

  const activeCallout: V2MeasurementCalloutSpec | null = useMemo(() => {
    if (measurementCallout) return measurementCallout;
    if (showNarrowestCallout) {
      return {
        from: [56.35, 26.88],
        to: [56.45, 26.36],
        label: '21 nmi (39 km)',
        startFrame: narrowestStartFrame,
      };
    }
    return null;
  }, [measurementCallout, showNarrowestCallout, narrowestStartFrame]);

  const calloutMeasure = useMemo(() => {
    if (!activeCallout) return null;
    const pFrom = primaryAtlas.projectPoint(activeCallout.from);
    const pTo = primaryAtlas.projectPoint(activeCallout.to);
    if (!pFrom || !pTo) return null;
    return { pFrom, pTo, label: activeCallout.label };
  }, [primaryAtlas, activeCallout]);

  const calloutStart = activeCallout?.startFrame ?? 60;
  const calloutMix = activeCallout
    ? interpolate(frame, [calloutStart, calloutStart + 32], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  const safeSlug = resolvedRegion.id.replace(/[^a-z0-9_-]/gi, '-');
  const featherGradId = `raster-feather-${safeSlug}-${styleMode}`;
  const featherMaskId = `raster-mask-${safeSlug}-${styleMode}`;

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: 'block', backgroundColor: theme.backgroundColor }}
      >
        <defs>
          <radialGradient id={featherGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="76%" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </radialGradient>
          <mask id={featherMaskId} maskContentUnits="objectBoundingBox">
            <rect x={0} y={0} width={1} height={1} fill={`url(#${featherGradId})`} />
          </mask>
        </defs>
        <g
          transform={`translate(${960 + shakeOff.x}, ${540 + shakeOff.y}) rotate(${cam.rotationDeg + shakeOff.rotationDeg}) scale(${cam.zoom}) translate(${-cam.focusX}, ${-cam.focusY})`}
        >
          {/* Base World or Regional Shaded Relief / Satellite Raster */}
          {rasterOpacity > 0.005 ? (
            isGlobalDive ? (
              <>
                <image
                  href={staticFile(resolvedWorldRaster)}
                  x={0}
                  y={60}
                  width={1920}
                  height={960}
                  preserveAspectRatio="none"
                  opacity={rasterOpacity}
                />
                {regionalBlend > 0.01 ? (
                  <image
                    href={staticFile(resolvedRegionalRaster)}
                    x={regionWorldRect.x}
                    y={regionWorldRect.y}
                    width={regionWorldRect.width}
                    height={regionWorldRect.height}
                    preserveAspectRatio="none"
                    opacity={regionalBlend * rasterOpacity}
                    mask={`url(#${featherMaskId})`}
                  />
                ) : null}
              </>
            ) : (
              <image
                href={staticFile(resolvedRegionalRaster)}
                x={0}
                y={0}
                width={1920}
                height={1080}
                preserveAspectRatio="none"
                opacity={rasterOpacity}
              />
            )
          ) : null}

          {/* Subtle Ocean Contrast Wash */}
          <rect
            x={-400}
            y={-400}
            width={2720}
            height={1880}
            fill={theme.oceanTintColor}
            fillOpacity={theme.oceanTintOpacity}
            pointerEvents="none"
          />

          {/* Base Vector Borders / Highlights (respecting modern vs coastline-only historical mode) */}
          {borderMode === 'modern' ? (
            isGlobalDive ? (
              <>
                <CountryHighlightLayer
                  countries={worldAtlas.countries}
                  countryById={worldAtlas.countryById}
                  highlights={highlights}
                  zoom={cam.zoom}
                  baseFillOpacity={theme.landBaseOpacity}
                  baseStrokeColor={borderColor}
                  baseStrokeWidth={borderWidth}
                />
                {regionalBlend > 0.05 ? (
                  <g
                    opacity={regionalBlend}
                    transform={`translate(${regionWorldRect.x}, ${regionWorldRect.y}) scale(${regionWorldRect.width / 1920}, ${regionWorldRect.height / 1080})`}
                  >
                    <CountryHighlightLayer
                      countries={regionalAtlas.countries}
                      countryById={regionalAtlas.countryById}
                      highlights={[]}
                      zoom={cam.zoom * (1920 / regionWorldRect.width)}
                      baseFillOpacity={0.02}
                      baseStrokeColor={borderColor}
                      baseStrokeWidth={borderWidth}
                    />
                  </g>
                ) : null}
              </>
            ) : (
              <CountryHighlightLayer
                countries={regionalAtlas.countries}
                countryById={regionalAtlas.countryById}
                highlights={highlights}
                zoom={cam.zoom}
                baseFillOpacity={theme.landBaseOpacity}
                baseStrokeColor={borderColor}
                baseStrokeWidth={borderWidth}
              />
            )
          ) : borderMode === 'coastline-only' ? (
            <path
              d={primaryAtlas.landPath}
              fill={theme.landBaseTint}
              fillOpacity={theme.landBaseOpacity}
              stroke={borderColor}
              strokeWidth={borderWidth * strokeScale}
              strokeLinejoin="round"
            />
          ) : null}

          {/* Curved Maritime Trade Routes */}
          {routes.map((r) => (
            <AnimatedTradeRoute
              key={r.id}
              coordinates={r.coordinates}
              projectLine={primaryAtlas.projectLine}
              startFrame={r.startFrame}
              drawFrames={r.drawFrames}
              color={r.color ?? theme.routePrimaryColor}
              strokeWidth={r.strokeWidth ?? 3.1}
              dashed={r.dashed}
              arrowCount={r.arrowCount ?? 3}
              showLeadMarker={r.showLeadMarker ?? true}
              zoom={cam.zoom}
            />
          ))}

          {/* Optional Distance / Chokepoint Callout */}
          {calloutMeasure && calloutMix > 0.01 ? (
            <g opacity={calloutMix}>
              <line
                x1={calloutMeasure.pFrom[0]}
                y1={calloutMeasure.pFrom[1]}
                x2={calloutMeasure.pTo[0]}
                y2={calloutMeasure.pTo[1]}
                stroke={theme.accentColor}
                strokeWidth={2.2 * strokeScale}
                strokeDasharray={`${5 * strokeScale} ${3 * strokeScale}`}
              />
              <circle
                cx={calloutMeasure.pFrom[0]}
                cy={calloutMeasure.pFrom[1]}
                r={3.5 * uiScale}
                fill={theme.accentColor}
              />
              <circle
                cx={calloutMeasure.pTo[0]}
                cy={calloutMeasure.pTo[1]}
                r={3.5 * uiScale}
                fill={theme.accentColor}
              />
              <text
                x={(calloutMeasure.pFrom[0] + calloutMeasure.pTo[0]) / 2 + 12 * uiScale}
                y={(calloutMeasure.pFrom[1] + calloutMeasure.pTo[1]) / 2 + 4 * uiScale}
                fill={theme.labelColor}
                stroke={theme.labelHaloColor}
                strokeWidth={4 * uiScale}
                paintOrder="stroke"
                fontFamily={theme.labelFont}
                fontSize={14 * uiScale}
                fontWeight={700}
              >
                {calloutMeasure.label}
              </text>
            </g>
          ) : null}

          {/* City & Chokepoint Markers */}
          {projectedLocations.map((loc) => (
            <CityMarker
              key={loc.id}
              x={loc.x}
              y={loc.y}
              variant={loc.variant}
              color={
                loc.role === 'chokepoint'
                  ? theme.accentColor
                  : theme.routePrimaryColor
              }
              startFrame={loc.startFrame}
              zoom={cam.zoom}
            />
          ))}

          {/* Sea / Basin / Mountain Range Typography */}
          <RegionWaterLabels
            items={waterLabels}
            projectPoint={primaryAtlas.projectPoint}
            theme={theme}
            zoom={cam.zoom}
          />

          {/* Floating Collision-Free City & Chokepoint Typography */}
          <FloatingMapLabels
            labels={labelInputs}
            theme={theme}
            zoom={cam.zoom}
            solverZoom={labelSolverZoom}
          />
        </g>
      </svg>

      {/* Historical Cartographic Neatline & Compass Rose */}
      {useHistoricalChrome ? <HistoricalMapChrome /> : null}

      {/* Atmospheric Rim, Vignette, Film Grain & Minimal Floating Title */}
      <CinematicPostLayer
        theme={theme}
        kicker={kicker}
        headline={headline}
        subtitle={subtitle}
        captionSource={captionSource}
        atmosphereIntensity={atmosphereIntensity}
        filmGrainIntensity={filmGrainIntensity}
        showTitleOverlay={showTitleOverlay}
        isHistoricalLayout={useHistoricalChrome}
      />
    </AbsoluteFill>
  );
};
