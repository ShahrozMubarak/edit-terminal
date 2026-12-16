import React, { useMemo } from 'react';
import { AbsoluteFill } from 'remotion';
import { AnimatedBarChart } from '../../components/charts/AnimatedBarChart';
import { AnimatedLineChart } from '../../components/charts/AnimatedLineChart';
import { AnimatedStatCounter } from '../../components/charts/AnimatedStatCounter';
import {
  HistoricalTimeline,
  TimelineMilestone,
} from '../../components/charts/HistoricalTimeline';
import { SourceCitation } from '../../components/ui/DocumentaryChrome';
import {
  computeRouteDistanceKm,
  HORMUZ_FEEDER_COORDS,
  MARITIME_ROUTE_COORDS,
  sampleGeodesicRoute,
} from '../../geo/worldData';
import { BRAND } from '../../theme/brand';

export const CHARTS_TIMELINES_SHOWCASE_META = {
  id: 'ChartsTimelinesShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 360,
} as const;

// Verified historical maritime canal milestones (dates & factual events only)
const CANAL_TIMELINE: readonly TimelineMilestone[] = [
  {
    year: '1869',
    title: 'Suez Canal Opens',
    detail: 'Connects the Mediterranean and Red Sea without rounding Africa.',
    accent: 'gold',
  },
  {
    year: '1914',
    title: 'Panama Canal Opens',
    detail: 'Links the Atlantic and Pacific Oceans across Central America.',
    accent: 'gold',
  },
  {
    year: '1956',
    title: 'Suez Crisis',
    detail: 'Canal closure temporarily halts direct Europe–Asia sea transit.',
    accent: 'conflict',
  },
  {
    year: '2015',
    title: 'New Suez Expansion',
    detail: 'Parallel bypass channel doubles two-way transit capacity.',
    accent: 'gold',
  },
];

export const ChartsTimelinesShowcase: React.FC = () => {
  const {
    mainTrunkKm,
    capeDetourKm,
    hormuzLegKm,
    cumulativeKmSeries,
  } = useMemo(() => {
    const main = Math.round(
      computeRouteDistanceKm(sampleGeodesicRoute(MARITIME_ROUTE_COORDS, 16))
    );
    // Verified Cape of Good Hope waypoints (Rotterdam -> English Channel -> Cape Verde -> Cape of Good Hope -> Singapore)
    const capeCoords: [number, number][] = [
      [4.48, 51.92],
      [-5.2, 49.0],
      [-20.0, 15.0],
      [18.47, -34.36],
      [60.0, -20.0],
      [103.82, 1.35],
    ];
    const cape = Math.round(
      computeRouteDistanceKm(sampleGeodesicRoute(capeCoords, 16))
    );
    const hormuz = Math.round(
      computeRouteDistanceKm(sampleGeodesicRoute(HORMUZ_FEEDER_COORDS, 16))
    );

    const rotToGib = Math.round(
      computeRouteDistanceKm(
        sampleGeodesicRoute(MARITIME_ROUTE_COORDS.slice(0, 6), 12)
      )
    );
    const rotToSuez = Math.round(
      computeRouteDistanceKm(
        sampleGeodesicRoute(MARITIME_ROUTE_COORDS.slice(0, 8), 12)
      )
    );
    const rotToMumbai = Math.round(
      computeRouteDistanceKm(
        sampleGeodesicRoute(MARITIME_ROUTE_COORDS.slice(0, 12), 12)
      )
    );

    return {
      mainTrunkKm: main,
      capeDetourKm: cape,
      hormuzLegKm: hormuz,
      cumulativeKmSeries: [
        { label: 'Rotterdam', value: 0 },
        { label: 'Gibraltar', value: rotToGib },
        { label: 'Suez', value: rotToSuez },
        { label: 'Mumbai', value: rotToMumbai },
        { label: 'Singapore', value: main },
      ],
    };
  }, []);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.background,
        padding: `40px ${BRAND.layout.safeX}px 64px ${BRAND.layout.safeX}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top KPI Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 28 }}>
        <div>
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: BRAND.colors.goldAccent,
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            COMPONENT SHOWCASE // CHARTS & TIMELINES
          </div>
          <div
            style={{
              fontFamily: BRAND.fonts.displaySerif,
              fontSize: 42,
              fontWeight: 700,
              color: BRAND.colors.primaryText,
            }}
          >
            Geodesic Corridor Metrics & Historical Milestones
          </div>
        </div>

        <div style={{ display: 'flex', gap: 20 }}>
          <AnimatedStatCounter
            label="SUEZ CORRIDOR"
            value={mainTrunkKm}
            unit="km"
            startFrame={8}
            durationFrames={48}
            accent="gold"
          />
          <AnimatedStatCounter
            label="CAPE DETOUR"
            value={capeDetourKm}
            unit="km"
            startFrame={16}
            durationFrames={48}
            accent="conflict"
          />
        </div>
      </div>

      {/* Middle Bar + Line Charts */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 32 }}>
        <AnimatedBarChart
          title="Sea-Lane Distance Comparison"
          unit="km"
          width={860}
          height={330}
          startFrame={24}
          data={[
            { label: 'Cape of Good Hope Detour', value: capeDetourKm },
            { label: 'Suez – Red Sea Corridor', value: mainTrunkKm, highlight: true },
            { label: 'Hormuz – Mumbai Feeder', value: hormuzLegKm },
          ]}
          source="Computed via WGS84 geodesic interpolation (d3-geo)"
        />

        <AnimatedLineChart
          title="Cumulative Route Distance from Rotterdam"
          unit="km"
          width={860}
          height={330}
          startFrame={36}
          drawFrames={90}
          data={cumulativeKmSeries}
          source="Milestones along Natural Earth sea-lane waypoints"
        />
      </div>

      {/* Bottom Historical Timeline */}
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <HistoricalTimeline
          milestones={CANAL_TIMELINE}
          startFrame={90}
          drawFrames={110}
          width={1720}
        />
      </div>

      <SourceCitation text="Geodesic metrics: d3-geo WGS84 · Historical dates: Suez & Panama Canal records" />
    </AbsoluteFill>
  );
};
