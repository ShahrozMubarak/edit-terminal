import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
import { CameraShakeOptions, evaluateCameraShake } from '../../geo/camera';
import { BRAND } from '../../theme/brand';

export const CINEMATIC_EASINGS = {
  editorialSettle: Easing.bezier(0.22, 1, 0.36, 1),
  cameraGlide: Easing.inOut(Easing.cubic),
  routeDraw: Easing.inOut(Easing.quad),
  dramaticPush: Easing.bezier(0.16, 1, 0.3, 1),
} as const;

export interface ParallaxStageProps {
  panX?: number;
  panY?: number;
  zoom?: number;
  shake?: CameraShakeOptions;
  backgroundLayer?: React.ReactNode;
  midgroundLayer: React.ReactNode;
  foregroundLayer?: React.ReactNode;
  showDepthVignette?: boolean;
}

/**
 * Three-plane parallax & depth stage with deterministic harmonic shake and vignette.
 */
export const ParallaxStage: React.FC<ParallaxStageProps> = ({
  panX = 0,
  panY = 0,
  zoom = 1,
  shake,
  backgroundLayer,
  midgroundLayer,
  foregroundLayer,
  showDepthVignette = true,
}) => {
  const frame = useCurrentFrame();
  const s = shake
    ? evaluateCameraShake(frame, shake)
    : { x: 0, y: 0, rotationDeg: 0 };

  const bgZoom = 1 + (zoom - 1) * 0.35;
  const fgZoom = 1 + (zoom - 1) * 1.3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BRAND.colors.background,
        overflow: 'hidden',
      }}
    >
      {/* Background Plane (0.35x parallax) */}
      {backgroundLayer ? (
        <AbsoluteFill
          style={{
            transform: `translate(${panX * 0.35 + s.x * 0.4}px, ${panY * 0.35 + s.y * 0.4}px) scale(${bgZoom})`,
            transformOrigin: 'center center',
          }}
        >
          {backgroundLayer}
        </AbsoluteFill>
      ) : null}

      {/* Midground Subject Plane (1.0x parallax) */}
      <AbsoluteFill
        style={{
          transform: `translate(${panX + s.x}px, ${panY + s.y}px) rotate(${s.rotationDeg}deg) scale(${zoom})`,
          transformOrigin: 'center center',
        }}
      >
        {midgroundLayer}
      </AbsoluteFill>

      {/* Foreground Depth Plane (1.35x parallax) */}
      {foregroundLayer ? (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            transform: `translate(${panX * 1.35 + s.x * 1.35}px, ${panY * 1.35 + s.y * 1.35}px) scale(${fgZoom})`,
            transformOrigin: 'center center',
          }}
        >
          {foregroundLayer}
        </AbsoluteFill>
      ) : null}

      {/* Depth Vignette */}
      {showDepthVignette ? (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background:
              'radial-gradient(circle at 50% 48%, rgba(4,10,20,0) 56%, rgba(4,10,20,0.58) 100%)',
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export function interpolateCinematic(
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easingName: keyof typeof CINEMATIC_EASINGS = 'editorialSettle'
): number {
  return interpolate(frame, inputRange, outputRange, {
    easing: CINEMATIC_EASINGS[easingName],
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}
