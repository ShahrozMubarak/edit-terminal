import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CameraKeyframe, CameraShakeOptions, evaluateCameraKeyframes, evaluateCameraShake } from '../../../geo/camera';
import { MapLabelInput } from '../../../geo/labels';
import { buildHormuzRegionalAtlas, buildWorldEquirectAtlas } from '../../../geo/regionalAtlas';
import { AnimatedTradeRoute } from '../AnimatedTradeRoute';
import { CityMarker, CityMarkerVariant } from '../CityMarker';
import { CountryHighlightLayer, CountryHighlightSpec } from '../CountryHighlightLayer';
import { CinematicPostLayer } from './CinematicPostLayer';
import { FloatingMapLabels, RegionWaterLabels, RegionWaterLabelSpec } from './FloatingMapLabel';
import { HistoricalMapChrome } from './HistoricalMapChrome';
import { MAP_STYLE_THEMES, MapVisualStyle } from './MapStyleThemes';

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

export interface CinematicMapV2Props {
  styleMode: MapVisualStyle;
  /** 'global-dive' uses world space (1..8x) and nests high-res regional raster; 'regional' locks straight to 1:10m Gulf space. */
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
  showNarrowestCallout?: boolean;
  narrowestStartFrame?: number;
}

// Pixel-exact bounding rectangle of [lon 32..74E, lat 10.375..34N] inside world equirectangular 1920x960@y=60
const HORMUZ_IN_WORLD_RECT = {
  x: ((32 + 180) / 360) * 1920, // 1130.6667
  y: 60 + ((90 - 34) / 180) * 960, // 358.6667
  width: (42 / 360) * 1920, // 224.0
  height: (23.625 / 180) * 960, // 126.0
};

/**
 * Phase 4A Cinematic Map Engine V2:
 * Supports Satellite, Dark Strategic Geopolitical, and Historical Paper styles
 * with global-to-regional equirectangular raster crossfade, floating typography,
 * film grain, atmospheric rim, and historical cartographic chrome.
 */
