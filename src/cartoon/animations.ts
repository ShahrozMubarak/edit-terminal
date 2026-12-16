import { Easing } from 'remotion';
import {
  PartPoseTransform,
  RIG_PART_IDS,
  RigPartId,
  RigPose,
} from './characterSchema';

export const CARTOON_ANIMATION_IDS = [
  'idle',
  'blink',
  'walk',
  'run',
  'sit',
  'stand-up',
  'turn',
  'point',
  'wave',
  'shrug',
  'talk',
  'nod',
  'shake-head',
  'celebrate',
  'surprised',
  'fall',
  'pickup',
  'hold-prop',
  'enter',
  'exit',
] as const;

export type CartoonAnimationId = (typeof CARTOON_ANIMATION_IDS)[number];
export type AnimationEasingName = 'linear' | 'cubicInOut' | 'editorialOut';

export interface AnimationPresetOptions {
  speed?: number;
  intensity?: number;
  durationFrames?: number;
  easing?: AnimationEasingName;
}

export interface CharacterAnimationClip {
  id: CartoonAnimationId;
  startFrame: number;
  durationFrames: number;
  blendFrames?: number;
  speed?: number;
  intensity?: number;
  easing?: AnimationEasingName;
}

const DEFAULT_PART: PartPoseTransform = {
  rotationDeg: 0,
  scaleX: 1,
  scaleY: 1,
  offsetX: 0,
  offsetY: 0,
};

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function applyEase(t: number, mode: AnimationEasingName = 'editorialOut'): number {
  const c = clamp01(t);
  switch (mode) {
    case 'linear':
      return c;
    case 'cubicInOut':
      return Easing.inOut(Easing.cubic)(c);
    case 'editorialOut':
    default:
      return Easing.bezier(0.22, 1, 0.36, 1)(c);
  }
}

function makePose(
  partialParts: Partial<Record<RigPartId, Partial<PartPoseTransform>>>,
  root: { rootX?: number; rootY?: number; rootScaleX?: number; rootScaleY?: number } = {}
): RigPose {
  const parts: Partial<Record<RigPartId, PartPoseTransform>> = {};
  for (const [k, val] of Object.entries(partialParts) as [
    RigPartId,
    Partial<PartPoseTransform>,
  ][]) {
    parts[k] = {
      rotationDeg: val.rotationDeg ?? 0,
      scaleX: val.scaleX ?? 1,
      scaleY: val.scaleY ?? 1,
      offsetX: val.offsetX ?? 0,
      offsetY: val.offsetY ?? 0,
    };
  }
  return {
    rootX: root.rootX ?? 0,
    rootY: root.rootY ?? 0,
    rootScaleX: root.rootScaleX ?? 1,
    rootScaleY: root.rootScaleY ?? 1,
    parts: parts as Record<RigPartId, PartPoseTransform>,
  };
}

/**
 * Deterministic frame-based pose generator covering all 20 GeoStudio character movement
 * & gesture presets. Never uses Math.random() or CSS animations.
 */
