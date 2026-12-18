import {LunarReturn} from './LunarReturn';
import {NioviTransit} from './NioviTransit';
import {HormuzAtlas} from './HormuzAtlas';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type { CinematicSceneSpec } from '../../cinematic/cinematicSchema';
import { useGeoStudioTheme } from '../../theme/ThemeProvider';
import { CinematicVisualSlot } from './CinematicVisualRegistry';
import {
  ArticleDofHighlightScene,
  EmpiresHalftoneMapScene,
  InvestigativeThreePlatesScene,
  PoliticalGlowMapScene,
  SepiaTerritoryMapScene,
} from './ReferenceStyleScenes';

const EDITORIAL_EASE = Easing.bezier(0.22, 1, 0.36, 1);

const ACCENT_HEX: Record<'gold' | 'conflict' | 'teal' | 'amber', string> = {
  gold: '#E5B75B',
  conflict: '#C85C5C',
  teal: '#38BDF8',
  amber: '#F59E0B',
};

const renderHighlightedText = (
  text: string,
  highlightWords: string[],
  accentColor: string
): React.ReactNode => {
  if (!highlightWords.length) return text;
  const tokens = text.split(/(\s+)/);
  return tokens.map((token, idx) => {
    const clean = token.toLowerCase().replace(/[^a-z0-9-]/g, '');
    const isHit = highlightWords.some((w) => w.toLowerCase() === clean);
    if (!isHit) return <React.Fragment key={idx}>{token}</React.Fragment>;
    return (
      <span
        key={idx}
        style={{
          color: accentColor,
          fontWeight: 700,
        }}
      >
        {token}
      </span>
    );
  });
};

export interface CinematicSceneProps {
  spec: CinematicSceneSpec;
  citation?: string;
}

/**
 * Phase 9 Cinematic Scene Engine:
 * Replaces SaaS-style dashboard cards & presentation slides with
 * subject-focused focal visuals, 3-layer parallax camera choreography,
 * clip-path mask reveals, directional radial lighting, and editorial typography.
 */
export const CinematicScene: React.FC<CinematicSceneProps> = ({
  spec,
  citation,
}) => {
  if (spec.template === 'lunar-return') return <LunarReturn />;
  if (spec.template === 'niovi-transit') return <NioviTransit />;
  if (spec.template === 'hormuz-atlas') return <HormuzAtlas shot={spec.visual.illustrationId} headline={spec.headline} />;
  if (spec.template === 'sepia-territory-map') {
    return <SepiaTerritoryMapScene spec={spec} />;
  }
  if (spec.template === 'empires-halftone-map') {
    return <EmpiresHalftoneMapScene spec={spec} />;
  }
  if (spec.template === 'political-glow-map') {
    return <PoliticalGlowMapScene spec={spec} />;
  }
  if (spec.template === 'article-dof-highlight') {
    return <ArticleDofHighlightScene spec={spec} />;
  }
  if (spec.template === 'investigative-three-plates') {
    return <InvestigativeThreePlatesScene spec={spec} />;
  }

  return <StandardCinematicScene spec={spec} citation={citation} />;
};

