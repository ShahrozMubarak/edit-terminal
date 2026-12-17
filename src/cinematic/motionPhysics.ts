import { Easing, interpolate } from 'remotion';

export type MotionMassProfile = 'light' | 'medium' | 'heavy' | 'projectile';

export type CharacterActingMode = 'idle' | 'talk' | 'point' | 'laugh' | 'step';

const MASS_CURVES: Record<MotionMassProfile, (t: number) => number> = {
  light: Easing.bezier(0.22, 1, 0.36, 1),
  medium: Easing.inOut(Easing.cubic),
  heavy: Easing.bezier(0.32, 0, 0.18, 1),
  projectile: Easing.bezier(0.12, 0.88, 0.25, 1),
};

/**
 * Deterministic inertia curve parameterized by object physical mass.
 * Heavy ships/cameras accelerate and settle slowly; projectiles launch briskly.
 */
export function evaluateWeightedInertia(
  frame: number,
  startFrame: number,
  durationFrames: number,
  mass: MotionMassProfile = 'medium'
): number {
  const safeDuration = Math.max(1, durationFrames);
  const endFrame = startFrame + safeDuration;
  return interpolate(frame, [startFrame, endFrame], [0, 1], {
    easing: MASS_CURVES[mass],
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}

/**
 * Deterministic maritime wave heave and roll oscillation synced to sea state.
 */
export function evaluateMaritimeBob(
  frame: number,
  fps: number,
  options?: {
    heavePx?: number;
    rollDeg?: number;
    phase?: number;
    freqHz?: number;
  }
): { yPx: number; rollDeg: number } {
  const safeFps = Math.max(1, fps);
  const heavePx = options?.heavePx ?? 4;
  const rollAmp = options?.rollDeg ?? 1.4;
  const phase = options?.phase ?? 0;
  const freqHz = options?.freqHz ?? 0.45;
  const omega = (frame / safeFps) * Math.PI * 2 * freqHz + phase;

  return {
    yPx: Math.sin(omega) * heavePx,
    rollDeg: Math.cos(omega * 0.85 + 0.4) * rollAmp,
  };
}

/**
 * Punchy scale-down-and-settle impact stamp (1.45 -> 0.96 -> 1.0) for bold HUD callouts.
 */
export function evaluateStampSettle(
  frame: number,
  startFrame: number,
  durationFrames = 14
): { scale: number; opacity: number } {
  const safeDur = Math.max(3, durationFrames);
  const t = interpolate(frame, [startFrame, startFrame + safeDur], [0, 1], {
    easing: Easing.bezier(0.22, 1, 0.36, 1),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scale = interpolate(t, [0, 0.68, 1], [1.45, 0.96, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(t, [0, 0.25, 1], [0, 1, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return { scale, opacity };
}

/**
 * Organic deterministic 2D acting transform so caricature pose sheets never sit frozen.
 */
export function evaluate2DCharacterActing(
  frame: number,
  fps: number,
  mode: CharacterActingMode,
  phaseOffset = 0
): {
  translateX: number;
  translateY: number;
  scaleX: number;
  scaleY: number;
  rotateDeg: number;
} {
  const t = (frame / Math.max(1, fps)) + phaseOffset;

  switch (mode) {
    case 'talk': {
      const cadence = Math.sin(t * Math.PI * 4.2);
      const lean = Math.sin(t * Math.PI * 1.4);
      return {
        translateX: lean * 2.5,
        translateY: -Math.abs(cadence) * 3.5,
        scaleX: 1 + cadence * 0.008,
        scaleY: 1 - cadence * 0.008,
        rotateDeg: lean * 1.4,
      };
    }
    case 'point': {
      const thrust = Math.sin(t * Math.PI * 2.6);
      return {
        translateX: 4 + thrust * 3,
        translateY: -Math.abs(thrust) * 2.5,
        scaleX: 1.01,
        scaleY: 0.99,
        rotateDeg: -1.8 + thrust * 1.1,
      };
    }
    case 'laugh': {
      const bounce = Math.abs(Math.sin(t * Math.PI * 6.0));
      return {
        translateX: Math.sin(t * Math.PI * 3.0) * 1.8,
        translateY: -bounce * 6.5,
        scaleX: 1 + bounce * 0.02,
        scaleY: 1 - bounce * 0.018,
        rotateDeg: Math.sin(t * Math.PI * 3.0) * 2.0,
      };
    }
    case 'step': {
      const stride = Math.sin(t * Math.PI * 3.6);
      return {
        translateX: 0,
        translateY: -Math.abs(stride) * 7.5,
        scaleX: 1,
        scaleY: 1 + Math.abs(stride) * 0.015,
        rotateDeg: stride * 2.2,
      };
    }
    case 'idle':
    default: {
      const breath = Math.sin(t * Math.PI * 1.1);
      return {
        translateX: 0,
        translateY: breath * 1.8,
        scaleX: 1 - breath * 0.004,
        scaleY: 1 + breath * 0.006,
        rotateDeg: breath * 0.45,
      };
    }
  }
}