export function evaluateAnimationPreset(
  animationId: CartoonAnimationId,
  localFrame: number,
  fps = 30,
  options: AnimationPresetOptions = {}
): RigPose {
  const speed = options.speed ?? 1;
  const intensity = options.intensity ?? 1;
  const dur = Math.max(12, options.durationFrames ?? 45);
  const f = Math.max(0, localFrame) * speed;
  const sec = f / Math.max(1, fps);
  const progress = clamp01(localFrame / dur);
  const eased = applyEase(progress, options.easing ?? 'editorialOut');

  switch (animationId) {
    case 'idle':
    case 'blink': {
      const breath = Math.sin(sec * 2.4);
      return makePose(
        {
          torso: { rotationDeg: breath * 0.8 * intensity },
          head: { rotationDeg: Math.sin(sec * 1.4) * 1.6 * intensity },
          upperArmL: { rotationDeg: 10 + breath * 2.2 * intensity },
          forearmL: { rotationDeg: -8 - breath * 1.5 },
          upperArmR: { rotationDeg: -10 - breath * 2.2 * intensity },
          forearmR: { rotationDeg: 8 + breath * 1.5 },
        },
        { rootY: breath * 1.8 * intensity }
      );
    }

    case 'walk': {
      const phase = sec * 6.2;
      const swing = Math.sin(phase) * 28 * intensity;
      const opp = -swing;
      const kneeL = Math.max(0, -Math.cos(phase)) * 34 * intensity;
      const kneeR = Math.max(0, Math.cos(phase)) * 34 * intensity;
      const bob = Math.abs(Math.cos(phase)) * -6 * intensity;
      return makePose(
        {
          torso: { rotationDeg: 3 * intensity },
          head: { rotationDeg: -2 + Math.sin(phase * 2) * 1.8 },
          upperArmL: { rotationDeg: opp * 0.72 },
          forearmL: { rotationDeg: -16 - Math.max(0, opp) * 0.4 },
          upperArmR: { rotationDeg: swing * 0.72 },
          forearmR: { rotationDeg: -16 - Math.max(0, swing) * 0.4 },
          upperLegL: { rotationDeg: swing },
          lowerLegL: { rotationDeg: kneeL },
          footL: { rotationDeg: -swing * 0.35 - kneeL * 0.25 },
          upperLegR: { rotationDeg: opp },
          lowerLegR: { rotationDeg: kneeR },
          footR: { rotationDeg: -opp * 0.35 - kneeR * 0.25 },
        },
        { rootY: bob }
      );
    }

    case 'run': {
      const phase = sec * 10.5;
      const swing = Math.sin(phase) * 48 * intensity;
      const opp = -swing;
      const kneeL = Math.max(0, -Math.cos(phase)) * 62 * intensity + 12;
      const kneeR = Math.max(0, Math.cos(phase)) * 62 * intensity + 12;
      const bob = Math.abs(Math.cos(phase)) * -11 * intensity;
      return makePose(
        {
          torso: { rotationDeg: 14 * intensity },
          head: { rotationDeg: -8 * intensity + Math.sin(phase * 2) * 2.5 },
          upperArmL: { rotationDeg: opp * 1.05 },
          forearmL: { rotationDeg: -72 },
          upperArmR: { rotationDeg: swing * 1.05 },
          forearmR: { rotationDeg: -72 },
          upperLegL: { rotationDeg: swing },
          lowerLegL: { rotationDeg: kneeL },
          footL: { rotationDeg: -18 },
          upperLegR: { rotationDeg: opp },
          lowerLegR: { rotationDeg: kneeR },
          footR: { rotationDeg: -18 },
        },
        { rootY: bob }
      );
    }

    case 'sit': {
      const t = eased;
      return makePose(
        {
          torso: { rotationDeg: -4 * t * intensity },
          head: { rotationDeg: 3 * t },
          upperArmL: { rotationDeg: 14 * t },
          forearmL: { rotationDeg: -48 * t },
          upperArmR: { rotationDeg: -12 * t },
          forearmR: { rotationDeg: -44 * t },
          upperLegL: { rotationDeg: -82 * t },
          lowerLegL: { rotationDeg: 82 * t },
          upperLegR: { rotationDeg: -82 * t },
          lowerLegR: { rotationDeg: 82 * t },
        },
        { rootY: 38 * t }
      );
    }

    case 'stand-up': {
      const t = 1 - eased;
      return makePose(
        {
          torso: { rotationDeg: 12 * Math.sin(progress * Math.PI) },
          upperLegL: { rotationDeg: -82 * t },
          lowerLegL: { rotationDeg: 82 * t },
          upperLegR: { rotationDeg: -82 * t },
          lowerLegR: { rotationDeg: 82 * t },
        },
        { rootY: 38 * t }
      );
    }

    case 'turn': {
      // Smooth pseudo-3D turn squeeze across midpoint (1 -> 0.14 -> 1)
      const squashX = Math.max(0.18, Math.abs(Math.cos(progress * Math.PI)));
      const nod = Math.sin(progress * Math.PI) * 5;
      return makePose(
        {
          head: { rotationDeg: nod },
          upperArmL: { rotationDeg: 14 * Math.sin(progress * Math.PI) },
          upperArmR: { rotationDeg: -14 * Math.sin(progress * Math.PI) },
        },
        { rootScaleX: squashX, rootY: -Math.sin(progress * Math.PI) * 4 }
      );
    }

    case 'point': {
      const raise = applyEase(clamp01(localFrame / 14), 'editorialOut');
      const pulse = Math.sin(sec * 5) * 3 * intensity;
      return makePose({
        torso: { rotationDeg: 4 * raise },
        head: { rotationDeg: -3 * raise },
        upperArmR: { rotationDeg: (-78 + pulse) * raise },
        forearmR: { rotationDeg: -10 * raise },
        upperArmL: { rotationDeg: 14 },
        forearmL: { rotationDeg: -18 },
      });
    }

    case 'wave': {
      const raise = applyEase(clamp01(localFrame / 14), 'editorialOut');
      const wag = Math.sin(sec * 9.5) * 24 * intensity;
      return makePose({
        torso: { rotationDeg: -3 * raise },
        head: { rotationDeg: -4 * raise + wag * 0.08 },
        upperArmR: { rotationDeg: -124 * raise },
        forearmR: { rotationDeg: (-24 + wag) * raise },
        handR: { rotationDeg: wag * 0.45 * raise },
        upperArmL: { rotationDeg: 12 },
      });
    }

    case 'shrug': {
      const bump = Math.sin(clamp01(localFrame / Math.min(dur, 36)) * Math.PI);
      const hold = progress < 0.7 ? bump : bump * (1 - (progress - 0.7) / 0.3);
      return makePose(
        {
          head: { rotationDeg: 11 * hold * intensity, offsetY: 4 * hold },
          upperArmL: { rotationDeg: 42 * hold * intensity, offsetY: -6 * hold },
          forearmL: { rotationDeg: -68 * hold },
          upperArmR: { rotationDeg: -42 * hold * intensity, offsetY: -6 * hold },
          forearmR: { rotationDeg: 68 * hold },
        },
        { rootY: -3 * hold }
      );
    }

    case 'talk': {
      const g = Math.sin(sec * 5.2);
      const g2 = Math.cos(sec * 3.7);
      return makePose(
        {
          torso: { rotationDeg: g * 2.2 * intensity },
          head: { rotationDeg: g2 * 3.6 * intensity },
          upperArmL: { rotationDeg: (18 + g * 12) * intensity },
          forearmL: { rotationDeg: (-38 + g2 * 14) * intensity },
          upperArmR: { rotationDeg: (-26 + g2 * 15) * intensity },
          forearmR: { rotationDeg: (-42 - g * 16) * intensity },
        },
        { rootY: Math.abs(g) * -2 }
      );
    }

    case 'nod': {
      const nod = Math.sin(sec * 8.5) * 12 * intensity;
      return makePose({
        head: { rotationDeg: Math.max(-4, nod), offsetY: Math.max(0, nod * 0.35) },
        torso: { rotationDeg: nod * 0.15 },
      });
    }

    case 'shake-head': {
      const wag = Math.sin(sec * 11) * 9 * intensity;
      return makePose({
        head: { rotationDeg: wag * 0.45, offsetX: wag * 0.6 },
        torso: { rotationDeg: wag * 0.1 },
      });
    }

    case 'celebrate': {
      const hop = Math.abs(Math.sin(sec * 7.5)) * -18 * intensity;
      const sway = Math.sin(sec * 5.5) * 8 * intensity;
      return makePose(
        {
          torso: { rotationDeg: sway * 0.5 },
          head: { rotationDeg: -6 + sway * 0.4 },
          upperArmL: { rotationDeg: 146 - sway * 1.4 },
          forearmL: { rotationDeg: 18 },
          upperArmR: { rotationDeg: -146 - sway * 1.4 },
          forearmR: { rotationDeg: -18 },
          upperLegL: { rotationDeg: 6 },
          upperLegR: { rotationDeg: -6 },
        },
        { rootY: hop }
      );
    }

    case 'surprised': {
      const shock = applyEase(clamp01(localFrame / 10), 'editorialOut');
      const settle = progress > 0.45 ? 1 - (progress - 0.45) * 0.45 : 1;
      const amt = shock * settle * intensity;
      return makePose(
        {
          torso: { rotationDeg: -8 * amt },
          head: { rotationDeg: -10 * amt, offsetY: -4 * amt },
          upperArmL: { rotationDeg: 54 * amt },
          forearmL: { rotationDeg: -52 * amt },
          upperArmR: { rotationDeg: -54 * amt },
          forearmR: { rotationDeg: 52 * amt },
        },
        {
          rootY: -12 * amt,
          rootScaleX: 1 - 0.06 * amt,
          rootScaleY: 1 + 0.07 * amt,
        }
      );
    }

    case 'fall': {
      const t = applyEase(progress, 'cubicInOut');
      const bounce = progress > 0.72 ? Math.sin(((progress - 0.72) / 0.28) * Math.PI) * 10 : 0;
      return makePose(
        {
          torso: { rotationDeg: -84 * t * intensity },
          head: { rotationDeg: 14 * t },
          upperArmL: { rotationDeg: 85 * t },
          upperArmR: { rotationDeg: -72 * t },
          upperLegL: { rotationDeg: -18 * t },
          upperLegR: { rotationDeg: 22 * t },
        },
        { rootY: 108 * t - bounce }
      );
    }

    case 'pickup': {
      const bend = Math.sin(progress * Math.PI);
      return makePose(
        {
          torso: { rotationDeg: 48 * bend * intensity },
          head: { rotationDeg: -22 * bend },
          upperArmR: { rotationDeg: -56 * bend },
          forearmR: { rotationDeg: -18 * bend },
          upperLegL: { rotationDeg: -28 * bend },
          lowerLegL: { rotationDeg: 48 * bend },
          upperLegR: { rotationDeg: -24 * bend },
          lowerLegR: { rotationDeg: 44 * bend },
        },
        { rootY: 28 * bend }
      );
    }

    case 'hold-prop': {
      const subtle = Math.sin(sec * 2.2) * 2;
      return makePose({
        torso: { rotationDeg: subtle * 0.5 },
        upperArmR: { rotationDeg: -38 },
        forearmR: { rotationDeg: -52 + subtle },
        handR: { rotationDeg: 10 },
        upperArmL: { rotationDeg: 12 },
      });
    }

    case 'enter': {
      const slideIn = 1 - eased;
      const stride = slideIn > 0.04 ? Math.sin(sec * 7) * 24 : 0;
      return makePose(
        {
          torso: { rotationDeg: slideIn * 6 },
          upperArmL: { rotationDeg: -stride * 0.7 },
          upperArmR: { rotationDeg: stride * 0.7 },
          upperLegL: { rotationDeg: stride },
          lowerLegL: { rotationDeg: Math.max(0, -stride * 0.9) },
          upperLegR: { rotationDeg: -stride },
          lowerLegR: { rotationDeg: Math.max(0, stride * 0.9) },
        },
        { rootX: -220 * slideIn, rootY: Math.abs(stride) * -0.18 }
      );
    }

    case 'exit': {
      const slideOut = eased;
      const stride = slideOut < 0.96 ? Math.sin(sec * 7) * 24 : 0;
      return makePose(
        {
          torso: { rotationDeg: slideOut * 6 },
          upperArmL: { rotationDeg: -stride * 0.7 },
          upperArmR: { rotationDeg: stride * 0.7 },
          upperLegL: { rotationDeg: stride },
          lowerLegL: { rotationDeg: Math.max(0, -stride * 0.9) },
          upperLegR: { rotationDeg: -stride },
          lowerLegR: { rotationDeg: Math.max(0, stride * 0.9) },
        },
        { rootX: 240 * slideOut, rootY: Math.abs(stride) * -0.18 }
      );
    }
  }
}