export const CinematicMapV2: React.FC<CinematicMapV2Props> = ({
  styleMode,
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
  showNarrowestCallout = false,
  narrowestStartFrame = 60,
}) => {
  const frame = useCurrentFrame();
  const theme = MAP_STYLE_THEMES[styleMode];
  const isGlobalDive = cameraMode === 'global-dive';

  const { worldAtlas, regionalAtlas, primaryAtlas } = useMemo(() => {
    const world = buildWorldEquirectAtlas();
    const regional = buildHormuzRegionalAtlas();
    return {
      worldAtlas: world,
      regionalAtlas: regional,
      primaryAtlas: isGlobalDive ? world : regional,
    };
  }, [isGlobalDive]);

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

  // Crossfade in crisp high-res regional raster & 1:10m coastlines smoothly as camera dives in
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

  const narrowestMeasure = useMemo(() => {
    if (!showNarrowestCallout) return null;
    const pNorth = primaryAtlas.projectPoint([56.35, 26.88]);
    const pSouth = primaryAtlas.projectPoint([56.45, 26.36]);
    if (!pNorth || !pSouth) return null;
    return { pNorth, pSouth };
  }, [primaryAtlas, showNarrowestCallout]);

  const narrowMix = interpolate(
    frame,
    [narrowestStartFrame, narrowestStartFrame + 32],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill style={{ backgroundColor: theme.backgroundColor }}>
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ display: 'block', backgroundColor: theme.backgroundColor }}
      >
        <defs>
          <radialGradient id="hormuz-raster-feather" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="76%" stopColor="#ffffff" stopOpacity={1} />
            <stop offset="100%" stopColor="#ffffff" stopOpacity={0} />
          </radialGradient>
          <mask id="hormuz-raster-mask" maskContentUnits="objectBoundingBox">
            <rect x={0} y={0} width={1} height={1} fill="url(#hormuz-raster-feather)" />
          </mask>
        </defs>
        <g
          transform={`translate(${960 + shakeOff.x}, ${540 + shakeOff.y}) rotate(${cam.rotationDeg + shakeOff.rotationDeg}) scale(${cam.zoom}) translate(${-cam.focusX}, ${-cam.focusY})`}
        >
          {/* Base World or Regional Shaded Relief / Satellite Raster */}
          {isGlobalDive ? (
            <>
              <image
                href={staticFile(theme.worldRasterPath)}
                x={0}
                y={60}
                width={1920}
                height={960}
                preserveAspectRatio="none"
              />
              {regionalBlend > 0.01 ? (
                <image
                  href={staticFile(theme.hormuzRasterPath)}
                  x={HORMUZ_IN_WORLD_RECT.x}
                  y={HORMUZ_IN_WORLD_RECT.y}
                  width={HORMUZ_IN_WORLD_RECT.width}
                  height={HORMUZ_IN_WORLD_RECT.height}
                  preserveAspectRatio="none"
                  opacity={regionalBlend}
                  mask="url(#hormuz-raster-mask)"
                />
              ) : null}
            </>
          ) : (
            <image
              href={staticFile(theme.hormuzRasterPath)}
              x={0}
              y={0}
              width={1920}
              height={1080}
              preserveAspectRatio="none"
            />
          )}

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

          {/* Base Vector Country Borders & Highlights */}
          {isGlobalDive ? (
            <>
              <CountryHighlightLayer
                countries={worldAtlas.countries}
                countryById={worldAtlas.countryById}
                highlights={highlights}
                zoom={cam.zoom}
                baseFillOpacity={theme.landBaseOpacity}
                baseStrokeColor={theme.borderStroke}
                baseStrokeWidth={theme.borderWidth}
              />
              {regionalBlend > 0.05 ? (
                <g
                  opacity={regionalBlend}
                  transform={`translate(${HORMUZ_IN_WORLD_RECT.x}, ${HORMUZ_IN_WORLD_RECT.y}) scale(${HORMUZ_IN_WORLD_RECT.width / 1920}, ${HORMUZ_IN_WORLD_RECT.height / 1080})`}
                >
                  <CountryHighlightLayer
                    countries={regionalAtlas.countries}
                    countryById={regionalAtlas.countryById}
                    highlights={[]}
                    zoom={cam.zoom * (1920 / HORMUZ_IN_WORLD_RECT.width)}
                    baseFillOpacity={0.02}
                    baseStrokeColor={theme.borderStroke}
                    baseStrokeWidth={theme.borderWidth}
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
              baseStrokeColor={theme.borderStroke}
              baseStrokeWidth={theme.borderWidth}
            />
          )}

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

          {/* Optional Narrowest Width Callout */}
          {narrowestMeasure && narrowMix > 0.01 ? (
            <g opacity={narrowMix}>
              <line
                x1={narrowestMeasure.pNorth[0]}
                y1={narrowestMeasure.pNorth[1]}
                x2={narrowestMeasure.pSouth[0]}
                y2={narrowestMeasure.pSouth[1]}
                stroke={theme.accentColor}
                strokeWidth={2.2 * strokeScale}
                strokeDasharray={`${5 * strokeScale} ${3 * strokeScale}`}
              />
              <text
                x={(narrowestMeasure.pNorth[0] + narrowestMeasure.pSouth[0]) / 2 + 12 * uiScale}
                y={(narrowestMeasure.pNorth[1] + narrowestMeasure.pSouth[1]) / 2 + 4 * uiScale}
                fill={theme.labelColor}
                stroke={theme.labelHaloColor}
                strokeWidth={4 * uiScale}
                paintOrder="stroke"
                fontFamily={theme.labelFont}
                fontSize={14 * uiScale}
                fontWeight={700}
              >
                21 mi (39 km)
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
      {theme.showHistoricalChrome ? <HistoricalMapChrome /> : null}

      {/* Atmospheric Rim, Vignette, Film Grain & Minimal Floating Title */}
      <CinematicPostLayer
        theme={theme}
        kicker={kicker}
        headline={headline}
        subtitle={subtitle}
        captionSource={captionSource}
      />
    </AbsoluteFill>
  );
};
