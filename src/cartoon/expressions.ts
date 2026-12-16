export const CARTOON_EXPRESSIONS = [
  'neutral',
  'happy',
  'angry',
  'sad',
  'surprised',
  'confused',
  'worried',
  'determined',
  'skeptical',
  'laughing',
] as const;

export type CartoonExpression = (typeof CARTOON_EXPRESSIONS)[number];

export interface ExpressionKeyframe {
  frame: number;
  expression: CartoonExpression;
  /** Optional comedic exaggeration scale (1.0 = normal, 1.4 = exaggerated). */
  exaggeration?: number;
  pupilOffsetX?: number;
  pupilOffsetY?: number;
}

export interface EvaluatedExpressionState {
  expression: CartoonExpression;
  exaggeration: number;
  eyeOpenLeft: number;
  eyeOpenRight: number;
  isBlinking: boolean;
  pupilOffsetX: number;
  pupilOffsetY: number;
  browLeftAngleDeg: number;
  browRightAngleDeg: number;
  browLeftOffsetY: number;
  browRightOffsetY: number;
  mouthCurve: number; // -1 sad .. +1 wide grin
  defaultMouthOpen: number;
  showSweatDrop: boolean;
  showBlush: boolean;
  eyeScale: number;
}

const EXPRESSION_PRESETS: Record<
  CartoonExpression,
  Omit<EvaluatedExpressionState, 'expression' | 'exaggeration' | 'isBlinking' | 'pupilOffsetX' | 'pupilOffsetY'>
> = {
  neutral: {
    eyeOpenLeft: 1,
    eyeOpenRight: 1,
    browLeftAngleDeg: 0,
    browRightAngleDeg: 0,
    browLeftOffsetY: 0,
    browRightOffsetY: 0,
    mouthCurve: 0.12,
    defaultMouthOpen: 0,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 1,
  },
  happy: {
    eyeOpenLeft: 0.85,
    eyeOpenRight: 0.85,
    browLeftAngleDeg: -6,
    browRightAngleDeg: 6,
    browLeftOffsetY: -3,
    browRightOffsetY: -3,
    mouthCurve: 0.85,
    defaultMouthOpen: 0.25,
    showSweatDrop: false,
    showBlush: true,
    eyeScale: 1.05,
  },
  angry: {
    eyeOpenLeft: 0.88,
    eyeOpenRight: 0.88,
    browLeftAngleDeg: 22,
    browRightAngleDeg: -22,
    browLeftOffsetY: 3,
    browRightOffsetY: 3,
    mouthCurve: -0.78,
    defaultMouthOpen: 0.18,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 1.02,
  },
  sad: {
    eyeOpenLeft: 0.78,
    eyeOpenRight: 0.78,
    browLeftAngleDeg: -18,
    browRightAngleDeg: 18,
    browLeftOffsetY: -1,
    browRightOffsetY: -1,
    mouthCurve: -0.82,
    defaultMouthOpen: 0,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 0.96,
  },
  surprised: {
    eyeOpenLeft: 1.25,
    eyeOpenRight: 1.25,
    browLeftAngleDeg: -10,
    browRightAngleDeg: 10,
    browLeftOffsetY: -8,
    browRightOffsetY: -8,
    mouthCurve: 0,
    defaultMouthOpen: 0.88,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 1.24,
  },
  confused: {
    eyeOpenLeft: 1.05,
    eyeOpenRight: 0.82,
    browLeftAngleDeg: -14,
    browRightAngleDeg: 16,
    browLeftOffsetY: -6,
    browRightOffsetY: 2,
    mouthCurve: -0.25,
    defaultMouthOpen: 0.08,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 1.0,
  },
  worried: {
    eyeOpenLeft: 1.02,
    eyeOpenRight: 1.02,
    browLeftAngleDeg: -20,
    browRightAngleDeg: 20,
    browLeftOffsetY: -4,
    browRightOffsetY: -4,
    mouthCurve: -0.65,
    defaultMouthOpen: 0.15,
    showSweatDrop: true,
    showBlush: false,
    eyeScale: 1.04,
  },
  determined: {
    eyeOpenLeft: 0.82,
    eyeOpenRight: 0.82,
    browLeftAngleDeg: 14,
    browRightAngleDeg: -14,
    browLeftOffsetY: 2,
    browRightOffsetY: 2,
    mouthCurve: -0.15,
    defaultMouthOpen: 0,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 0.98,
  },
  skeptical: {
    eyeOpenLeft: 1.0,
    eyeOpenRight: 0.56,
    browLeftAngleDeg: -12,
    browRightAngleDeg: 12,
    browLeftOffsetY: -6,
    browRightOffsetY: 3,
    mouthCurve: -0.1,
    defaultMouthOpen: 0,
    showSweatDrop: false,
    showBlush: false,
    eyeScale: 1.0,
  },
  laughing: {
    eyeOpenLeft: 0.25,
    eyeOpenRight: 0.25,
    browLeftAngleDeg: -8,
    browRightAngleDeg: 8,
    browLeftOffsetY: -5,
    browRightOffsetY: -5,
    mouthCurve: 1.0,
    defaultMouthOpen: 0.92,
    showSweatDrop: false,
    showBlush: true,
    eyeScale: 1.06,
  },
};

/**
 * Evaluates independent eye openness, eyebrow slant/height, pupil tracking,
 * blink cadence, and mouth expression preset from frame keyframes.
 */
export function evaluateExpressionState(
  frame: number,
  keyframes: readonly ExpressionKeyframe[] | CartoonExpression = 'neutral',
  options: { blinkSeed?: number } = {}
): EvaluatedExpressionState {
  let active: ExpressionKeyframe = {
    frame: 0,
    expression: typeof keyframes === 'string' ? keyframes : 'neutral',
    exaggeration: 1,
    pupilOffsetX: 0,
    pupilOffsetY: 0,
  };

  if (Array.isArray(keyframes) && keyframes.length > 0) {
    const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
    active = sorted[0];
    for (const kf of sorted) {
      if (kf.frame <= frame) active = kf;
      else break;
    }
  }

  const preset = EXPRESSION_PRESETS[active.expression] ?? EXPRESSION_PRESETS.neutral;
  const ex = Math.max(0.5, Math.min(1.6, active.exaggeration ?? 1));
  const blinkMod = (frame + (options.blinkSeed ?? 0)) % 94;
  const isBlinking =
    active.expression !== 'surprised' &&
    active.expression !== 'laughing' &&
    blinkMod >= 90;

  return {
    expression: active.expression,
    exaggeration: ex,
    eyeOpenLeft: isBlinking ? 0.08 : preset.eyeOpenLeft,
    eyeOpenRight: isBlinking ? 0.08 : preset.eyeOpenRight,
    isBlinking,
    pupilOffsetX: active.pupilOffsetX ?? 0,
    pupilOffsetY: active.pupilOffsetY ?? 0,
    browLeftAngleDeg: preset.browLeftAngleDeg * ex,
    browRightAngleDeg: preset.browRightAngleDeg * ex,
    browLeftOffsetY: preset.browLeftOffsetY * ex,
    browRightOffsetY: preset.browRightOffsetY * ex,
    mouthCurve: preset.mouthCurve,
    defaultMouthOpen: Math.min(1, preset.defaultMouthOpen * ex),
    showSweatDrop: preset.showSweatDrop,
    showBlush: preset.showBlush,
    eyeScale: 1 + (preset.eyeScale - 1) * ex,
  };
}
