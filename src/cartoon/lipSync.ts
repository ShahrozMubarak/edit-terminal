import { CartoonExpression } from './expressions';

export const VISEME_SHAPES = [
  'closed',
  'rest',
  'aa',
  'ee',
  'oo',
  'fv',
  'mbp',
  'wide',
] as const;

export type VisemeShape = (typeof VISEME_SHAPES)[number];

export interface LipSyncCue {
  startFrame: number;
  endFrame: number;
  shape: VisemeShape;
  intensity?: number;
}

export interface VisemeFrameCue {
  frame: number;
  viseme: VisemeShape;
}

export interface DialogueLineSpec {
  id: string;
  speakerId: string;
  text: string;
  startFrame: number;
  durationFrames: number;
  /** Mode 1: Per-frame or downsampled normalized audio amplitudes [0..1]. */
  amplitudeSamples?: readonly number[];
  /** Mode 2: Manual timestamped mouth cues. */
  cues?: readonly LipSyncCue[];
  /** Mode 3: Explicit viseme timeline cues. */
  visemes?: readonly VisemeFrameCue[];
  talkingIntensity?: number;
  expression?: CartoonExpression;
  silenceThreshold?: number;
  bubbleDirection?: 'left' | 'right' | 'center';
}

export interface EvaluatedSpeakerDialogue {
  isSpeaking: boolean;
  viseme: VisemeShape;
  mouthOpenness: number; // [0..1]
  mouthWidthFactor: number;
  activeLine?: DialogueLineSpec;
  activeExpression?: CartoonExpression;
  bubbleProgress: number;
}

const VISEME_METRICS: Record<VisemeShape, { open: number; width: number }> = {
  closed: { open: 0, width: 1.0 },
  rest: { open: 0.14, width: 1.0 },
  mbp: { open: 0.04, width: 0.92 },
  fv: { open: 0.24, width: 1.05 },
  ee: { open: 0.42, width: 1.24 },
  oo: { open: 0.62, width: 0.68 },
  aa: { open: 0.78, width: 1.05 },
  wide: { open: 0.96, width: 1.22 },
};

/**
 * Deterministic vowel/consonant heuristic converting text + frame span into VisemeFrameCue[].
 * Explicitly a heuristic syllable rhythm estimator for script previews — NOT phoneme-aligned ASR.
 */
export function estimateTextVisemes(
  text: string,
  startFrame: number,
  durationFrames: number
): VisemeFrameCue[] {
  const clean = text.trim().toLowerCase();
  if (!clean || durationFrames <= 0) return [];

  const tokens = clean.match(/[a-z]+|[.,!?;]/g) ?? [];
  if (tokens.length === 0) return [];

  const cues: VisemeFrameCue[] = [];
  const step = Math.max(2, Math.floor(durationFrames / Math.max(1, tokens.length * 2.2)));
  let cursor = startFrame;

  for (const tok of tokens) {
    if (cursor >= startFrame + durationFrames) break;
    if (/^[.,!?;]$/.test(tok)) {
      cues.push({ frame: cursor, viseme: 'closed' });
      cursor += step;
      continue;
    }

    const chars = tok.split('');
    for (let i = 0; i < chars.length && cursor < startFrame + durationFrames; i += 2) {
      const ch = chars[i];
      let viseme: VisemeShape = 'aa';
      if (/[mbp]/.test(ch)) viseme = 'mbp';
      else if (/[fv]/.test(ch)) viseme = 'fv';
      else if (/[ou]/.test(ch)) viseme = 'oo';
      else if (/[ei]/.test(ch)) viseme = 'ee';
      else if (/[a]/.test(ch)) viseme = 'aa';
      else viseme = i % 4 === 0 ? 'rest' : 'aa';

      cues.push({ frame: cursor, viseme });
      cursor += step;
    }
  }

  cues.push({ frame: startFrame + durationFrames, viseme: 'closed' });
  return cues;
}

