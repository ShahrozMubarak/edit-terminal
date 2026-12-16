import React from 'react';
import { EarthGlobe } from '../../components/earth/EarthGlobe';
import { EarthToMapTransition } from '../../components/earth/EarthToMapTransition';
import { BRAND } from '../../theme/brand';

export const EARTH_SHOWCASE_META = {
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 180,
} as const;

export const EARTH_TO_MAP_SHOWCASE_META = {
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 240,
} as const;

const SUEZ_TO_SINGAPORE_MARITIME: readonly [number, number][] = [
  [32.3, 31.27], // Port Said / Suez Canal
  [38.2, 21.6], // Central Red Sea
  [43.33, 12.58], // Bab el-Mandeb
  [51.5, 13.0], // Gulf of Aden
  [72.88, 19.08], // Mumbai approach
  [77.5, 7.6], // Off Cape Comorin
  [95.0, 6.0], // Andaman Sea
  [100.3, 3.8], // Strait of Malacca
  [103.82, 1.35], // Singapore
];

const TRANS_PACIFIC_AVIATION: readonly [number, number][] = [
  [139.69, 35.69], // Tokyo
  [-118.24, 34.05], // Los Angeles (crosses 180° antimeridian)
];

const TRANS_ATLANTIC_AVIATION: readonly [number, number][] = [
  [-0.12, 51.51], // London
  [-74.0, 40.71], // New York
];

export const EarthSatelliteShowcase: React.FC = () => (
  <EarthGlobe
    theme="satellite"
    quality="medium"
    sunDirection={[5.4, 2.1, 0.8]}
    cameraKeyframes={[
      { frame: 0, lon: 18, lat: 24, distance: 5.9, tiltDeg: 6 },
      { frame: 180, lon: 54, lat: 25, distance: 4.8, tiltDeg: 2, earthRotationDeg: 8 },
    ]}
    markers={[
      { id: 'sat-cairo', label: 'Cairo', lat: 30.04, lon: 31.24, startFrame: 20 },
      { id: 'sat-hormuz', label: 'Hormuz', lat: 26.58, lon: 56.25, startFrame: 35 },
      { id: 'sat-mumbai', label: 'Mumbai', lat: 19.08, lon: 72.88, startFrame: 50 },
    ]}
    kicker="EARTH THEME 01 — SATELLITE"
    headline="Orbital Blue Marble"
    subtitle="Day/night terminator with real-time terrain shading & clouds"
    captionSource="Textures: NASA Visible Earth & Natural Earth 50m (Public Domain)"
  />
);

export const EarthStrategicShowcase: React.FC = () => (
  <EarthGlobe
    theme="strategic-dark"
    quality="medium"
    sunDirection={[4.5, 3.2, -2.5]}
    cameraKeyframes={[
      { frame: 0, lon: 22, lat: 46, distance: 5.5, tiltDeg: 8 },
      { frame: 180, lon: 34, lat: 48, distance: 4.3, tiltDeg: 2 },
    ]}
    highlights={[
      { isoId: '804', color: BRAND.colors.goldAccent, startFrame: 12, borderDrawFrames: 30, fillOpacity: 0.34 },
      { isoId: '616', color: '#38BDF8', startFrame: 22, borderDrawFrames: 26, fillOpacity: 0.24 },
      { isoId: '792', color: '#94A3B8', startFrame: 30, borderDrawFrames: 26, fillOpacity: 0.2 },
    ]}
    markers={[
      { id: 'st-kyiv', label: 'Kyiv', lat: 50.45, lon: 30.52, startFrame: 24 },
      { id: 'st-istanbul', label: 'Bosphorus', lat: 41.01, lon: 28.98, startFrame: 38 },
    ]}
    kicker="EARTH THEME 02 — STRATEGIC DARK"
    headline="Geopolitical Globe Overlay"
    subtitle="1:50m aligned borders, CanvasTexture fills & animated outlines"
    captionSource="Vectors: Natural Earth 1:50m (Public Domain)"
  />
);

