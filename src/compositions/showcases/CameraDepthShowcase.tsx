import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import {
  CINEMATIC_EASINGS,
  interpolateCinematic,
  ParallaxStage,
} from '../../components/camera/CinematicRig';
import { LowerThird, SourceCitation } from '../../components/ui/DocumentaryChrome';
import { BRAND } from '../../theme/brand';

export const CAMERA_DEPTH_SHOWCASE_META = {
  id: 'CameraDepthShowcase',
  fps: 30,
  width: 1920,
  height: 1080,
  durationInFrames: 300,
} as const;

export const CameraDepthShowcase: React.FC = () => {
  const frame = useCurrentFrame();

  const panX = interpolateCinematic(frame, [0, 299], [60, -80], 'cameraGlide');
  const panY = interpolateCinematic(frame, [0, 299], [24, -24], 'cameraGlide');
  const zoom = interpolateCinematic(frame, [0, 299], [1.0, 1.18], 'editorialSettle');

  const easingCards: Array<{
    name: string;
    key: keyof typeof CINEMATIC_EASINGS;
    accent: string;
  }> = [
    { name: 'editorialSettle · cubic-bezier(0.22, 1, 0.36, 1)', key: 'editorialSettle', accent: BRAND.colors.goldAccent },
    { name: 'cameraGlide · inOut(cubic)', key: 'cameraGlide', accent: BRAND.colors.primaryText },
    { name: 'dramaticPush · cubic-bezier(0.16, 1, 0.3, 1)', key: 'dramaticPush', accent: BRAND.colors.conflictAccent },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: BRAND.colors.background }}>
      <ParallaxStage
        panX={panX}
        panY={panY}
        zoom={zoom}
        shake={{
          startFrame: 120,
          durationFrames: 36,
          intensity: 7,
          mode: 'impact',
        }}
        backgroundLayer={
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <defs>
              <pattern id="cam-grid" width={96} height={96} patternUnits="userSpaceOnUse">
                <path
                  d="M 96 0 L 0 0 0 96"
                  fill="none"
                  stroke="rgba(241, 245, 249, 0.06)"
                  strokeWidth={1}
                />
              </pattern>
            </defs>
            <rect width={1920} height={1080} fill="url(#cam-grid)" />
            <circle cx={960} cy={540} r={420} fill="none" stroke="rgba(229, 183, 91, 0.14)" strokeWidth={1.5} />
          </svg>
        }
        midgroundLayer={
          <AbsoluteFill
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                width: 1120,
                padding: '38px 44px',
                borderRadius: 10,
                backgroundColor: 'rgba(16, 31, 51, 0.92)',
                border: `1px solid ${BRAND.colors.borderSubtle}`,
                display: 'flex',
                flexDirection: 'column',
                gap: 24,
              }}
            >
              <div
                style={{
                  fontFamily: BRAND.fonts.displaySerif,
                  fontSize: 42,
                  fontWeight: 700,
                  color: BRAND.colors.primaryText,
                }}
              >
                3-Plane Parallax Depth, Harmonic Shake & Easing Curves
              </div>

              {easingCards.map((c) => {
                const cycle = frame % 120;
                const x = interpolateCinematic(cycle, [10, 100], [0, 920], c.key);
                return (
                  <div key={c.name}>
                    <div
                      style={{
                        fontFamily: BRAND.fonts.mono,
                        fontSize: 15,
                        color: c.accent,
                        marginBottom: 8,
                      }}
                    >
                      {c.name}
                    </div>
                    <div
                      style={{
                        position: 'relative',
                        height: 22,
                        borderRadius: 4,
                        backgroundColor: 'rgba(8, 20, 35, 0.85)',
                        border: `1px solid ${BRAND.colors.borderSubtle}`,
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          left: x,
                          top: 2,
                          width: 44,
                          height: 16,
                          borderRadius: 3,
                          backgroundColor: c.accent,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </AbsoluteFill>
        }
        foregroundLayer={
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <line x1={80} y1={64} x2={140} y2={64} stroke={BRAND.colors.goldAccent} strokeOpacity={0.35} strokeWidth={2} />
            <line x1={80} y1={64} x2={80} y2={124} stroke={BRAND.colors.goldAccent} strokeOpacity={0.35} strokeWidth={2} />
            <line x1={1840} y1={1016} x2={1780} y2={1016} stroke={BRAND.colors.goldAccent} strokeOpacity={0.35} strokeWidth={2} />
            <line x1={1840} y1={1016} x2={1840} y2={956} stroke={BRAND.colors.goldAccent} strokeOpacity={0.35} strokeWidth={2} />
          </svg>
        }
      />

      <LowerThird
        tag="COMPONENT SHOWCASE // CAMERA & PARALLAX"
        title={frame >= 120 && frame <= 156 ? 'Harmonic Impact Shake Active' : 'Smooth Multi-Plane Parallax Glide'}
        accent={frame >= 120 && frame <= 156 ? 'conflict' : 'gold'}
      />
      <SourceCitation text="GeoStudio CinematicRig · ParallaxStage & evaluateCameraShake" />
    </AbsoluteFill>
  );
};
