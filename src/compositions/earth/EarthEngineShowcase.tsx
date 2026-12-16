import React from 'react';
import { TransitionSeries } from '@remotion/transitions';
import type { TransitionPresentation } from '@remotion/transitions';
import { EarthGlobe } from '../../components/earth/EarthGlobe';
import { EarthToMapTransition } from '../../components/earth/EarthToMapTransition';
import {
  DOCUMENTARY_TRANSITIONS,
  getDocumentaryTiming,
} from '../../components/transitions/DocumentaryTransitions';
import { BRAND } from '../../theme/brand';

export const EARTH_ENGINE_SHOWCASE_META = {
  id: 'EarthEngineShowcase',
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 900, // 180 + 180 + 210 + 210 + 180 - 4*15 = 900f (30.0s)
} as const;

export const EARTH_ENGINE_SCENE_DURATIONS = {
  orbitalNight: 180,
  globalRoutes: 180,
  taiwanHandoff: 210,
  europeHandoff: 210,
  historicalGlobe: 180,
} as const;

export const EARTH_ENGINE_TRANSITION_FRAMES = 15;

const SUEZ_MALACCA_MARITIME: readonly [number, number][] = [
  [32.3, 31.27],
  [38.2, 21.6],
  [43.33, 12.58],
  [51.5, 13.0],
  [72.88, 19.08],
  [77.5, 7.6],
  [95.0, 6.0],
  [100.3, 3.8],
  [103.82, 1.35],
];

const PACIFIC_ANTIMERIDIAN_ARC: readonly [number, number][] = [
  [139.69, 35.69],
  [-118.24, 34.05],
];

const ANCIENT_MED_SEA_LANE: readonly [number, number][] = [
  [29.92, 31.3],
  [22.2, 34.4],
  [12.3, 36.9],
  [11.2, 38.4],
  [12.15, 41.55],
];

const ANCIENT_INDIAN_MONSOON_LANE: readonly [number, number][] = [
  [29.92, 30.8],
  [38.5, 21.5],
  [45.0, 12.6],
  [54.0, 13.5],
  [70.2, 20.6],
];

/**
 * 30-second master Phase 4B showcase demonstrating:
 * 1. Satellite Day/Night Terminator & Clouds
 * 2. Strategic Dark Navigable Sea Lanes + Antimeridian Pacific Great-Circle Arcs
 * 3. Seamless Globe-to-Map Transition #1 -> Taiwan Strait (Satellite)
 * 4. Seamless Globe-to-Map Transition #2 -> Eastern Europe (Strategic Dark)
 * 5. Historical Archival Parchment Globe (Coastline-Only, Zero Modern Borders)
 */