/**
 * Smoothly blends between two full RigPose states across t in [0, 1].
 */
export function blendRigPoses(a: RigPose, b: RigPose, t: number): RigPose {
  const m = clamp01(t);
  const lerp = (x: number, y: number) => x + (y - x) * m;

  const parts: Record<RigPartId, PartPoseTransform> = {} as Record<
    RigPartId,
    PartPoseTransform
  >;

  for (const id of RIG_PART_IDS) {
    const pa = a.parts?.[id] ?? DEFAULT_PART;
    const pb = b.parts?.[id] ?? DEFAULT_PART;
    parts[id] = {
      rotationDeg: lerp(pa.rotationDeg, pb.rotationDeg),
      scaleX: lerp(pa.scaleX, pb.scaleX),
      scaleY: lerp(pa.scaleY, pb.scaleY),
      offsetX: lerp(pa.offsetX, pb.offsetX),
      offsetY: lerp(pa.offsetY, pb.offsetY),
    };
  }

  return {
    rootX: lerp(a.rootX ?? 0, b.rootX ?? 0),
    rootY: lerp(a.rootY ?? 0, b.rootY ?? 0),
    rootScaleX: lerp(a.rootScaleX ?? 1, b.rootScaleX ?? 1),
    rootScaleY: lerp(a.rootScaleY ?? 1, b.rootScaleY ?? 1),
    parts,
  };
}

