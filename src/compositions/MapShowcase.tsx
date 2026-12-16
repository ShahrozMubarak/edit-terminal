import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { AnimatedTradeRoute } from '../components/map/AnimatedTradeRoute';
import { CinematicCamera } from '../components/map/CinematicCamera';
import { CityMarker, CityMarkerVariant } from '../components/map/CityMarker';
import {
  CountryHighlightLayer,
  CountryHighlightSpec,
} from '../components/map/CountryHighlightLayer';
import { IntelligentMapLabels } from '../components/map/IntelligentMapLabels';
import { MapTerrainBackdrop } from '../components/map/MapTerrainBackdrop';
import {
  LowerThird,
  SourceCitation,
  TitleOverlay,
} from '../components/ui/DocumentaryChrome';
import { CameraKeyframe } from '../geo/camera';
import { LabelDirection, MapLabelInput } from '../geo/labels';
import {
  buildWorldMapAtlas,
  computeRouteDistanceKm,
  HORMUZ_FEEDER_COORDS,
  MARITIME_ROUTE_COORDS,
  sampleGeodesicRoute,
} from '../geo/worldData';
import { BRAND } from '../theme/brand';

export const MAP_SHOWCASE_META = {
  id: 'MapShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 900, // 30.0s
} as const;

interface ShowcaseLocation {
  id: string;
  label: string;
  coords: [number, number];
  variant: CityMarkerVariant;
  role: 'hub' | 'chokepoint' | 'city';
  startFrame: number;
  priority: number;
  preferredDirection?: LabelDirection;
}

const LOCATIONS: readonly ShowcaseLocation[] = [
  {
    id: 'rotterdam',
    label: 'Rotterdam',
    coords: [4.48, 51.92],
    variant: 'port',
    role: 'hub',
    startFrame: 45,
    priority: 9,
    preferredDirection: 'NW',
  },
  {
    id: 'gibraltar',
    label: 'Strait of Gibraltar',
    coords: [-5.35, 36.14],
    variant: 'chokepoint',
    role: 'chokepoint',
    startFrame: 120,
    priority: 10,
    preferredDirection: 'SW',
  },
  {
    id: 'cairo',
    label: 'Cairo',
    coords: [31.24, 30.04],
    variant: 'capital',
    role: 'city',
    startFrame: 255,
    priority: 7,
    preferredDirection: 'SW',
  },
  {
    id: 'suez',
    label: 'Suez Canal',
    coords: [32.3, 31.27],
    variant: 'chokepoint',
    role: 'chokepoint',
    startFrame: 245,
    priority: 10,
    preferredDirection: 'NE',
  },
  {
    id: 'jeddah',
    label: 'Jeddah',
    coords: [39.17, 21.49],
    variant: 'port',
    role: 'city',
    startFrame: 285,
    priority: 6,
    preferredDirection: 'NE',
  },
  {
    id: 'bab-el-mandeb',
    label: 'Bab el-Mandeb',
    coords: [43.33, 12.58],
    variant: 'chokepoint',
    role: 'chokepoint',
    startFrame: 315,
    priority: 10,
    preferredDirection: 'NE',
  },
  {
    id: 'djibouti',
    label: 'Djibouti',
    coords: [43.14, 11.59],
    variant: 'port',
    role: 'city',
    startFrame: 335,
    priority: 7,
    preferredDirection: 'SW',
  },
  {
    id: 'hormuz',
    label: 'Strait of Hormuz',
    coords: [56.3, 26.5],
    variant: 'chokepoint',
    role: 'chokepoint',
    startFrame: 505,
    priority: 9,
    preferredDirection: 'N',
  },
  {
    id: 'mumbai',
    label: 'Mumbai',
    coords: [72.88, 19.08],
    variant: 'port',
    role: 'hub',
    startFrame: 545,
    priority: 9,
    preferredDirection: 'NE',
  },
  {
    id: 'colombo',
    label: 'Colombo',
    coords: [79.86, 6.93],
    variant: 'port',
    role: 'city',
    startFrame: 585,
    priority: 7,
    preferredDirection: 'SE',
  },
  {
    id: 'singapore',
    label: 'Singapore',
    coords: [103.82, 1.35],
    variant: 'port',
    role: 'hub',
    startFrame: 635,
    priority: 10,
    preferredDirection: 'NE',
  },
];

