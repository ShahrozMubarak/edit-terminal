import { Easing } from 'remotion';

export type CartoonShotPreset =
  | 'wide'
  | 'medium'
  | 'closeup'
  | 'dialogue-two-shot';

export interface CartoonCameraKeyframe {
  frame: number;
  /** World X center focus on 1920x1080 stage (default 960). */
  focusX: number;
  /** World Y center focus on 1920x1080 stage (default 540). */
  focusY: number;
  zoom: number;
  easing?: 'linear' | 'cubicInOut' | 'editorialOut' | 'cut';
}

export interface EvaluatedCartoonCamera {
  focusX: number;
  focusY: number;
  zoom: number;
  panX: number;
  panY: number;
}

export function getShotPresetFraming(
  preset: CartoonShotPreset,
  targetX = 960,
  targetY = 620
): { focusX: number; focusY: number; zoom: number } {
  switch (preset) {
    case 'closeup':
      return { focusX: targetX, focusY: targetY - 120, zoom: 1.85 };
    case 'medium':
      return { focusX: targetX, focusY: targetY - 60, zoom: 1.35 };
    case 'dialogue-two-shot':
      return { focusX: 960, focusY: 580, zoom: 1.24 };
    case 'wide':
    default:
      return { focusX: 960, focusY: 540, zoom: 1.0 };
  }
}

/**
 * Evaluates deterministic cartoon stage camera framing across smooth pan/zoom moves
 * and instantaneous reaction hard-cuts (`easing: 'cut'`), clamping safely to stage edges.
 */
export function evaluateCartoonCamera(
  frame: number,
  keyframes: readonly CartoonCameraKeyframe[] = [
    { frame: 0, focusX: 960, focusY: 540, zoom: 1.0 },
  ],
  viewport: { width: number; height: number } = { width: 1920, height: 1080 }
): EvaluatedCartoonCamera {
  const halfW = viewport.width / 2;
  const halfH = viewport.height / 2;

  const finalize = (fx: number, fy: number, z: number): EvaluatedCartoonCamera => {
    const zoom = Math.max(1, Math.min(2.8, z));
    const maxOffsetX = halfW * (1 - 1 / zoom);
    const maxOffsetY = halfH * (1 - 1 / zoom);
    const clampedX = Math.max(halfW - maxOffsetX, Math.min(halfW + maxOffsetX, fx));
    const clampedY = Math.max(halfH - maxOffsetY, Math.min(halfH + maxOffsetY, fy));
    return {
      focusX: clampedX,
      focusY: clampedY,
      zoom,
      panX: (halfW - clampedX) * zoom,
      panY: (halfH - clampedY) * zoom,
    };
  };

  if (keyframes.length === 0) return finalize(halfW, halfH, 1);

  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) {
    return finalize(sorted[0].focusX, sorted[0].focusY, sorted[0].zoom);
  }
  const last = sorted[sorted.length - 1];
  if (frame >= last.frame) {
    return finalize(last.focusX, last.focusY, last.zoom);
  }

  let k0 = sorted[0];
  let k1 = last;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (frame >= sorted[i].frame && frame <= sorted[i + 1].frame) {
      k0 = sorted[i];
      k1 = sorted[i + 1];
      break;
    }
  }

  if (k1.easing === 'cut') {
    return frame >= k1.frame
      ? finalize(k1.focusX, k1.focusY, k1.zoom)
      : finalize(k0.focusX, k0.focusY, k0.zoom);
  }

  const rawT = (frame - k0.frame) / Math.max(1, k1.frame - k0.frame);
  const t =
    k1.easing === 'linear'
      ? rawT
      : k1.easing === 'cubicInOut'
        ? Easing.inOut(Easing.cubic)(rawT)
        : Easing.bezier(0.22, 1, 0.36, 1)(rawT);

  return finalize(
    k0.focusX + (k1.focusX - k0.focusX) * t,
    k0.focusY + (k1.focusY - k0.focusY) * t,
    k0.zoom + (k1.zoom - k0.zoom) * t
  );
}