export const EarthNightShowcase: React.FC = () => (
  <EarthGlobe
    theme="satellite"
    quality="medium"
    sunDirection={[5.5, 1.8, 1.2]}
    nightLightsIntensity={1.6}
    ambientIntensity={0.14}
    showClouds={false}
    cameraKeyframes={[
      { frame: 0, lon: 38, lat: 30, distance: 5.3, tiltDeg: 5 },
      { frame: 180, lon: 78, lat: 28, distance: 4.7, tiltDeg: 2 },
    ]}
    markers={[
      { id: 'ng-cairo', label: 'Nile Delta', lat: 30.04, lon: 31.24, startFrame: 18 },
      { id: 'ng-delhi', label: 'New Delhi', lat: 28.61, lon: 77.21, startFrame: 34 },
      { id: 'ng-tokyo', label: 'Tokyo', lat: 35.68, lon: 139.69, startFrame: 60 },
    ]}
    kicker="EARTH NIGHT TERMINATOR"
    headline="Nocturnal Infrastructure"
    subtitle="NASA Black Marble city lights emerging across Asia & the Middle East"
    captionSource="Imagery: NASA Earth Observatory Night Lights (Public Domain)"
  />
);

export const EarthCountryHighlightShowcase: React.FC = () => (
  <EarthGlobe
    theme="strategic-dark"
    quality="medium"
    sunDirection={[3.2, 2.6, -4.6]}
    cameraKeyframes={[
      { frame: 0, lon: 48, lat: 26, distance: 5.4, tiltDeg: 4 },
      { frame: 180, lon: 55, lat: 26, distance: 3.9, tiltDeg: 0 },
    ]}
    highlights={[
      { isoId: '364', color: BRAND.colors.conflictAccent, startFrame: 14, borderDrawFrames: 34, fillOpacity: 0.36 },
      { isoId: '682', color: BRAND.colors.goldAccent, startFrame: 26, borderDrawFrames: 34, fillOpacity: 0.28 },
      { isoId: '512', color: '#38BDF8', startFrame: 38, borderDrawFrames: 26, fillOpacity: 0.28 },
      { isoId: '818', color: BRAND.colors.goldAccent, startFrame: 48, borderDrawFrames: 26, fillOpacity: 0.24 },
    ]}
    kicker="SPHERICAL HIGHLIGHTS"
    headline="Regional Border Precision"
    subtitle="Sub-pixel CanvasTexture fills synchronized with 3D boundary traces"
    captionSource="Natural Earth 1:50m Country Polygons"
  />
);

export const EarthRoutesShowcase: React.FC = () => (
  <EarthGlobe
    theme="strategic-dark"
    quality="medium"
    sunDirection={[-4.2, 2.8, -3.6]}
    cameraKeyframes={[
      { frame: 0, lon: 88, lat: 24, distance: 5.8, tiltDeg: 8 },
      { frame: 100, lon: 128, lat: 28, distance: 5.6, tiltDeg: 6 },
      { frame: 180, lon: 175, lat: 36, distance: 6.1, tiltDeg: 4 },
    ]}
    routes={[
      {
        id: 'rt-maritime-suez',
        kind: 'maritime',
        coordinates: SUEZ_TO_SINGAPORE_MARITIME,
        startFrame: 12,
        drawFrames: 75,
        color: BRAND.colors.goldAccent,
      },
      {
        id: 'rt-pacific-air',
        kind: 'aviation',
        coordinates: TRANS_PACIFIC_AVIATION,
        startFrame: 52,
        drawFrames: 75,
        color: '#38BDF8',
        maxAltitude: 0.34,
      },
      {
        id: 'rt-atlantic-air',
        kind: 'great-circle',
        coordinates: TRANS_ATLANTIC_AVIATION,
        startFrame: 24,
        drawFrames: 60,
        color: '#7DD3FC',
        maxAltitude: 0.26,
      },
    ]}
    markers={[
      { id: 'rt-sg', label: 'Singapore', lat: 1.35, lon: 103.82, startFrame: 26 },
      { id: 'rt-tyo', label: 'Tokyo', lat: 35.69, lon: 139.69, startFrame: 54 },
      { id: 'rt-lax', label: 'Los Angeles', lat: 34.05, lon: -118.24, startFrame: 96 },
    ]}
    kicker="MARITIME VS GREAT-CIRCLE ARCS"
    headline="Sea Lanes & Antimeridian Flights"
    subtitle="Navigable surface corridors vs. high-altitude Pacific geodesics"
    captionSource="d3-geo geoInterpolate · Navigable waypoints vs. Great-Circle arcs"
  />
);