const COUNTRY_HIGHLIGHTS: readonly CountryHighlightSpec[] = [
  // Act 1: Europe & Gibraltar
  { isoId: '528', color: BRAND.colors.goldAccent, startFrame: 35, borderDrawFrames: 26, fillOpacity: 0.48 },
  { isoId: '724', color: BRAND.colors.goldAccent, startFrame: 85, borderDrawFrames: 28, fillOpacity: 0.25 },
  { isoId: '504', color: BRAND.colors.goldAccent, startFrame: 95, borderDrawFrames: 28, fillOpacity: 0.25 },
  // Act 2: Red Sea Chokepoints
  { isoId: '818', color: BRAND.colors.conflictAccent, startFrame: 225, borderDrawFrames: 32, fillOpacity: 0.45, hatched: true },
  { isoId: '682', color: BRAND.colors.goldAccent, startFrame: 255, borderDrawFrames: 30, fillOpacity: 0.22 },
  { isoId: '887', color: BRAND.colors.conflictAccent, startFrame: 285, borderDrawFrames: 32, fillOpacity: 0.48, hatched: true },
  { isoId: '262', color: BRAND.colors.conflictAccent, startFrame: 305, borderDrawFrames: 24, fillOpacity: 0.45 },
  // Act 3: Indian Ocean & Malacca
  { isoId: '512', color: BRAND.colors.goldAccent, startFrame: 495, borderDrawFrames: 28, fillOpacity: 0.26 },
  { isoId: '356', color: BRAND.colors.goldAccent, startFrame: 525, borderDrawFrames: 34, fillOpacity: 0.42 },
  { isoId: '144', color: BRAND.colors.goldAccent, startFrame: 565, borderDrawFrames: 24, fillOpacity: 0.45 },
  { isoId: '360', color: BRAND.colors.goldAccent, startFrame: 600, borderDrawFrames: 36, fillOpacity: 0.4 },
  { isoId: '702', color: BRAND.colors.goldAccent, startFrame: 630, borderDrawFrames: 20, fillOpacity: 0.65 },
];

