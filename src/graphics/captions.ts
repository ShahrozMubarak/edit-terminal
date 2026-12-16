import { z } from 'zod';

export const WordCueSchema = z.object({
  word: z.string().min(1),
  startSeconds: z.number().min(0),
  endSeconds: z.number().min(0),
});

export const CaptionCueSchema = z.object({
  id: z.string().min(1),
  startSeconds: z.number().min(0),
  endSeconds: z.number().min(0),
  text: z.string().min(1),
  /** Explicitly separates supplied/measured timing from heuristic estimates. */
  timingSource: z.enum(['supplied', 'estimated']).default('supplied'),
  words: z.array(WordCueSchema).optional(),
});

export type WordCue = z.infer<typeof WordCueSchema>;
export type CaptionCue = z.infer<typeof CaptionCueSchema>;

function parseTimestamp(raw: string): number {
  const normalized = raw.trim().replace(',', '.');
  const parts = normalized.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) {
    throw new Error(`Invalid caption timestamp: "${raw}"`);
  }
  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  throw new Error(`Unsupported timestamp format: "${raw}"`);
}

function formatTimestamp(seconds: number, decimalSep: ',' | '.'): string {
  const clamped = Math.max(0, seconds);
  const totalMs = Math.round(clamped * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const s = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const m = totalMin % 60;
  const h = Math.floor(totalMin / 60);

  const pad2 = (n: number) => String(n).padStart(2, '0');
  const pad3 = (n: number) => String(n).padStart(3, '0');
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}${decimalSep}${pad3(ms)}`;
}

/**
 * Shared parser for both SRT and WebVTT subtitle files.
 */
export function parseSubtitles(content: string): CaptionCue[] {
  const clean = content
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/^WEBVTT[^\n]*\n+/i, '')
    .trim();

  if (!clean) return [];

  const blocks = clean.split(/\n{2,}/);
  const cues: CaptionCue[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const lines = blocks[i]
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) continue;

    let timeIdx = lines.findIndex((l) => l.includes('-->'));
    if (timeIdx === -1) continue;

    const [startRaw, endRaw] = lines[timeIdx].split('-->').map((s) => s.trim().split(/\s+/)[0]);
    const text = lines.slice(timeIdx + 1).join(' ').trim();
    if (!text) continue;

    const startSeconds = parseTimestamp(startRaw);
    const endSeconds = parseTimestamp(endRaw);
    const id = timeIdx > 0 ? lines[0] : `cue-${cues.length + 1}`;

    cues.push(
      CaptionCueSchema.parse({
        id,
        startSeconds,
        endSeconds: Math.max(startSeconds + 0.05, endSeconds),
        text,
        timingSource: 'supplied',
      })
    );
  }

  return cues;
}

export function serializeSrt(cues: readonly CaptionCue[]): string {
  return cues
    .map(
      (cue, idx) =>
        `${idx + 1}\n${formatTimestamp(cue.startSeconds, ',')} --> ${formatTimestamp(cue.endSeconds, ',')}\n${cue.text}`
    )
    .join('\n\n')
    .concat('\n');
}

export function serializeVtt(cues: readonly CaptionCue[]): string {
  const body = cues
    .map(
      (cue) =>
        `${formatTimestamp(cue.startSeconds, '.')} --> ${formatTimestamp(cue.endSeconds, '.')}\n${cue.text}`
    )
    .join('\n\n');
  return `WEBVTT\n\n${body}\n`;
}

/**
 * Deterministic word-timing estimator (weighted by character length).
 * Marked explicitly as 'estimated' when used on a CaptionCue.
 */
export function estimateWordCues(
  text: string,
  startSeconds: number,
  endSeconds: number
): WordCue[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const duration = Math.max(0.1, endSeconds - startSeconds);
  const weights = words.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9]/g, '').length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  let cursor = startSeconds;
  return words.map((word, idx) => {
    const seg = (weights[idx] / totalWeight) * duration;
    const start = cursor;
    const end = idx === words.length - 1 ? endSeconds : cursor + seg;
    cursor = end;
    return {
      word,
      startSeconds: Number(start.toFixed(3)),
      endSeconds: Number(end.toFixed(3)),
    };
  });
}

export function findActiveCaptionCue(
  cues: readonly CaptionCue[],
  timeSeconds: number
): CaptionCue | null {
  for (const cue of cues) {
    if (timeSeconds >= cue.startSeconds && timeSeconds <= cue.endSeconds) {
      return cue;
    }
  }
  return null;
}

