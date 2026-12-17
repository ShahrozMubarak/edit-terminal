import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { TransitionPresentation } from '@remotion/transitions';
import { TransitionSeries } from '@remotion/transitions';
import { z } from 'zod';
import { ArchivalScene } from '../components/archival/ArchivalScene';
import { CanvasLayersOverlay } from '../components/canvas/CanvasLayersOverlay';
import { CartoonScene } from '../components/cartoon/CartoonScene';
import { CinematicScene } from '../components/cinematic/CinematicScene';
import { GraphicsScene } from '../components/graphics/GraphicsScene';
import { DocumentaryCharacter } from '../components/characters/DocumentaryCharacter';
import { AnimatedBarChart } from '../components/charts/AnimatedBarChart';
import { AnimatedStatCounter } from '../components/charts/AnimatedStatCounter';
import { EarthGlobe } from '../components/earth/EarthGlobe';
import { EarthToMapTransition } from '../components/earth/EarthToMapTransition';
import { RegionalTerrainMap } from '../components/map/RegionalTerrainMap';
import { CinematicMapV2 } from '../components/map/v2/CinematicMapV2';
import { CountrySymbol } from '../components/symbols/CountrySymbol';
import {
  DOCUMENTARY_TRANSITIONS,
  getDocumentaryTiming,
} from '../components/transitions/DocumentaryTransitions';
import { LowerThird, TitleOverlay } from '../components/ui/DocumentaryChrome';
import { SourceCitationBadge } from '../components/ui/DocumentaryTitles';
import { SubtitleCaption } from '../components/ui/SubtitleCaption';
import {
  computeSceneStartFrames,
  EpisodeManifest,
  EpisodeManifestSchema,
  EpisodeScene,
  resolveEarthCameraKeyframes,
  resolveSceneCameraKeyframes,
} from '../schemas/episode';
import { BRAND } from '../theme/brand';
import { ThemeProvider } from '../theme/ThemeProvider';

export const DocumentaryEpisodePropsSchema = z.object({
  manifest: EpisodeManifestSchema,
});

export type DocumentaryEpisodeProps = z.infer<
  typeof DocumentaryEpisodePropsSchema
>;