export const MapShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  const { atlas110m, atlas50m } = useMemo(
    () => ({
      atlas110m: buildWorldMapAtlas(
        '110m',
        MAP_SHOWCASE_META.width,
        MAP_SHOWCASE_META.height
      ),
      atlas50m: buildWorldMapAtlas(
        '50m',
        MAP_SHOWCASE_META.width,
        MAP_SHOWCASE_META.height
      ),
    }),
    []
  );

  const { keyframes, projectedLocations, mainDistanceKm, hormuzDistanceKm } =
    useMemo(() => {
      const p = (coords: [number, number]): [number, number] =>
        atlas50m.projectPoint(coords) ?? [960, 540];

      const kfs: CameraKeyframe[] = [
        { frame: 0, focus: [960, 520], zoom: 1.0, rotationDeg: 0 },
        { frame: 185, focus: p([8, 43]), zoom: 1.95, rotationDeg: -0.6 },
        { frame: 310, focus: p([37, 22]), zoom: 2.7, rotationDeg: 0.4 },
        { frame: 465, focus: p([42, 19]), zoom: 2.55, rotationDeg: 0.2 },
        { frame: 660, focus: p([78, 13]), zoom: 2.15, rotationDeg: -0.4 },
        { frame: 740, focus: p([78, 14]), zoom: 2.05, rotationDeg: -0.2 },
        { frame: 899, focus: p([48, 25]), zoom: 1.24, rotationDeg: 0 },
      ];

      const locs = LOCATIONS.map((loc) => {
        const [x, y] = p(loc.coords);
        return { ...loc, x, y };
      });

      const mainKm = Math.round(
        computeRouteDistanceKm(sampleGeodesicRoute(MARITIME_ROUTE_COORDS, 16))
      );
      const hormuzKm = Math.round(
        computeRouteDistanceKm(sampleGeodesicRoute(HORMUZ_FEEDER_COORDS, 16))
      );

      return {
        keyframes: kfs,
        projectedLocations: locs,
        mainDistanceKm: mainKm,
        hormuzDistanceKm: hormuzKm,
      };
    }, [atlas50m]);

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

  // Fade title card out cleanly before Act 2 zoom deepens
  const titleFadeOut = interpolate(frame, [155, 190], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Switch active lower-third by act
  const isAct1 = frame < 215;
  const isAct2 = frame >= 215 && frame < 485;
  const isAct3 = frame >= 485 && frame < 735;

  // Quantize label solver zoom per act so labels never jump mid-glide
  const labelZoomRef =
    frame < 215 ? 1.85 : frame < 485 ? 2.55 : frame < 735 ? 2.15 : 1.35;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <CinematicCamera
        keyframes={keyframes}
        shake={{
          startFrame: 298,
          durationFrames: 26,
          intensity: 5.5,
          mode: 'impact',
        }}
        parallaxFactor={0.28}
      >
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
              highlights={COUNTRY_HIGHLIGHTS}
              zoom={zoom}
            />

            {/* Primary Rotterdam -> Suez -> Singapore Geodesic Trunk */}
            <AnimatedTradeRoute
              coordinates={MARITIME_ROUTE_COORDS}
              projectLine={atlas50m.projectLine}
              startFrame={45}
              drawFrames={600}
              color={BRAND.colors.goldAccent}
              strokeWidth={3.3}
              arrowCount={5}
              zoom={zoom}
              showLeadMarker
            />

            {/* Secondary Hormuz -> Mumbai Feeder */}
            <AnimatedTradeRoute
              coordinates={HORMUZ_FEEDER_COORDS}
              projectLine={atlas50m.projectLine}
              startFrame={505}
              drawFrames={120}
              color={BRAND.colors.conflictAccent}
              strokeWidth={2.4}
              dashed
              arrowCount={2}
              zoom={zoom}
              showLeadMarker={false}
            />

            {/* City & Chokepoint Markers */}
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

            {/* Collision-Free Labels */}
            <IntelligentMapLabels
              labels={labels}
              zoom={labelZoomRef}
              viewportWidth={MAP_SHOWCASE_META.width}
              viewportHeight={MAP_SHOWCASE_META.height}
            />
          </g>
        )}
      </CinematicCamera>

      {/* Act 1 Editorial Intro Card */}
      {titleFadeOut > 0.01 ? (
        <div style={{ opacity: titleFadeOut }}>
          <TitleOverlay
            kicker="GEOSTUDIO // MAP COMPONENT SHOWCASE"
            headline="Indo-European Maritime Chokepoints"
            subtitle="Natural Earth 50m cartography with animated borders, geodesic routes, terrain relief, and collision-free labels."
            enterFrame={10}
          />
        </div>
      ) : null}

      {/* Contextual Lower Thirds */}
      {isAct1 ? (
        <LowerThird
          tag="ACT I // ATLANTIC GATEWAY"
          title="North Sea Corridor to the Strait of Gibraltar"
          metricLabel="ROTTERDAM – SINGAPORE"
          metricValue={`${mainDistanceKm.toLocaleString('en-US')} km`}
          accent="gold"
        />
      ) : null}

      {isAct2 ? (
        <LowerThird
          tag="ACT II // RED SEA CORRIDOR"
          title="Suez Canal & Bab el-Mandeb Bottlenecks"
          metricLabel="FOCUS ZOOM"
          metricValue="2.70×"
          accent="conflict"
        />
      ) : null}

      {isAct3 ? (
        <LowerThird
          tag="ACT III // INDIAN OCEAN FEEDERS"
          title="Arabian Sea Convergence & Malacca Approach"
          metricLabel="HORMUZ – MUMBAI LEG"
          metricValue={`${hormuzDistanceKm.toLocaleString('en-US')} km`}
          accent="gold"
        />
      ) : null}

      {!isAct1 && !isAct2 && !isAct3 ? (
        <LowerThird
          tag="ACT IV // STRATEGIC OVERVIEW"
          title="Full Eurasian Maritime Network · 12 Littoral States"
          metricLabel="TOTAL TRUNK"
          metricValue={`${mainDistanceKm.toLocaleString('en-US')} km`}
          accent="gold"
        />
      ) : null}

      <SourceCitation text="Map data: Natural Earth 110m/50m (Public Domain) · Geodesic WGS84 Interpolation" />
    </AbsoluteFill>
  );
};