export const EarthEngineShowcase: React.FC = () => {
  const fade = DOCUMENTARY_TRANSITIONS.fade() as unknown as TransitionPresentation<
    Record<string, unknown>
  >;

  return (
    <TransitionSeries>
      {/* ACT 1: Orbital Satellite & Day/Night City Lights */}
      <TransitionSeries.Sequence durationInFrames={EARTH_ENGINE_SCENE_DURATIONS.orbitalNight}>
        <EarthGlobe
          theme="satellite"
          quality="medium"
          sunDirection={[4.2, 1.4, 4.4]}
          nightLightsIntensity={1.65}
          ambientIntensity={0.22}
          atmosphereIntensity={0.62}
          cameraKeyframes={[
            { frame: 0, lon: 20, lat: 24, distance: 6.0, tiltDeg: 10, rollDeg: -3 },
            { frame: 180, lon: 56, lat: 26, distance: 4.9, tiltDeg: 2, rollDeg: 0, earthRotationDeg: 6 },
          ]}
          markers={[
            { id: 'a1-cairo', label: 'Cairo', lat: 30.04, lon: 31.24, startFrame: 22 },
            { id: 'a1-hormuz', label: 'Hormuz', lat: 26.58, lon: 56.25, startFrame: 42 },
            { id: 'a1-mumbai', label: 'Mumbai', lat: 19.08, lon: 72.88, startFrame: 62 },
          ]}
          kicker="ACT 01 — ORBITAL SATELLITE"
          headline="Solar Terminator & City Lights"
          subtitle="Blended NASA Blue Marble, elevation hillshading & night illumination"
          captionSource="NASA Visible Earth & Black Marble · Natural Earth 50m (Public Domain)"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(EARTH_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 2: Maritime Corridors vs Antimeridian Aviation Great-Circle Arcs */}
      <TransitionSeries.Sequence durationInFrames={EARTH_ENGINE_SCENE_DURATIONS.globalRoutes}>
        <EarthGlobe
          theme="strategic-dark"
          quality="medium"
          sunDirection={[-4.2, 2.6, -3.5]}
          cameraKeyframes={[
            { frame: 0, lon: 84, lat: 20, distance: 5.8, tiltDeg: 6 },
            { frame: 95, lon: 132, lat: 28, distance: 5.6, tiltDeg: 4 },
            { frame: 180, lon: 174, lat: 35, distance: 6.0, tiltDeg: 3 },
          ]}
          routes={[
            {
              id: 'a2-maritime',
              kind: 'maritime',
              coordinates: SUEZ_MALACCA_MARITIME,
              startFrame: 8,
              drawFrames: 70,
              color: BRAND.colors.goldAccent,
            },
            {
              id: 'a2-pacific-arc',
              kind: 'aviation',
              coordinates: PACIFIC_ANTIMERIDIAN_ARC,
              startFrame: 56,
              drawFrames: 76,
              color: '#38BDF8',
              maxAltitude: 0.34,
            },
          ]}
          markers={[
            { id: 'a2-sg', label: 'Singapore', lat: 1.35, lon: 103.82, startFrame: 22 },
            { id: 'a2-tyo', label: 'Tokyo', lat: 35.69, lon: 139.69, startFrame: 56 },
            { id: 'a2-lax', label: 'Los Angeles', lat: 34.05, lon: -118.24, startFrame: 100 },
          ]}
          kicker="ACT 02 — GLOBAL CORRIDORS"
          headline="Sea Lanes & Pacific Geodesics"
          subtitle="Surface shipping paths contrasted with antimeridian air arcs"
          captionSource="Navigable maritime waypoints vs. d3-geo great-circle arcs"
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(EARTH_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 3: Globe-to-Map Transition #1 -> Taiwan Strait (Satellite) */}
      <TransitionSeries.Sequence durationInFrames={EARTH_ENGINE_SCENE_DURATIONS.taiwanHandoff}>
        <EarthToMapTransition
          region="taiwan-strait"
          earthTheme="satellite"
          mapStyle="satellite"
          quality="medium"
          handoffFrame={86}
          handoffDurationFrames={24}
          startView={{ lon: 94, lat: 18, distance: 6.1, tiltDeg: 9, rollDeg: -2 }}
          earthOverrides={{ sunDirection: [-3.2, 2.5, -5.0] }}
          earthHighlights={[
            { isoId: '158', color: BRAND.colors.goldAccent, startFrame: 18, borderDrawFrames: 24, fillOpacity: 0.32 },
            { isoId: '156', color: BRAND.colors.conflictAccent, startFrame: 28, borderDrawFrames: 26, fillOpacity: 0.16 },
          ]}
          earthMarkers={[
            { id: 'a3-tw', label: 'Taipei', lat: 25.03, lon: 121.56, startFrame: 34 },
          ]}
          earthKicker="ACT 03 — ORBITAL APPROACH"
          earthHeadline="Targeting the Taiwan Strait"
          earthSubtitle="Space-to-regional descent locking onto 1:10m satellite terrain"
          earthCaptionSource="NASA Visible Earth · Natural Earth 50m/10m"
          mapProps={{
            keyframes: [
              { frame: 0, lonLat: [120.5, 24.5], zoom: 1.06 },
              { frame: 120, lonLat: [120.8, 24.6], zoom: 1.62 },
            ],
            routes: [
              {
                id: 'a3-strait-lane',
                coordinates: [
                  [117.3, 21.4],
                  [118.8, 23.2],
                  [119.65, 24.45],
                  [120.6, 25.8],
                  [123.0, 28.0],
                ],
                color: BRAND.colors.goldAccent,
                startFrame: 10,
                drawFrames: 50,
                strokeWidth: 3.2,
                arrowCount: 2,
                showLeadMarker: true,
              },
            ],
            measurementCallout: {
              from: [119.52, 25.2],
              to: [120.48, 24.48],
              label: '~70 nmi (130 km)',
              startFrame: 32,
            },
            locations: [
              {
                id: 'a3-taipei',
                label: 'Taipei',
                coordinates: [121.56, 25.03],
                variant: 'capital',
                role: 'hub',
                priority: 95,
                preferredDirection: 'E',
                startFrame: 14,
              },
              {
                id: 'a3-xiamen',
                label: 'Xiamen',
                coordinates: [118.08, 24.48],
                variant: 'port',
                role: 'city',
                priority: 82,
                preferredDirection: 'NW',
                startFrame: 24,
              },
            ],
            waterLabels: [
              {
                id: 'a3-wl',
                text: 'Taiwan Strait',
                coordinates: [119.95, 23.8],
                angleDeg: -50,
                fontSize: 13,
                startFrame: 14,
                kind: 'water',
              },
            ],
            kicker: 'ACT 03 — TAIWAN STRAIT',
            headline: 'First Island Chain',
            subtitle: 'Matched handoff into 1:10m satellite terrain map',
            captionSource: 'Imagery: NASA Visible Earth · Vectors: Natural Earth 1:10m',
          }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(EARTH_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 4: Globe-to-Map Transition #2 -> Eastern Europe (Strategic Dark) */}
      <TransitionSeries.Sequence durationInFrames={EARTH_ENGINE_SCENE_DURATIONS.europeHandoff}>
        <EarthToMapTransition
          region="eastern-europe"
          earthTheme="strategic-dark"
          mapStyle="strategic-dark"
          quality="medium"
          handoffFrame={86}
          handoffDurationFrames={24}
          startView={{ lon: 2, lat: 46, distance: 5.9, tiltDeg: 10, rollDeg: 2 }}
          earthOverrides={{ sunDirection: [3.6, 3.5, -2.5] }}
          earthHighlights={[
            { isoId: '804', color: BRAND.colors.goldAccent, startFrame: 18, borderDrawFrames: 24, fillOpacity: 0.3 },
            { isoId: '616', color: '#38BDF8', startFrame: 26, borderDrawFrames: 22, fillOpacity: 0.22 },
            { isoId: '112', color: BRAND.colors.conflictAccent, startFrame: 34, borderDrawFrames: 22, fillOpacity: 0.26, hatched: true },
          ]}
          earthMarkers={[
            { id: 'a4-kyiv', label: 'Kyiv', lat: 50.45, lon: 30.52, startFrame: 30 },
          ]}
          earthKicker="ACT 04 — STRATEGIC APPROACH"
          earthHeadline="Eastern European Frontier"
          earthSubtitle="Continuous camera transition into strategic regional vectors"
          earthCaptionSource="Natural Earth 1:50m -> 1:10m Strategic Terrain"
          mapProps={{
            keyframes: [
              { frame: 0, lonLat: [25.5, 49.0], zoom: 1.06 },
              { frame: 120, lonLat: [27.5, 48.6], zoom: 1.38 },
            ],
            routes: [
              {
                id: 'a4-grain',
                coordinates: [
                  [30.73, 46.45],
                  [30.65, 45.4],
                  [29.95, 44.3],
                  [29.15, 43.1],
                  [28.9, 41.9],
                  [29.12, 41.25],
                ],
                color: BRAND.colors.goldAccent,
                startFrame: 12,
                drawFrames: 50,
                strokeWidth: 3.1,
                arrowCount: 2,
                showLeadMarker: true,
              },
            ],
            locations: [
              {
                id: 'a4-map-kyiv',
                label: 'Kyiv',
                coordinates: [30.52, 50.45],
                variant: 'capital',
                role: 'hub',
                priority: 95,
                preferredDirection: 'NE',
                startFrame: 14,
              },
              {
                id: 'a4-map-odesa',
                label: 'Odesa',
                coordinates: [30.73, 46.48],
                variant: 'port',
                role: 'hub',
                priority: 86,
                preferredDirection: 'NE',
                startFrame: 22,
              },
              {
                id: 'a4-map-warsaw',
                label: 'Warsaw',
                coordinates: [21.01, 52.23],
                variant: 'capital',
                role: 'hub',
                priority: 88,
                preferredDirection: 'SW',
                startFrame: 28,
              },
            ],
            waterLabels: [
              {
                id: 'a4-black-sea',
                text: 'Black Sea',
                coordinates: [33.8, 43.3],
                angleDeg: 0,
                fontSize: 19,
                startFrame: 16,
                kind: 'water',
              },
            ],
            kicker: 'ACT 04 — BLACK SEA CORRIDOR',
            headline: 'Eastern European Theater',
            subtitle: 'Aligned 1:10m geopolitical borders & maritime grain lanes',
            captionSource: 'Vectors: Natural Earth 1:10m · Elevation: 50m Shaded Relief',
          }}
        />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade}
        timing={getDocumentaryTiming(EARTH_ENGINE_TRANSITION_FRAMES, 'linear')}
      />

      {/* ACT 5: Historical Archival Paper Globe (Coastline-Only, Zero Modern Borders) */}
      <TransitionSeries.Sequence durationInFrames={EARTH_ENGINE_SCENE_DURATIONS.historicalGlobe}>
        <EarthGlobe
          theme="historical-paper"
          quality="medium"
          borderMode="coastline-only"
          sunDirection={[4.2, 3.0, -3.2]}
          cameraKeyframes={[
            { frame: 0, lon: 20, lat: 31, distance: 5.1, tiltDeg: 6 },
            { frame: 180, lon: 48, lat: 24, distance: 4.7, tiltDeg: 2 },
          ]}
          routes={[
            {
              id: 'a5-med',
              kind: 'maritime',
              coordinates: ANCIENT_MED_SEA_LANE,
              startFrame: 12,
              drawFrames: 55,
              color: '#9E312B',
            },
            {
              id: 'a5-indian',
              kind: 'maritime',
              coordinates: ANCIENT_INDIAN_MONSOON_LANE,
              startFrame: 32,
              drawFrames: 60,
              color: '#9E312B',
            },
          ]}
          markers={[
            { id: 'a5-rome', label: 'Rome', lat: 41.9, lon: 12.48, startFrame: 22 },
            { id: 'a5-alex', label: 'Alexandria', lat: 31.2, lon: 29.92, startFrame: 30 },
            { id: 'a5-aden', label: 'Aden', lat: 12.78, lon: 45.03, startFrame: 52 },
          ]}
          labels={[
            { id: 'a5-mare', text: 'MARE NOSTRUM', lat: 34.4, lon: 17.6, fontSize: 15, startFrame: 18 },
            { id: 'a5-ery', text: 'ERYTHRAEAN SEA', lat: 14.5, lon: 58.0, fontSize: 15, startFrame: 40 },
          ]}
          kicker="ACT 05 — HISTORICAL ARCHIVAL GLOBE"
          headline="The Pre-Modern Trade Sphere"
          subtitle="Engraved pre-modern sea routes"
          captionSource="Physical Coastlines Only · Natural Earth 50m Shaded Relief"
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