const DataBriefingSceneView: React.FC<{ scene: EpisodeScene }> = ({ scene }) => {
  const briefing = scene.dataBriefing;
  if (!briefing) return null;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.background,
        padding: `52px ${BRAND.layout.safeX}px 124px ${BRAND.layout.safeX}px`,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Header + KPI Strip */}
      <div>
        <div
          style={{
            fontFamily: BRAND.fonts.mono,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.14em',
            color: BRAND.colors.goldAccent,
            textTransform: 'uppercase',
            marginBottom: 8,
          }}
        >
          {scene.overlays.kicker ?? 'DATA BRIEFING'}
        </div>
        <div
          style={{
            fontFamily: BRAND.fonts.displaySerif,
            fontSize: 48,
            fontWeight: 700,
            color: BRAND.colors.primaryText,
            marginBottom: 24,
          }}
        >
          {scene.overlays.title}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
          {briefing.kpis.map((kpi, idx) => (
            <AnimatedStatCounter
              key={kpi.label}
              label={kpi.label}
              value={kpi.value}
              unit={kpi.unit}
              subtitle={kpi.subtitle}
              accent={kpi.accent ?? 'gold'}
              startFrame={10 + idx * 8}
              durationFrames={45}
            />
          ))}
        </div>
      </div>

      {/* Bar Comparison + Top Importer Flags */}
      <div style={{ display: 'flex', gap: 32, alignItems: 'stretch' }}>
        <div style={{ flex: 1.25 }}>
          <AnimatedBarChart
            title={briefing.barTitle}
            unit={briefing.barUnit}
            data={briefing.bars}
            width={980}
            height={285}
            startFrame={32}
            drawFrames={55}
            source={scene.overlays.citation}
          />
        </div>

        <div
          style={{
            flex: 0.95,
            padding: '24px 28px',
            backgroundColor: BRAND.colors.secondaryBackground,
            border: `1px solid ${BRAND.colors.borderSubtle}`,
            borderRadius: 8,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.uiSans,
              fontSize: 22,
              fontWeight: 700,
              color: BRAND.colors.primaryText,
            }}
          >
            Top Asian Destination Markets
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
            {briefing.flags.map((flag, i) => (
              <CountrySymbol
                key={flag.code}
                code={flag.code}
                label={flag.label}
                size={96}
                accent="gold"
                startFrame={42 + i * 7}
                pulse={false}
              />
            ))}
          </div>
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 12,
              color: BRAND.colors.mutedText,
            }}
          >
            Primary crude & condensate importers (EIA 2024)
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const AnalystOutroSceneView: React.FC<{ scene: EpisodeScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardSettle = spring({
    frame: Math.max(0, frame - 8),
    fps,
    config: { damping: 200, stiffness: 130, mass: 1 },
  });

  const charConfig = scene.character ?? {
    role: 'analyst' as const,
    expression: 'speaking' as const,
    pose: 'explaining' as const,
    prop: 'dossier' as const,
    glasses: true,
  };

  const takeaways = (scene.overlays.subtitle ?? '').split(' · ').filter(Boolean);

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      {/* Subtle Faded Terrain Backdrop */}
      <img
        src={staticFile('maps/hormuz-relief.jpg')}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0.16,
        }}
      />

      <AbsoluteFill
        style={{
          padding: `64px ${BRAND.layout.safeX}px 128px ${BRAND.layout.safeX}px`,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 56,
        }}
      >
        <div
          style={{
            flex: 1,
            maxWidth: 1020,
            padding: '44px 48px',
            backgroundColor: 'rgba(16, 31, 51, 0.94)',
            border: `1px solid ${BRAND.colors.borderSubtle}`,
            borderTop: `4px solid ${BRAND.colors.goldAccent}`,
            borderRadius: 8,
            opacity: cardSettle,
            transform: `translateY(${interpolate(cardSettle, [0, 1], [16, 0])}px)`,
          }}
        >
          <div
            style={{
              fontFamily: BRAND.fonts.mono,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: BRAND.colors.goldAccent,
              textTransform: 'uppercase',
              marginBottom: 14,
            }}
          >
            {scene.overlays.kicker ?? 'CONCLUSION'}
          </div>
          <div
            style={{
              fontFamily: BRAND.fonts.displaySerif,
              fontSize: 54,
              fontWeight: 700,
              lineHeight: 1.08,
              color: BRAND.colors.primaryText,
              marginBottom: 28,
            }}
          >
            {scene.overlays.title}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {takeaways.map((point, idx) => (
              <div
                key={point}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 2,
                    backgroundColor:
                      idx === 3
                        ? BRAND.colors.conflictAccent
                        : BRAND.colors.goldAccent,
                  }}
                />
                <div
                  style={{
                    fontFamily: BRAND.fonts.uiSans,
                    fontSize: 23,
                    color: BRAND.colors.primaryText,
                  }}
                >
                  {point}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            padding: '22px 36px 8px 36px',
            borderRadius: 12,
            backgroundColor: 'rgba(16, 31, 51, 0.85)',
            border: `1px solid ${BRAND.colors.borderSubtle}`,
          }}
        >
          <DocumentaryCharacter
            role={charConfig.role}
            expression={charConfig.expression}
            pose={charConfig.pose}
            prop={charConfig.prop}
            glasses={charConfig.glasses ?? true}
            scale={1.1}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const SceneRenderer: React.FC<{ scene: EpisodeScene }> = ({ scene }) => {
  const frame = useCurrentFrame();
  const isMapV2 =
    scene.sceneType === 'cinematic-map-v2' || Boolean(scene.geo?.mapStyle);
  const isEarthToMap =
    scene.sceneType === 'earth-to-map' ||
    Boolean(scene.earth?.transitionToMap?.enabled);
  const isEarthGlobe = scene.sceneType === 'earth-globe';
  const isCartoonScene =
    scene.sceneType === 'cartoon-scene' && Boolean(scene.cartoon);
  const isArchivalScene =
    scene.sceneType === 'archival-scene' && Boolean(scene.archival);
  const isGraphicsScene =
    scene.sceneType === 'graphics-scene' && Boolean(scene.graphics);
  const isCinematicScene =
    scene.sceneType === 'cinematic-scene' && Boolean(scene.cinematic);

  const titleFadeOut =
    scene.sceneType === 'world-zoom'
      ? interpolate(frame, [135, 170], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

  if (isEarthToMap && scene.earth?.transitionToMap) {
    const earth = scene.earth;
    const tMap = earth.transitionToMap!;
    const showSubs =
      scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <EarthToMapTransition
          region={tMap.region}
          earthTheme={earth.theme}
          mapStyle={tMap.mapStyle}
          quality={earth.quality}
          renderMode={earth.renderMode}
          handoffFrame={tMap.handoffFrame}
          handoffDurationFrames={tMap.handoffDurationFrames}
          startView={
            earth.startLatLon
              ? {
                  lat: earth.startLatLon[0],
                  lon: earth.startLatLon[1],
                  distance: earth.startDistance ?? 6.2,
                }
              : undefined
          }
          earthHighlights={earth.highlights}
          earthRoutes={earth.routes}
          earthMarkers={earth.markers}
          earthLabels={earth.labels}
          showClouds={earth.showClouds}
          atmosphereIntensity={earth.atmosphereIntensity}
          borderMode={earth.borderMode}
          earthKicker={scene.overlays.kicker}
          earthHeadline={scene.overlays.title}
          earthSubtitle={scene.overlays.subtitle}
          earthCaptionSource={scene.overlays.citation}
          mapProps={
            scene.geo
              ? {
                  keyframes: scene.camera
                    ? resolveSceneCameraKeyframes(scene.camera, scene.durationInFrames)
                    : undefined,
                  highlights: scene.geo.highlights,
                  routes: scene.geo.routes,
                  locations: scene.geo.locations,
                  waterLabels: scene.geo.waterLabels,
                  labelSolverZoom: scene.geo.labelZoomRef,
                  kicker: scene.overlays.kicker,
                  headline: scene.overlays.title,
                  subtitle: scene.overlays.subtitle,
                  captionSource: scene.overlays.citation,
                  measurementCallout: scene.geo.measurementCallout,
                  terrainIntensity: scene.geo.terrainIntensity,
                  borderStyle: scene.geo.borderStyle,
                  atmosphereIntensity: scene.geo.atmosphereIntensity,
                  filmGrainIntensity: scene.geo.filmGrainIntensity,
                  showHistoricalChrome: scene.geo.showHistoricalChrome,
                }
              : undefined
          }
        />
        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  if (isCinematicScene && scene.cinematic) {
    const showSubs =
      scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <CinematicScene spec={scene.cinematic} citation={scene.overlays.citation} />
        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  if (isEarthGlobe && scene.earth) {
    const earth = scene.earth;
    const showSubs =
      scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <EarthGlobe
          theme={earth.theme}
          quality={earth.quality}
          renderMode={earth.renderMode}
          textureOverrides={earth.textureOverrides}
          cameraKeyframes={resolveEarthCameraKeyframes(
            earth,
            scene.durationInFrames
          )}
          highlights={earth.highlights}
          routes={earth.routes}
          markers={earth.markers}
          labels={earth.labels}
          sunDirection={earth.sunDirection}
          ambientIntensity={earth.ambientIntensity}
          exposure={earth.exposure}
          specularStrength={earth.specularStrength}
          nightLightsIntensity={earth.nightLightsIntensity}
          atmosphereIntensity={earth.atmosphereIntensity}
          showClouds={earth.showClouds}
          cloudOpacity={earth.cloudOpacity}
          borderMode={earth.borderMode}
          kicker={scene.overlays.kicker}
          headline={scene.overlays.title}
          subtitle={scene.overlays.subtitle}
          captionSource={scene.overlays.citation}
        />
        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  if (isGraphicsScene && scene.graphics) {
    const showSubs =
      scene.narration.trim().length > 0 &&
      scene.overlays.showSubtitles !== false &&
      (!scene.graphics.captions || scene.graphics.captions.length === 0);

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <GraphicsScene
          spec={scene.graphics}
          citation={scene.overlays.citation}
        />
        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  if (isArchivalScene && scene.archival) {
    const showSubs =
      scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <ArchivalScene
          spec={scene.archival}
          kicker={scene.overlays.kicker}
          headline={scene.overlays.title}
          subtitle={scene.overlays.subtitle}
          captionSource={scene.overlays.citation}
        />
        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  if (isCartoonScene && scene.cartoon) {
    const c = scene.cartoon;
    const showSubs =
      scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <CartoonScene
          environment={c.environment}
          timeOfDay={c.timeOfDay}
          layerAssetOverrides={c.layerAssetOverrides}
          actors={c.actors}
          crowd={c.crowd}
          dialogue={c.dialogue}
          props={c.props}
          effects={c.effects}
          cameraKeyframes={c.cameraKeyframes}
          kicker={scene.overlays.kicker}
          headline={scene.overlays.title}
          subtitle={scene.overlays.subtitle}
          captionSource={scene.overlays.citation}
        />
        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  if (isMapV2 && scene.geo) {
    const geo = scene.geo;
    const keyframes = resolveSceneCameraKeyframes(
      scene.camera,
      scene.durationInFrames
    );
    const showSubs =
      scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

    return (
      <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
        <CinematicMapV2
          styleMode={geo.mapStyle ?? 'strategic-dark'}
          region={geo.region}
          cameraMode={
            geo.cameraMode ??
            (geo.projection === 'world-equirectangular'
              ? 'global-dive'
              : 'regional')
          }
          keyframes={keyframes}
          shake={scene.camera?.shake}
          highlights={geo.highlights}
          routes={geo.routes}
          locations={geo.locations}
          waterLabels={geo.waterLabels}
          labelSolverZoom={geo.labelZoomRef}
          kicker={scene.overlays.kicker}
          headline={scene.overlays.title}
          subtitle={scene.overlays.subtitle}
          captionSource={scene.overlays.citation}
          measurementCallout={geo.measurementCallout}
          showNarrowestCallout={geo.showNarrowestCallout}
          regionalRasterPath={geo.regionalRasterPath}
          worldRasterPath={geo.worldRasterPath}
          terrainIntensity={geo.terrainIntensity}
          borderStyle={geo.borderStyle}
          atmosphereIntensity={geo.atmosphereIntensity}
          filmGrainIntensity={geo.filmGrainIntensity}
          showHistoricalChrome={geo.showHistoricalChrome}
        />

        {showSubs ? (
          <SubtitleCaption
            text={scene.narration}
            startFrame={scene.animation.subtitleStartFrame}
          />
        ) : null}
      </AbsoluteFill>
    );
  }

  const showSubs =
    scene.narration.trim().length > 0 && scene.overlays.showSubtitles !== false;

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      {scene.sceneType === 'data-briefing' ? (
        <DataBriefingSceneView scene={scene} />
      ) : scene.sceneType === 'analyst-outro' ? (
        <AnalystOutroSceneView scene={scene} />
      ) : (
        <RegionalTerrainMap scene={scene} />
      )}

      {/* Scene 1 Intro Title Overlay */}
      {scene.sceneType === 'world-zoom' && titleFadeOut > 0.01 ? (
        <div style={{ opacity: titleFadeOut }}>
          <TitleOverlay
            kicker={scene.overlays.kicker ?? 'GEOSTUDIO'}
            headline={scene.overlays.title}
            subtitle={scene.overlays.subtitle ?? ''}
            enterFrame={8}
          />
        </div>
      ) : null}

      {/* Lower Third Positioned Cleanly Above Subtitle Band */}
      {scene.overlays.lowerThirdTitle &&
      (scene.sceneType !== 'world-zoom' || frame > 160) ? (
        <AbsoluteFill style={{ pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 52 }}>
            <LowerThird
              tag={scene.overlays.lowerThirdTag ?? 'KEY CONTEXT'}
              title={scene.overlays.lowerThirdTitle}
              metricLabel={scene.overlays.metricLabel}
              metricValue={scene.overlays.metricValue}
              accent={scene.overlays.accent}
            />
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Top-Right Source Citation Badge (Never Collides with Bottom Subtitles) */}
      <div
        style={{
          position: 'absolute',
          top: 24,
          right: BRAND.layout.safeX,
          pointerEvents: 'none',
        }}
      >
        <SourceCitationBadge label={scene.overlays.citation} />
      </div>

      {/* Bottom Narration Subtitle Bar */}
      {showSubs ? (
        <SubtitleCaption
          text={scene.narration}
          startFrame={scene.animation.subtitleStartFrame}
        />
      ) : null}
    </AbsoluteFill>
  );
};

function resolveTransition(
  type: NonNullable<EpisodeScene['transitionOut']>['type']
): TransitionPresentation<Record<string, unknown>> {
  switch (type) {
    case 'slideRight':
      return DOCUMENTARY_TRANSITIONS.slideRight() as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
    case 'wipeLeft':
      return DOCUMENTARY_TRANSITIONS.wipeLeft() as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
    case 'slateWipe':
      return DOCUMENTARY_TRANSITIONS.slateWipe(
        BRAND.colors.goldAccent
      ) as unknown as TransitionPresentation<Record<string, unknown>>;
    case 'matchZoom':
      return DOCUMENTARY_TRANSITIONS.matchZoom() as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
    case 'paperReveal':
      return DOCUMENTARY_TRANSITIONS.paperReveal() as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
    case 'fade':
    default:
      return DOCUMENTARY_TRANSITIONS.fade() as unknown as TransitionPresentation<
        Record<string, unknown>
      >;
  }
}

/**
 * Reusable data-driven documentary composition engine driven by EpisodeManifest.
 */
export const DocumentaryEpisode: React.FC<DocumentaryEpisodeProps> = ({
  manifest,
}) => {
  const sceneStarts = computeSceneStartFrames(manifest);

  return (
    <ThemeProvider themeId={manifest.themeId} overrides={manifest.themeOverrides}>
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      {/* Background Ambient Underscore (ducked cleanly during narration) */}
      {manifest.musicTrackPath ? (
        <Audio
          src={staticFile(manifest.musicTrackPath)}
          volume={(f) => {
            const isSpeaking = manifest.scenes.some((s, idx) => {
              if (!s.audio) return false;
              const start = sceneStarts[idx] + s.audio.narrationDelayFrames;
              const end = start + s.durationInFrames - 25;
              return f >= start && f <= end;
            });
            return isSpeaking ? 0.14 : 0.34;
          }}
        />
      ) : null}

      {/* Per-Scene Synchronized Narration & SFX Tracks */}
      {manifest.scenes.map((scene, idx) => {
        if (!scene.audio) return null;
        const sceneStart = sceneStarts[idx];
        return (
          <React.Fragment key={`audio-${scene.id}`}>
            <Sequence
              from={sceneStart + scene.audio.narrationDelayFrames}
              durationInFrames={scene.durationInFrames}
            >
              <Audio src={staticFile(scene.audio.narrationPath)} volume={1.0} />
            </Sequence>
            {scene.audio.sfxPath ? (
              <Sequence
                from={sceneStart + scene.audio.sfxDelayFrames}
                durationInFrames={90}
              >
                <Audio src={staticFile(scene.audio.sfxPath)} volume={0.42} />
              </Sequence>
            ) : null}
          </React.Fragment>
        );
      })}

      {/* Visual Timeline */}
      <TransitionSeries>
        {manifest.scenes.map((scene, idx) => {
          const isLast = idx === manifest.scenes.length - 1;
          return (
            <React.Fragment key={scene.id}>
              <TransitionSeries.Sequence durationInFrames={scene.durationInFrames}>
                <AbsoluteFill>
                  <SceneRenderer scene={scene} />
                  <CanvasLayersOverlay layers={scene.canvasLayers} />
                </AbsoluteFill>
              </TransitionSeries.Sequence>
              {!isLast &&
              scene.transitionOut &&
              scene.transitionOut.type !== 'cut' &&
              scene.transitionOut.durationInFrames > 0 ? (
                <TransitionSeries.Transition
                  presentation={resolveTransition(scene.transitionOut.type)}
                  timing={getDocumentaryTiming(
                    scene.transitionOut.durationInFrames,
                    'linear'
                  )}
                />
              ) : null}
            </React.Fragment>
          );
        })}
      </TransitionSeries>
    </AbsoluteFill>
    </ThemeProvider>
  );
};