const StandardCinematicScene: React.FC<CinematicSceneProps> = ({
  spec,
  citation,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const theme = useGeoStudioTheme();

  const isLight = spec.tone === 'warm-ivory';
  const bgBase = isLight ? '#F4EFE6' : '#07111E';
  const headlineColor = isLight ? '#0F172A' : '#F8FAFC';
  const bodyColor = isLight ? '#334155' : '#CBD5E1';
  const mutedColor = isLight ? '#64748B' : '#94A3B8';
  const accentHex = isLight
    ? spec.visual.accentTone === 'conflict'
      ? '#991B1B'
      : '#B45309'
    : ACCENT_HEX[spec.visual.accentTone ?? 'gold'];
  const cam = spec.camera ?? {
    startZoom: 1.0,
    endZoom: 1.07,
    panX: 0,
    panY: 0,
    tiltDeg: 0,
  };
  const light = spec.lighting ?? {
    spotlightX: 55,
    spotlightY: 44,
    intensity: 0.78,
    vignette: 0.65,
    grainOpacity: 0.04,
  };

  // Smooth deterministic camera progress across scene duration
  const camT = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoom = interpolate(camT, [0, 1], [cam.startZoom, cam.endZoom]);
  const panX = interpolate(camT, [0, 1], [0, cam.panX]);
  const panY = interpolate(camT, [0, 1], [0, cam.panY]);
  const tilt = interpolate(camT, [0, 1], [0, cam.tiltDeg]);

  // Masked headline reveal (no bounce, no typewriter)
  const titleReveal = interpolate(frame, [4, 24], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subtitleReveal = interpolate(frame, [14, 34], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const heroReveal = interpolate(frame, [0, 22], [0, 1], {
    easing: EDITORIAL_EASE,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const titleClip = `inset(0% ${(1 - titleReveal) * 100}% 0% 0%)`;
  const titleY = interpolate(titleReveal, [0, 1], [18, 0]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: bgBase,
        overflow: 'hidden',
      }}
    >
      {/* LAYER 1: Atmospheric Background + Radial Lighting (0.35x parallax) */}
      <AbsoluteFill
        style={{
          transform: `translate(${panX * 0.35}px, ${panY * 0.35}px) scale(${1 + (zoom - 1) * 0.45})`,
          background: isLight
            ? `radial-gradient(circle at ${light.spotlightX}% ${light.spotlightY}%, #FFFDF9 0%, #F4EFE6 55%, #E7DEC8 100%)`
            : `radial-gradient(circle at ${light.spotlightX}% ${light.spotlightY}%, rgba(30, 58, 95, ${0.55 * light.intensity}) 0%, rgba(11, 24, 42, 0.92) 48%, #050C16 100%)`,
        }}
      />

      {/* Subtle atmospheric depth rings in background */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          transform: `translate(${panX * 0.25}px, ${panY * 0.25}px)`,
          opacity: 0.28,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: `${light.spotlightX}%`,
            top: `${light.spotlightY}%`,
            width: 1120,
            height: 1120,
            transform: 'translate(-50%, -50%)',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${accentHex}22 0%, transparent 65%)`,
          }}
        />
      </AbsoluteFill>

      {/* LAYER 2: Main Cinematic Composition (1.0x camera) */}
      <AbsoluteFill
        style={{
          padding: `${theme.spacing.safeY}px ${theme.spacing.safeX}px 180px ${theme.spacing.safeX}px`,
          transform: `translate(${panX}px, ${panY}px) scale(${zoom}) rotate(${tilt}deg)`,
          transformOrigin: 'center center',
        }}
      >
        {spec.template === 'hero-focus' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'grid',
              gridTemplateColumns: '1.05fr 1.15fr',
              alignItems: 'center',
              gap: 36,
            }}
          >
            {/* Left Editorial Typography */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20, zIndex: 4 }}>
              {spec.kicker ? (
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 16,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    textTransform: 'uppercase',
                    color: accentHex,
                    opacity: titleReveal,
                  }}
                >
                  {spec.kicker}
                </div>
              ) : null}
              <h1
                style={{
                  margin: 0,
                  fontFamily: theme.fonts.display,
                  fontSize: 96,
                  lineHeight: 0.98,
                  letterSpacing: '-0.03em',
                  color: headlineColor,
                  clipPath: titleClip,
                  transform: `translateY(${titleY}px)`,
                }}
              >
                {spec.headline}
              </h1>
              {spec.subtitle ? (
                <p
                  style={{
                    margin: 0,
                    fontFamily: theme.fonts.sans,
                    fontSize: 32,
                    lineHeight: 1.38,
                    color: bodyColor,
                    maxWidth: '32ch',
                    opacity: subtitleReveal,
                  }}
                >
                  {renderHighlightedText(spec.subtitle, spec.highlightWords, accentHex)}
                </p>
              ) : null}
              {spec.callout ? (
                <div
                  style={{
                    marginTop: 12,
                    paddingLeft: 18,
                    borderLeft: `3px solid ${accentHex}`,
                    opacity: subtitleReveal,
                  }}
                >
                  {spec.callout.value ? (
                    <div
                      style={{
                        fontFamily: theme.fonts.mono,
                        fontSize: 112,
                        lineHeight: 0.95,
                        fontWeight: 700,
                        color: accentHex,
                        marginBottom: 8,
                      }}
                    >
                      {spec.callout.value}
                    </div>
                  ) : null}
                  <div
                    style={{
                      fontFamily: theme.fonts.mono,
                      fontSize: 15,
                      letterSpacing: '0.1em',
                      color: mutedColor,
                      textTransform: 'uppercase',
                    }}
                  >
                    {spec.callout.label}
                  </div>
                  {spec.callout.detail ? (
                    <div
                      style={{
                        fontFamily: theme.fonts.sans,
                        fontSize: 22,
                        color: headlineColor,
                        marginTop: 4,
                      }}
                    >
                      {spec.callout.detail}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* Right Large Subject-Focused Illustration */}
            <div
              style={{
                width: '100%',
                height: 760,
                opacity: heroReveal,
                transform: `scale(${interpolate(heroReveal, [0, 1], [0.94, 1])})`,
              }}
            >
              <CinematicVisualSlot visual={spec.visual} width={920} height={760} />
            </div>
          </div>
        ) : null}

        {spec.template === 'split-reveal' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'grid',
              gridTemplateColumns: '1fr 1.18fr',
              alignItems: 'center',
              gap: 44,
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {spec.kicker ? (
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: accentHex,
                    textTransform: 'uppercase',
                    opacity: titleReveal,
                  }}
                >
                  {spec.kicker}
                </div>
              ) : null}
              <h2
                style={{
                  margin: 0,
                  fontFamily: theme.fonts.display,
                  fontSize: 72,
                  lineHeight: 1.02,
                  letterSpacing: '-0.025em',
                  color: headlineColor,
                  clipPath: titleClip,
                  transform: `translateY(${titleY}px)`,
                }}
              >
                {spec.headline}
              </h2>
              {spec.subtitle ? (
                <p
                  style={{
                    margin: 0,
                    fontFamily: theme.fonts.sans,
                    fontSize: 28,
                    lineHeight: 1.4,
                    color: bodyColor,
                    maxWidth: '34ch',
                    opacity: subtitleReveal,
                  }}
                >
                  {renderHighlightedText(spec.subtitle, spec.highlightWords, accentHex)}
                </p>
              ) : null}
              {spec.callout ? (
                <div
                  style={{
                    marginTop: 14,
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 18,
                    opacity: subtitleReveal,
                  }}
                >
                  {spec.callout.value ? (
                    <span
                      style={{
                        fontFamily: theme.fonts.mono,
                        fontSize: 104,
                        lineHeight: 0.95,
                        fontWeight: 700,
                        color: accentHex,
                      }}
                    >
                      {spec.callout.value}
                    </span>
                  ) : null}
                  <span
                    style={{
                      fontFamily: theme.fonts.sans,
                      fontSize: 22,
                      color: mutedColor,
                    }}
                  >
                    {spec.callout.label}
                    {spec.callout.detail ? ` — ${spec.callout.detail}` : ''}
                  </span>
                </div>
              ) : null}
            </div>

            <div
              style={{
                width: '100%',
                height: 740,
                clipPath: `inset(0% 0% ${(1 - heroReveal) * 18}% 0%)`,
                opacity: heroReveal,
              }}
            >
              <CinematicVisualSlot visual={spec.visual} width={900} height={740} />
            </div>
          </div>
        ) : null}

        {spec.template === 'process-sequence' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 16,
            }}
          >
            <div>
              {spec.kicker ? (
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: accentHex,
                    textTransform: 'uppercase',
                    marginBottom: 8,
                    opacity: titleReveal,
                  }}
                >
                  {spec.kicker}
                </div>
              ) : null}
              <h2
                style={{
                  margin: 0,
                  fontFamily: theme.fonts.display,
                  fontSize: 60,
                  lineHeight: 1.06,
                  letterSpacing: '-0.02em',
                  color: '#F8FAFC',
                  clipPath: titleClip,
                }}
              >
                {spec.headline}
              </h2>
            </div>

            {/* Large Full-Width Animated Curve / Visual */}
            <div style={{ width: '100%', height: 420, opacity: heroReveal }}>
              <CinematicVisualSlot visual={spec.visual} width={1440} height={420} />
            </div>

            {/* Floating Stage Annotations (no boxed table) */}
            {spec.stages && spec.stages.length > 0 ? (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${spec.stages.length}, 1fr)`,
                  gap: 28,
                }}
              >
                {spec.stages.map((st, idx) => {
                  const stageEnter = interpolate(
                    frame,
                    [16 + idx * 14, 34 + idx * 14],
                    [0, 1],
                    { easing: EDITORIAL_EASE, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                  );
                  const dotColor =
                    st.accent === 'conflict'
                      ? '#C85C5C'
                      : st.accent === 'gold'
                        ? '#E5B75B'
                        : '#94A3B8';
                  return (
                    <div
                      key={st.step}
                      style={{
                        borderTop: `2px solid ${dotColor}`,
                        paddingTop: 12,
                        opacity: stageEnter,
                        transform: `translateY(${interpolate(stageEnter, [0, 1], [14, 0])}px)`,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: theme.fonts.mono,
                          fontSize: 15,
                          fontWeight: 700,
                          color: dotColor,
                          letterSpacing: '0.08em',
                        }}
                      >
                        {st.step}
                      </div>
                      <div
                        style={{
                          fontFamily: theme.fonts.sans,
                          fontSize: 22,
                          fontWeight: 700,
                          color: '#F8FAFC',
                          marginTop: 4,
                        }}
                      >
                        {st.title}
                      </div>
                      <div
                        style={{
                          fontFamily: theme.fonts.sans,
                          fontSize: 17,
                          lineHeight: 1.4,
                          color: '#CBD5E1',
                          marginTop: 4,
                        }}
                      >
                        {st.detail}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        {spec.template === 'warning-spotlight' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'grid',
              gridTemplateColumns: '0.95fr 1.15fr',
              alignItems: 'center',
              gap: 48,
            }}
          >
            {/* Left Clinical Focal Visual */}
            <div style={{ width: '100%', height: 740, opacity: heroReveal }}>
              <CinematicVisualSlot visual={spec.visual} width={800} height={740} />
            </div>

            {/* Right Clinical Risks Hierarchy */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {spec.kicker ? (
                <div
                  style={{
                    fontFamily: theme.fonts.mono,
                    fontSize: 15,
                    fontWeight: 700,
                    letterSpacing: '0.16em',
                    color: '#C85C5C',
                    textTransform: 'uppercase',
                    opacity: titleReveal,
                  }}
                >
                  {spec.kicker}
                </div>
              ) : null}
              <h2
                style={{
                  margin: 0,
                  fontFamily: theme.fonts.display,
                  fontSize: 60,
                  lineHeight: 1.06,
                  letterSpacing: '-0.02em',
                  color: '#F8FAFC',
                  clipPath: titleClip,
                }}
              >
                {spec.headline}
              </h2>
              {spec.subtitle ? (
                <p
                  style={{
                    margin: 0,
                    fontFamily: theme.fonts.sans,
                    fontSize: 23,
                    lineHeight: 1.42,
                    color: '#CBD5E1',
                    opacity: subtitleReveal,
                  }}
                >
                  {renderHighlightedText(spec.subtitle, spec.highlightWords, '#E5B75B')}
                </p>
              ) : null}

              {spec.stages && spec.stages.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 8 }}>
                  {spec.stages.map((risk, idx) => {
                    const rEnter = interpolate(frame, [16 + idx * 12, 32 + idx * 12], [0, 1], {
                      easing: EDITORIAL_EASE,
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    });
                    return (
                      <div
                        key={risk.step}
                        style={{
                          paddingLeft: 18,
                          borderLeft: `3px solid ${risk.accent === 'conflict' ? '#C85C5C' : '#E5B75B'}`,
                          opacity: rEnter,
                          transform: `translateX(${interpolate(rEnter, [0, 1], [16, 0])}px)`,
                        }}
                      >
                        <div
                          style={{
                            fontFamily: theme.fonts.sans,
                            fontSize: 21,
                            fontWeight: 700,
                            color: '#F8FAFC',
                          }}
                        >
                          {risk.title}
                        </div>
                        <div
                          style={{
                            fontFamily: theme.fonts.sans,
                            fontSize: 17,
                            color: '#CBD5E1',
                            marginTop: 2,
                          }}
                        >
                          {risk.detail}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : null}

              {spec.medicalDisclaimer ? (
                <div
                  style={{
                    marginTop: 10,
                    fontFamily: theme.fonts.mono,
                    fontSize: 14,
                    letterSpacing: '0.08em',
                    color: '#E5B75B',
                    textTransform: 'uppercase',
                    opacity: subtitleReveal,
                  }}
                >
                  {spec.medicalDisclaimer}
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {spec.template === 'editorial-closing' ? (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'flex-start',
              maxWidth: 1160,
              gap: 22,
            }}
          >
            {spec.kicker ? (
              <div
                style={{
                  fontFamily: theme.fonts.mono,
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: accentHex,
                  textTransform: 'uppercase',
                }}
              >
                {spec.kicker}
              </div>
            ) : null}
            <h2
              style={{
                margin: 0,
                fontFamily: theme.fonts.display,
                fontSize: 70,
                lineHeight: 1.05,
                letterSpacing: '-0.02em',
                color: '#F8FAFC',
                clipPath: titleClip,
              }}
            >
              {spec.headline}
            </h2>
            {spec.subtitle ? (
              <p
                style={{
                  margin: 0,
                  fontFamily: theme.fonts.sans,
                  fontSize: 28,
                  lineHeight: 1.42,
                  color: '#CBD5E1',
                  maxWidth: '46ch',
                  opacity: subtitleReveal,
                }}
              >
                {renderHighlightedText(spec.subtitle, spec.highlightWords, accentHex)}
              </p>
            ) : null}
            {spec.medicalDisclaimer ? (
              <div
                style={{
                  marginTop: 12,
                  paddingLeft: 18,
                  borderLeft: '3px solid #C85C5C',
                  fontFamily: theme.fonts.sans,
                  fontSize: 20,
                  color: '#F1F5F9',
                  opacity: subtitleReveal,
                }}
              >
                {spec.medicalDisclaimer}
              </div>
            ) : null}
          </div>
        ) : null}
      </AbsoluteFill>

      {/* LAYER 3: Vignette + Subtle Film Grain Overlay */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: `radial-gradient(ellipse at center, transparent 52%, rgba(2, 6, 14, ${light.vignette}) 100%)`,
        }}
      />

      {/* Quiet Top-Right Medical Source Attribution */}
      {(spec.sourceLabel || citation) ? (
        <div
          style={{
            position: 'absolute',
            top: 32,
            right: theme.spacing.safeX,
            fontFamily: theme.fonts.mono,
            fontSize: 14,
            letterSpacing: '0.04em',
            color: isLight ? 'rgba(30, 41, 59, 0.75)' : 'rgba(203, 213, 225, 0.72)',
          }}
        >
          {spec.sourceLabel ?? citation}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