/**
 * Evaluates speaker mouth state at frame across amplitude arrays, manual mouth cues,
 * viseme streams, or script heuristics. Strictly closes mouth during silence.
 */
export function evaluateDialogueForSpeaker(
  frame: number,
  speakerId: string,
  dialogueLines: readonly DialogueLineSpec[]
): EvaluatedSpeakerDialogue {
  const activeLine = dialogueLines.find(
    (line) =>
      line.speakerId === speakerId &&
      frame >= line.startFrame &&
      frame < line.startFrame + line.durationFrames
  );

  if (!activeLine) {
    return {
      isSpeaking: false,
      viseme: 'closed',
      mouthOpenness: 0,
      mouthWidthFactor: 1,
      bubbleProgress: 0,
    };
  }

  const localFrame = frame - activeLine.startFrame;
  const talkingIntensity = activeLine.talkingIntensity ?? 1;
  const silenceThreshold = activeLine.silenceThreshold ?? 0.06;
  const bubbleProgress = Math.min(1, localFrame / 10);

  // Mode 1: Audio amplitude array (closes cleanly whenever amplitude < threshold)
  if (activeLine.amplitudeSamples && activeLine.amplitudeSamples.length > 0) {
    const ratio = localFrame / Math.max(1, activeLine.durationFrames - 1);
    const idx = Math.min(
      activeLine.amplitudeSamples.length - 1,
      Math.max(0, Math.round(ratio * (activeLine.amplitudeSamples.length - 1)))
    );
    const amp = Math.max(0, Math.min(1, activeLine.amplitudeSamples[idx] ?? 0));
    if (amp < silenceThreshold) {
      return {
        isSpeaking: false,
        viseme: 'closed',
        mouthOpenness: 0,
        mouthWidthFactor: 1,
        activeLine,
        activeExpression: activeLine.expression,
        bubbleProgress,
      };
    }

    const scaled = Math.min(1, amp * talkingIntensity);
    const viseme: VisemeShape =
      scaled > 0.72 ? 'wide' : scaled > 0.44 ? 'aa' : scaled > 0.22 ? 'ee' : 'rest';
    return {
      isSpeaking: true,
      viseme,
      mouthOpenness: scaled,
      mouthWidthFactor: VISEME_METRICS[viseme].width,
      activeLine,
      activeExpression: activeLine.expression,
      bubbleProgress,
    };
  }

  // Mode 2: Manual timestamped mouth cues
  if (activeLine.cues && activeLine.cues.length > 0) {
    const cue = activeLine.cues.find(
      (c) => frame >= c.startFrame && frame <= c.endFrame
    );
    const viseme: VisemeShape = cue?.shape ?? 'closed';
    const m = VISEME_METRICS[viseme];
    const open = Math.min(1, m.open * (cue?.intensity ?? talkingIntensity));
    return {
      isSpeaking: viseme !== 'closed',
      viseme,
      mouthOpenness: open,
      mouthWidthFactor: m.width,
      activeLine,
      activeExpression: activeLine.expression,
      bubbleProgress,
    };
  }

  // Mode 3: Viseme timeline OR heuristic text estimator
  const visemeSeq =
    activeLine.visemes && activeLine.visemes.length > 0
      ? activeLine.visemes
      : estimateTextVisemes(
          activeLine.text,
          activeLine.startFrame,
          activeLine.durationFrames
        );

  let viseme: VisemeShape = 'closed';
  for (const v of visemeSeq) {
    if (v.frame <= frame) viseme = v.viseme;
    else break;
  }

  const m = VISEME_METRICS[viseme];
  return {
    isSpeaking: viseme !== 'closed',
    viseme,
    mouthOpenness: Math.min(1, m.open * talkingIntensity),
    mouthWidthFactor: m.width,
    activeLine,
    activeExpression: activeLine.expression,
    bubbleProgress,
  };
}
