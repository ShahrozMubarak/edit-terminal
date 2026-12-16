import React, { useMemo } from 'react';
import { interpolate, staticFile, useCurrentFrame } from 'remotion';
import { CameraKeyframe } from '../../geo/camera';
import { MapLabelInput } from '../../geo/labels';
import {
  buildHormuzRegionalAtlas,
  buildWorldEquirectAtlas,
} from '../../geo/regionalAtlas';
import { sampleGeodesicRoute } from '../../geo/worldData';
import type { EpisodeScene } from '../../schemas/episode';
import { BRAND } from '../../theme/brand';
import { AnimatedTradeRoute } from './AnimatedTradeRoute';
import { CinematicCamera } from './CinematicCamera';
import { CityMarker } from './CityMarker';
import { CountryHighlightLayer } from './CountryHighlightLayer';
import { IntelligentMapLabels } from './IntelligentMapLabels';
import { AnimatedVessel, OilInfrastructureMarker } from './MaritimeAssets';

export interface RegionalTerrainMapProps {
  scene: EpisodeScene;
}

// Verified IMO Traffic Separation Scheme lanes through Strait of Hormuz
const TSS_INBOUND_LANE: readonly [number, number][] = [
  [57.2, 26.05],
  [56.65, 26.42],
  [56.15, 26.52],
  [55.3, 26.25],
];

const TSS_OUTBOUND_LANE: readonly [number, number][] = [
  [55.3, 26.15],
  [56.15, 26.36],
  [56.65, 26.26],
  [57.2, 25.9],
];

/**
 * Renders genuine Natural Earth shaded relief raster aligned sub-pixel with
 * 1:10m / 1:50m vector borders, shipping lanes, vessels, infrastructure, and labels.
 */
