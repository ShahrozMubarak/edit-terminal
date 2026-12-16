import React from 'react';
import { useCurrentFrame } from 'remotion';
import {
  CameraKeyframe,
  CameraShakeOptions,
  evaluateCameraKeyframes,
  evaluateCameraShake,
} from '../../geo/camera';
import { BRAND } from '../../theme/brand';

export interface CinematicCameraProps {
  keyframes: readonly CameraKeyframe[];
  shake?: CameraShakeOptions;
  width?: number;
  height?: number;
  parallaxFactor?: number;
  showVignette?: boolean;
  children: (camera: { zoom: number; focusX: number; focusY: number }) => React.ReactNode;
}

/**
 * Full-bleed SVG camera rig providing smooth multi-keyframe pan/zoom/tilt,
 * deterministic harmonic camera shake, parallax background grid, and cinematic vignette.
 */
export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  keyframes,
  shake,
  width = BRAND.layout.width,
  height = BRAND.layout.height,
  parallaxFactor = 0.25,
  showVignette = true,
  children,
}) => {
  const frame = useCurrentFrame();
  const cam = evaluateCameraKeyframes(frame, keyframes, [width / 2, height / 2]);
  const offset = shake
    ? evaluateCameraShake(frame, shake)
    : { x: 0, y: 0, rotationDeg: 0 };

  const totalRotation = cam.rotationDeg + offset.rotationDeg;
  const parallaxX = (width / 2 - cam.focusX) * parallaxFactor;
  const parallaxY = (height / 2 - cam.focusY) * parallaxFactor;
  const parallaxZoom = 1 + (cam.zoom - 1) * parallaxFactor;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ display: 'block', backgroundColor: BRAND.colors.background }}
    >
      <defs>
        <radialGradient id="geostudio-ocean-rad" cx="50%" cy="46%" r="72%">
          <stop offset="0%" stopColor="#122A45" stopOpacity={1} />
          <stop offset="62%" stopColor="#0A192B" stopOpacity={1} />
          <stop offset="100%" stopColor={BRAND.colors.background} stopOpacity={1} />
        </radialGradient>
        <radialGradient id="geostudio-vignette" cx="50%" cy="50%" r="72%">
          <stop offset="60%" stopColor="#040A14" stopOpacity={0} />
          <stop offset="100%" stopColor="#040A14" stopOpacity={0.55} />
        </radialGradient>
        <pattern
          id="geostudio-parallax-grid"
          width={80}
          height={80}
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 80 0 L 0 0 0 80"
            fill="none"
            stroke="rgba(241, 245, 249, 0.025)"
            strokeWidth={1}
          />
        </pattern>
      </defs>

      {/* Deep Ocean Canvas */}
      <rect width={width} height={height} fill="url(#geostudio-ocean-rad)" />

      {/* Background Parallax Grid Plane */}
      <g
        transform={`translate(${width / 2 + parallaxX}, ${height / 2 + parallaxY}) scale(${parallaxZoom}) translate(${-width / 2}, ${-height / 2})`}
      >
        <rect
          x={-width * 0.5}
          y={-height * 0.5}
          width={width * 2}
          height={height * 2}
          fill="url(#geostudio-parallax-grid)"
        />
      </g>

      {/* Primary Camera Transform */}
      <g
        transform={`translate(${width / 2 + offset.x}, ${height / 2 + offset.y}) rotate(${totalRotation}) scale(${cam.zoom}) translate(${-cam.focusX}, ${-cam.focusY})`}
      >
        {children({ zoom: cam.zoom, focusX: cam.focusX, focusY: cam.focusY })}
      </g>

      {/* Subtle Edge Vignette */}
      {showVignette ? (
        <rect
          width={width}
          height={height}
          fill="url(#geostudio-vignette)"
          pointerEvents="none"
        />
      ) : null}
    </svg>
  );
};