/**
 * Evaluates a character timeline made of sequential or overlapping animation clips,
 * blending smoothly into and out of each clip.
 */
export function evaluateCharacterTimeline(
  frame: number,
  fps: number,
  clips: readonly CharacterAnimationClip[],
  defaultPose: RigPose
): RigPose {
  if (clips.length === 0) {
    return blendRigPoses(defaultPose, evaluateAnimationPreset('idle', frame, fps), 1);
  }

  const idle = blendRigPoses(defaultPose, evaluateAnimationPreset('idle', frame, fps), 0.75);
  let current = idle;

  const sorted = [...clips].sort((a, b) => a.startFrame - b.startFrame);
  for (const clip of sorted) {
    const end = clip.startFrame + clip.durationFrames;
    const blend = Math.max(1, Math.min(clip.blendFrames ?? 8, Math.floor(clip.durationFrames / 2)));

    if (frame < clip.startFrame || frame > end) continue;

    const clipPose = evaluateAnimationPreset(clip.id, frame - clip.startFrame, fps, {
      speed: clip.speed,
      intensity: clip.intensity,
      durationFrames: clip.durationFrames,
      easing: clip.easing,
    });

    const inWeight = clamp01((frame - clip.startFrame) / blend);
    const outWeight =
      clip === sorted[sorted.length - 1]
        ? 1
        : clamp01((end - frame) / blend);
    const weight = Math.min(inWeight, outWeight);

    current = blendRigPoses(current, clipPose, weight);
  }

  return current;
}

/**
 * Evaluates comedic anticipation -> impact squash -> stretch recovery multiplier.
 */
export function evaluateSquashStretch(
  localFrame: number,
  durationFrames = 24,
  intensity = 0.16
): { scaleX: number; scaleY: number } {
  if (localFrame < 0 || localFrame > durationFrames) {
    return { scaleX: 1, scaleY: 1 };
  }
  const p = clamp01(localFrame / durationFrames);
  const wave = Math.sin(p * Math.PI * 2) * (1 - p) * intensity;
  return {
    scaleX: 1 + wave,
    scaleY: 1 - wave * 0.9,
  };
}

/**
 * Freezes animation playback deterministically across a comedic reaction window.
 */
export function applyFreezeFrame(
  frame: number,
  freezeStartFrame?: number,
  freezeDurationFrames = 0
): number {
  if (freezeStartFrame === undefined || freezeDurationFrames <= 0) return frame;
  if (frame < freezeStartFrame) return frame;
  if (frame < freezeStartFrame + freezeDurationFrames) return freezeStartFrame;
  return frame - freezeDurationFrames;
}