export const RegionalTerrainMap: React.FC<RegionalTerrainMapProps> = ({ scene }) => {
  const frame = useCurrentFrame();
  const geo = scene.geo;
  if (!geo) return null;

  const isRegional = geo.projection === 'hormuz-regional';

  const atlas = useMemo(
    () => (isRegional ? buildHormuzRegionalAtlas() : buildWorldEquirectAtlas()),
    [isRegional]
  );

  const keyframes: CameraKeyframe[] = useMemo(() => {
    const rawKfs = scene.camera?.keyframes ?? [
      { frame: 0, lonLat: [56.3, 26.5] as [number, number], zoom: 1 },
    ];
    return rawKfs.map((kf) => ({
      frame: kf.frame,
      focus: atlas.projectPoint(kf.lonLat) ?? [960, 540],
      zoom: kf.zoom,
      rotationDeg: kf.rotationDeg ?? 0,
      easing: BRAND.easing.cameraGlide,
    }));
  }, [atlas, scene.camera]);

  const projectedLocations = useMemo(
    () =>
      geo.locations.map((loc) => {
        const pt = atlas.projectPoint(loc.coordinates) ?? [960, 540];
        return { ...loc, x: pt[0], y: pt[1] };
      }),
    [atlas, geo.locations]
  );

  const labels: MapLabelInput[] = useMemo(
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

  const projectedInfra = useMemo(
    () =>
      geo.infrastructure.map((inf) => {
        const pt = atlas.projectPoint(inf.coordinates) ?? [960, 540];
        return { ...inf, x: pt[0], y: pt[1] };
      }),
    [atlas, geo.infrastructure]
  );

  // Narrowest Strait measurement points: Qeshm/Iranian coast [56.38, 26.86] to Musandam [56.45, 26.36]
  const narrowestMeasure = useMemo(() => {
    if (!geo.showNarrowestCallout) return null;
    const pNorth = atlas.projectPoint([56.35, 26.88]) ?? [0, 0];
    const pSouth = atlas.projectPoint([56.45, 26.36]) ?? [0, 0];
    return { pNorth, pSouth };
  }, [atlas, geo.showNarrowestCallout]);

  const tssInPath = useMemo(
    () =>
      geo.showShippingLanes
        ? atlas.projectLine(sampleGeodesicRoute(TSS_INBOUND_LANE, 8))
        : '',
    [atlas, geo.showShippingLanes]
  );

  const tssOutPath = useMemo(
    () =>
      geo.showShippingLanes
        ? atlas.projectLine(sampleGeodesicRoute(TSS_OUTBOUND_LANE, 8))
        : '',
    [atlas, geo.showShippingLanes]
  );

  const narrowMix = interpolate(frame, [65, 105], [0, 1], {
    easing: BRAND.easing.editorialSettle,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <CinematicCamera
      keyframes={keyframes}
      shake={scene.camera?.shake}
      parallaxFactor={scene.animation.parallaxFactor}
    >
      {({ zoom }) => {
        const uiScale = 1 / Math.pow(Math.max(1, zoom), 0.78);
        const strokeScale = 1 / Math.sqrt(Math.max(1, zoom));

        return (
          <g>
            {/* Genuine Public-Domain Natural Earth Shaded Relief Raster */}
            {geo.terrainAssetPath ? (
              <image
                href={staticFile(geo.terrainAssetPath)}
                x={0}
                y={isRegional ? 0 : 60}
                width={1920}
                height={isRegional ? 1080 : 960}
                preserveAspectRatio="none"
                opacity={0.86}
              />
            ) : null}

            {/* Crisp Vector Political Boundaries */}
            <CountryHighlightLayer
              countries={atlas.countries}
              countryById={atlas.countryById}
              highlights={geo.highlights}
              zoom={zoom}
              baseFillOpacity={geo.terrainAssetPath ? 0.16 : 0.85}
            />

            {/* Optional IMO Traffic Separation Scheme Dual Shipping Lanes */}
            {geo.showShippingLanes && tssInPath && tssOutPath ? (
              <g opacity={0.85}>
                <path
                  d={tssInPath}
                  fill="none"
                  stroke={BRAND.colors.goldAccent}
                  strokeWidth={2 * strokeScale}
                  strokeDasharray={`${5 * strokeScale} ${4 * strokeScale}`}
                />
                <path
                  d={tssOutPath}
                  fill="none"
                  stroke={BRAND.colors.conflictAccent}
                  strokeWidth={2 * strokeScale}
                  strokeDasharray={`${5 * strokeScale} ${4 * strokeScale}`}
                />
              </g>
            ) : null}

            {/* Animated Trade Routes & Pipelines */}
            {geo.routes.map((route) => (
              <AnimatedTradeRoute
                key={route.id}
                coordinates={route.coordinates}
                projectLine={atlas.projectLine}
                startFrame={route.startFrame}
                drawFrames={route.drawFrames}
                color={route.color}
                strokeWidth={route.strokeWidth ?? 3.2}
                dashed={route.dashed}
                arrowCount={route.arrowCount ?? 3}
                showLeadMarker={route.showLeadMarker ?? false}
                zoom={zoom}
              />
            ))}

            {/* Animated Tankers & LNG Carriers */}
            {geo.vessels.map((vessel) => (
              <AnimatedVessel
                key={vessel.id}
                kind={vessel.kind}
                routeCoordinates={vessel.routeCoordinates}
                projectLine={atlas.projectLine}
                startFrame={vessel.startFrame}
                travelFrames={vessel.travelFrames}
                scale={vessel.scale ?? 1}
                zoom={zoom}
              />
            ))}

            {/* Oil Terminals & LNG Infrastructure */}
            {projectedInfra.map((inf) => (
              <OilInfrastructureMarker
                key={inf.id}
                x={inf.x}
                y={inf.y}
                kind={inf.kind}
                startFrame={inf.startFrame}
                accent={inf.accent ?? 'gold'}
                zoom={zoom}
              />
            ))}

            {/* Narrowest Point Measurement Callout (21 nautical miles / 39 km) */}
            {narrowestMeasure && narrowMix > 0.01 ? (
              <g opacity={narrowMix}>
                <line
                  x1={narrowestMeasure.pNorth[0]}
                  y1={narrowestMeasure.pNorth[1]}
                  x2={narrowestMeasure.pSouth[0]}
                  y2={narrowestMeasure.pSouth[1]}
                  stroke={BRAND.colors.conflictAccent}
                  strokeWidth={2.4 * strokeScale}
                  strokeDasharray={`${5 * strokeScale} ${3 * strokeScale}`}
                />
                <circle
                  cx={narrowestMeasure.pNorth[0]}
                  cy={narrowestMeasure.pNorth[1]}
                  r={4 * uiScale}
                  fill={BRAND.colors.conflictAccent}
                />
                <circle
                  cx={narrowestMeasure.pSouth[0]}
                  cy={narrowestMeasure.pSouth[1]}
                  r={4 * uiScale}
                  fill={BRAND.colors.conflictAccent}
                />
                <g
                  transform={`translate(${
                    (narrowestMeasure.pNorth[0] + narrowestMeasure.pSouth[0]) / 2 +
                    14 * uiScale
                  }, ${
                    (narrowestMeasure.pNorth[1] + narrowestMeasure.pSouth[1]) / 2
                  }) scale(${uiScale})`}
                >
                  <rect
                    x={0}
                    y={-15}
                    width={196}
                    height={30}
                    rx={4}
                    fill={BRAND.colors.secondaryBackground}
                    fillOpacity={0.95}
                    stroke={BRAND.colors.conflictAccent}
                    strokeWidth={1.3}
                  />
                  <text
                    x={98}
                    y={5}
                    textAnchor="middle"
                    fill={BRAND.colors.primaryText}
                    fontFamily={BRAND.fonts.mono}
                    fontSize={13}
                    fontWeight={700}
                  >
                    21 nmi (39 km) WIDE
                  </text>
                </g>
              </g>
            ) : null}

            {/* City & Strategic Markers */}
            {projectedLocations.map((loc) => (
              <CityMarker
                key={loc.id}
                x={loc.x}
                y={loc.y}
                variant={loc.variant}
                startFrame={loc.startFrame}
                zoom={zoom}
              />
            ))}

            {/* Intelligent Collision-Free Labels */}
            <IntelligentMapLabels
              labels={labels}
              zoom={geo.labelZoomRef}
              viewportWidth={1920}
              viewportHeight={920}
            />
          </g>
        );
      }}
    </CinematicCamera>
  );
};
