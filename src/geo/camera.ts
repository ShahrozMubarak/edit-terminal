import { Easing, interpolate } from 'remotion';

export interface CameraKeyframe {
  frame: number;
  /** Focus point in projected SVG coordinates [x, y] */
  focus: [number, number];
  zoom: number;
  rotationDeg?: number;
  easing?: (t: number) => number;
}

export interface CameraState {
  focusX: number;
  focusY: number;
  zoom: number;
  rotationDeg: number;
}

export interface CameraShakeOptions {
  startFrame: number;
  durationFrames: number;
  intensity?: number;
  mode?: 'subtle' | 'impact' | 'handheld';
}

export interface ShakeOffset {
  x: number;
  y: number;
  rotationDeg: number;
}

const DEFAULT_EASING = Easing.inOut(Easing.cubic);

/**
 * Deterministically interpolates multi-keyframe camera focus, zoom, and rotation.
 */
export function evaluateCameraKeyframes(
  frame: number,
  keyframes: readonly CameraKeyframe[],
  fallbackCenter: [number, number] = [960, 540]
): CameraState {
  if (keyframes.length === 0) {
    return {
      focusX: fallbackCenter[0],
      focusY: fallbackCenter[1],
      zoom: 1,
      rotationDeg: 0,
    };
  }

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) {
    return {
      focusX: sorted[0].focus[0],
      focusY: sorted[0].focus[1],
      zoom: sorted[0].zoom,
      rotationDeg: sorted[0].rotationDeg ?? 0,
    };
  }

  const last = sorted[sorted.length - 1];
  if (frame >= last.frame) {
    return {
      focusX: last.focus[0],
      focusY: last.focus[1],
      zoom: last.zoom,
      rotationDeg: last.rotationDeg ?? 0,
    };
  }

  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      if (a.frame === b.frame) {
        return {
          focusX: b.focus[0],
          focusY: b.focus[1],
          zoom: b.zoom,
          rotationDeg: b.rotationDeg ?? 0,
        };
      }
      const easing = b.easing ?? DEFAULT_EASING;
      const t = interpolate(frame, [a.frame, b.frame], [0, 1], {
        easing,
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      return {
        focusX: interpolate(t, [0, 1], [a.focus[0], b.focus[0]]),
        focusY: interpolate(t, [0, 1], [a.focus[1], b.focus[1]]),
        zoom: interpolate(t, [0, 1], [a.zoom, b.zoom]),
        rotationDeg: interpolate(
          t,
          [0, 1],
          [a.rotationDeg ?? 0, b.rotationDeg ?? 0]
        ),
      };
    }
  }

  return {
    focusX: last.focus[0],
    focusY: last.focus[1],
    zoom: last.zoom,
    rotationDeg: last.rotationDeg ?? 0,
  };
}

/**
 * Deterministic trig-harmonic camera shake (no Math.random()) with smooth envelope.
 */
export function evaluateCameraShake(
  frame: number,
  options: CameraShakeOptions
): ShakeOffset {
  const {
    startFrame,
    durationFrames,
    intensity = 6,
    mode = 'subtle',
  } = options;

  if (
    durationFrames <= 0 ||
    frame < startFrame ||
    frame > startFrame + durationFrames
  ) {
    return { x: 0, y: 0, rotationDeg: 0 };
  }

  const local = frame - startFrame;
  const progress = local / durationFrames;

  let envelope = 1;
  if (mode === 'impact') {
    envelope = Math.exp(-4.5 * progress) * Math.sin(Math.min(1, progress * 6) * (Math.PI / 2));
  } else if (mode === 'subtle') {
    envelope = Math.sin(progress * Math.PI);
  } else {
    // handheld smooth fade in/out
    const edge = Math.min(progress / 0.15, (1 - progress) / 0.15, 1);
    envelope = Math.max(0, edge);
  }

  const freq = mode === 'impact' ? 1.55 : mode === 'handheld' ? 0.38 : 0.65;
  const x =
    (Math.sin(local * freq * 1.3) * 0.65 + Math.cos(local * freq * 2.1) * 0.35) *
    intensity *
    envelope;
  const y =
    (Math.cos(local * freq * 1.1) * 0.6 + Math.sin(local * freq * 2.4) * 0.4) *
    intensity *
    envelope;
  const rotationDeg =
    Math.sin(local * freq * 0.85) * (intensity * 0.04) * envelope;

  return { x, y, rotationDeg };
}
