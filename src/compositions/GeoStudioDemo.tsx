import React, { useMemo } from 'react';
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { buildProjectedWorldMap } from '../geo/worldData';
import { BRAND, DEMO_VIDEO } from '../theme/brand';
import { AnalystCharacter } from '../components/characters/AnalystCharacter';
import { StrategicMap } from '../components/map/StrategicMap';
import {
  LowerThird,
  SourceCitation,
  TitleOverlay,
} from '../components/ui/DocumentaryChrome';

const OverviewScene: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <StrategicMap
        startZoom={1.0}
        endZoom={1.14}
        zoomStartFrame={0}
        zoomEndFrame={DEMO_VIDEO.scenes.overviewFrames}
        highlightStartFrame={12}
        routeStartFrame={42}
        routeEndFrame={155}
        showLabels={false}
      />

      <TitleOverlay
        kicker="GEOSTUDIO // MARITIME GEOGRAPHY"
        headline="The Europe–Asia Maritime Corridor"
        subtitle="Tracking strategic littoral states and chokepoints from the North Sea through the Suez Canal and Bab el-Mandeb to Singapore."
        enterFrame={8}
      />

      <LowerThird
        tag="KEY LEGEND"
        title="Gold: Corridor Hubs · Crimson: Chokepoint Littorals"
        accent="gold"
      />

      <SourceCitation text="Map data: Natural Earth 110m (Public Domain)" />
    </AbsoluteFill>
  );
};

const CorridorZoomScene: React.FC = () => {
  const { routeDistanceKm } = useMemo(
    () => buildProjectedWorldMap(BRAND.layout.width, BRAND.layout.height),
    []
  );

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <StrategicMap
        startZoom={1.15}
        endZoom={2.15}
        zoomStartFrame={0}
        zoomEndFrame={105}
        highlightStartFrame={0}
        routeStartFrame={18}
        routeEndFrame={150}
        showLabels={true}
      />

      <LowerThird
        tag="STRATEGIC CHOKEPOINTS"
        title="Gibraltar · Suez Canal · Bab el-Mandeb"
        metricLabel="GEODESIC CORRIDOR"
        metricValue={`${routeDistanceKm.toLocaleString('en-US')} km`}
        accent="conflict"
      />

      <SourceCitation text="Waypoints: Natural Earth 110m & WGS84 Geodesic Interpolation" />
    </AbsoluteFill>
  );
};

const AnalystBriefingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSettle = spring({
    frame: Math.max(0, frame - 6),
    fps,
    config: { damping: 200, stiffness: 130, mass: 1 },
  });

  const bullets = [
    'Offline Natural Earth TopoJSON rendered via D3-Geo',
    'Deterministic camera zoom & geodesic route animation',
    'Modular SVG cutout presenter with parametric expressions',
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.background,
        padding: `${BRAND.layout.safeY}px ${BRAND.layout.safeX}px`,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 64,
      }}
    >
      {/* Left Briefing Panel */}
      <div
        style={{
          flex: 1,
          maxWidth: 960,
          padding: '44px 48px',
          backgroundColor: BRAND.colors.secondaryBackground,
          border: `1px solid ${BRAND.colors.borderSubtle}`,
          borderTop: `4px solid ${BRAND.colors.goldAccent}`,
          borderRadius: 8,
          opacity: cardSettle,
          transform: `translateY(${interpolate(cardSettle, [0, 1], [18, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 15,
            fontWeight: 600,
            letterSpacing: '0.14em',
            color: BRAND.colors.goldAccent,
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          GEOSTUDIO // PRODUCTION ENGINE READY
        </div>
        <h1
          style={{
            fontFamily: BRAND.fonts.displaySerif,
            fontSize: 54,
            fontWeight: 700,
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            color: BRAND.colors.primaryText,
            margin: '0 0 28px 0',
          }}
        >
          Built for Code-First Documentary Storytelling
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {bullets.map((item, idx) => {
            const itemProgress = spring({
              frame: Math.max(0, frame - (16 + idx * 7)),
              fps,
              config: { damping: 200, stiffness: 150, mass: 0.9 },
            });
            return (
              <div
                key={item}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 16,
                  opacity: itemProgress,
                  transform: `translateX(${interpolate(itemProgress, [0, 1], [-12, 0])}px)`,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor:
                      idx === 1
                        ? BRAND.colors.conflictAccent
                        : BRAND.colors.goldAccent,
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    fontFamily: BRAND.fonts.uiSans,
                    fontSize: 24,
                    lineHeight: 1.4,
                    color: BRAND.colors.primaryText,
                  }}
                >
                  {item}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right Cutout Analyst Presenter */}
      <div
        style={{
          width: 460,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            padding: '24px 36px 8px 36px',
            borderRadius: 12,
            backgroundColor: 'rgba(16, 31, 51, 0.72)',
            border: `1px solid ${BRAND.colors.borderSubtle}`,
          }}
        >
          <AnalystCharacter expression="speaking" glasses scale={1.15} />
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: BRAND.fonts.mono,
            fontSize: 14,
            letterSpacing: '0.12em',
            color: BRAND.colors.goldAccent,
            textTransform: 'uppercase',
          }}
        >
          ANALYST RIG // 1080P 30 FPS
        </div>
      </div>

      <SourceCitation text="GeoStudio Validation Demo · 15s @ 1080p 30 FPS" />
    </AbsoluteFill>
  );
};

export const GeoStudioDemo: React.FC = () => {
  const { overviewFrames, corridorFrames, briefingFrames, transitionFrames } =
    DEMO_VIDEO.scenes;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={overviewFrames}>
          <OverviewScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={corridorFrames}>
          <CorridorZoomScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={linearTiming({ durationInFrames: transitionFrames })}
        />

        <TransitionSeries.Sequence durationInFrames={briefingFrames}>
          <AnalystBriefingScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