export const EarthCameraShowcase: React.FC = () => (
  <EarthGlobe
    theme="satellite"
    quality="medium"
    sunDirection={[4.8, 2.6, -2.4]}
    cameraKeyframes={[
      { frame: 0, lon: -5, lat: 42, distance: 6.4, tiltDeg: 18, rollDeg: -6 },
      { frame: 60, lon: 22, lat: 36, distance: 4.5, tiltDeg: 12, rollDeg: -3, easing: 'cubicInOut' },
      { frame: 120, lon: 34, lat: 31, distance: 3.4, tiltDeg: 2, rollDeg: 0, easing: 'quartInOut' },
      { frame: 180, lon: 55.5, lat: 26.2, distance: 3.2, tiltDeg: 0, rollDeg: 0, easing: 'editorialOut' },
    ]}
    markers={[
      { id: 'cam-suez', label: 'Suez', lat: 31.27, lon: 32.3, startFrame: 65 },
      { id: 'cam-hormuz', label: 'Hormuz', lat: 26.58, lon: 56.25, startFrame: 125 },
    ]}
    kicker="DETERMINISTIC CAMERA RIG"
    headline="Orbital Approach & Tilt"
    subtitle="Multi-keyframe banking, pitch tilt, and rapid target convergence"
    captionSource="Evaluated per-frame via evaluateEarthCamera()"
  />
);

export const EarthToMapShowcase: React.FC = () => (
  <EarthToMapTransition
    region="taiwan-strait"
    earthTheme="satellite"
    mapStyle="satellite"
    quality="medium"
    handoffFrame={96}
    handoffDurationFrames={24}
    startView={{ lon: 92, lat: 18, distance: 6.2, tiltDeg: 10, rollDeg: -3 }}
    earthOverrides={{ sunDirection: [-3.2, 2.5, -5.0] }}
    earthHighlights={[
      { isoId: '158', color: BRAND.colors.goldAccent, startFrame: 22, borderDrawFrames: 26, fillOpacity: 0.32 },
      { isoId: '156', color: BRAND.colors.conflictAccent, startFrame: 32, borderDrawFrames: 30, fillOpacity: 0.16 },
    ]}
    earthMarkers={[
      { id: 'e2m-tw', label: 'Taipei', lat: 25.03, lon: 121.56, startFrame: 42 },
    ]}
    earthKicker="GLOBE TO REGIONAL MAP"
    earthHeadline="Targeting East Asia"
    earthSubtitle="Orbital descent locking onto 1:10m regional satellite terrain"
    earthCaptionSource="NASA Visible Earth -> Natural Earth 1:10m Transition"
    mapProps={{
      keyframes: [
        { frame: 0, lonLat: [120.5, 24.5], zoom: 1.05 },
        { frame: 140, lonLat: [120.8, 24.6], zoom: 1.62 },
      ],
      routes: [
        {
          id: 'e2m-strait-lane',
          coordinates: [
            [117.3, 21.4],
            [118.8, 23.2],
            [119.65, 24.45],
            [120.6, 25.8],
            [123.0, 28.0],
          ],
          color: BRAND.colors.goldAccent,
          startFrame: 12,
          drawFrames: 55,
          strokeWidth: 3.2,
          arrowCount: 2,
          showLeadMarker: true,
        },
      ],
      measurementCallout: {
        from: [119.52, 25.2],
        to: [120.48, 24.48],
        label: '~70 nmi (130 km)',
        startFrame: 36,
      },
      locations: [
        {
          id: 'e2m-taipei',
          label: 'Taipei',
          coordinates: [121.56, 25.03],
          variant: 'capital',
          role: 'hub',
          priority: 95,
          preferredDirection: 'E',
          startFrame: 16,
        },
        {
          id: 'e2m-xiamen',
          label: 'Xiamen',
          coordinates: [118.08, 24.48],
          variant: 'port',
          role: 'city',
          priority: 82,
          preferredDirection: 'NW',
          startFrame: 26,
        },
      ],
      waterLabels: [
        {
          id: 'e2m-wl',
          text: 'Taiwan Strait',
          coordinates: [119.95, 23.8],
          angleDeg: -50,
          fontSize: 13,
          startFrame: 18,
          kind: 'water',
        },
      ],
      kicker: 'REGION 01 — TAIWAN STRAIT',
      headline: 'First Island Chain',
      subtitle: 'Matched orbital-to-regional terrain transition',
      captionSource: 'Imagery: NASA Visible Earth · Vectors: Natural Earth 1:10m',
    }}
  />
);
