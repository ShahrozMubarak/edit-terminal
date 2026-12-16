import React from 'react';
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { BRAND } from '../../../theme/brand';
import { MapStyleTheme } from './MapStyleThemes';

export interface CinematicPostLayerProps {
  theme: MapStyleTheme;
  kicker?: string;
  headline?: string;
  subtitle?: string;
  captionSource?: string;
  enterFrame?: number;
}

/**
 * Lightweight filmic finishing layer: atmospheric edge glow, vignette,
 * deterministic animated film grain tile, and unboxed floating documentary headline.
 */
export const CinematicPostLayer: React.FC<CinematicPostLayerProps> = ({
  theme,
  kicker,
  headline,
  subtitle,
  captionSource,
  enterFrame = 8,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Deterministic tile shift per frame so grain breathes organically without Math.random()
  const grainX = (frame * 37) % 256;
  const grainY = (frame * 53) % 256;

  const titleSpring = spring({
    frame: Math.max(0, frame - enterFrame),
    fps,
    config: { damping: 200, stiffness: 120, mass: 1 },
  });

  const ruleWidth = interpolate(
    frame,
    [enterFrame + 4, enterFrame + 32],
    [0, 110],
    {
      easing: BRAND.easing.editorialSettle,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }
  );

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Subtle Atmospheric Rim / Edge Haze */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at 54% 46%, rgba(0,0,0,0) 48%, ${theme.atmosphereColor} 100%)`,
          opacity: theme.atmosphereOpacity,
        }}
      />

      {/* Controlled Documentary Vignette */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 48%, rgba(0,0,0,0) 50%, ${theme.vignetteColor} 100%)`,
          opacity: theme.vignetteOpacity,
        }}
      />

      {/* Soft Corner Gradient Scrim behind Floating Typography (NO boxy panel!) */}
      {headline ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 980,
            height: 440,
            background: `radial-gradient(ellipse at 0% 0%, ${theme.scrimColor} 0%, rgba(0,0,0,0) 74%)`,
            opacity: titleSpring,
          }}
        />
      ) : null}

      {/* Minimal Floating Documentary Title */}
      {headline ? (
        <div
          style={{
            position: 'absolute',
            left: theme.showHistoricalChrome ? 88 : BRAND.layout.safeX,
            top: theme.showHistoricalChrome ? 76 : BRAND.layout.safeY,
            maxWidth: 740,
            opacity: titleSpring,
            transform: `translateY(${interpolate(titleSpring, [0, 1], [14, 0])}px)`,
          }}
        >
          {kicker ? (
            <div
              style={{
                fontFamily: BRAND.fonts.mono,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: theme.accentColor,
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              {kicker}
            </div>
          ) : null}

          <div
            style={{
              width: ruleWidth,
              height: 2.5,
              backgroundColor: theme.accentColor,
              marginBottom: 14,
            }}
          />

          <div
            style={{
              fontFamily: BRAND.fonts.displaySerif,
              fontSize: 56,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: '-0.02em',
              color: theme.titleColor,
              marginBottom: subtitle ? 12 : 0,
              textShadow:
                theme.id === 'historical-paper'
                  ? 'none'
                  : '0 2px 18px rgba(0, 0, 0, 0.55)',
            }}
          >
            {headline}
          </div>

          {subtitle ? (
            <div
              style={{
                fontFamily: BRAND.fonts.uiSans,
                fontSize: 21,
                fontWeight: 500,
                lineHeight: 1.4,
                color: theme.subtitleColor,
                maxWidth: 560,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Quiet Bottom-Left Source Line */}
      {captionSource ? (
        <div
          style={{
            position: 'absolute',
            left: theme.showHistoricalChrome ? 88 : BRAND.layout.safeX,
            bottom: theme.showHistoricalChrome ? 54 : 36,
            fontFamily: BRAND.fonts.mono,
            fontSize: 13,
            letterSpacing: '0.06em',
            color: theme.subtitleColor,
            opacity: 0.85,
          }}
        >
          {captionSource}
        </div>
      ) : null}

      {/* Deterministic Film Grain Overlay */}
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('maps/v2/film-grain-tile.png')})`,
          backgroundRepeat: 'repeat',
          backgroundPosition: `${grainX}px ${grainY}px`,
          opacity: theme.grainOpacity,
          mixBlendMode: 'overlay',
        }}
      />
    </AbsoluteFill>
  );
};
