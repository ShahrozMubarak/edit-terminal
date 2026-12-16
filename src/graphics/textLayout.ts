/**
 * Deterministic text measurement, wrapping, and overflow fitting helpers
 * for 1920x1080 documentary frames (preserving mobile-preview legibility).
 */

export interface TextFitOptions {
  text: string;
  maxWidthPx: number;
  maxLines: number;
  preferredFontSizePx: number;
  minFontSizePx?: number;
  /** Approximate average glyph advance ratio relative to fontSize (0.52 sans, 0.56 serif, 0.6 mono). */
  avgCharWidthRatio?: number;
}

export interface TextFitResult {
  fontSizePx: number;
  lines: string[];
  truncated: boolean;
  mobileReadable: boolean;
}

export function wrapTextToLines(
  text: string,
  maxWidthPx: number,
  fontSizePx: number,
  avgCharWidthRatio = 0.54
): string[] {
  const clean = text.trim().replace(/\s+/g, ' ');
  if (!clean) return [];

  const maxCharsPerLine = Math.max(
    6,
    Math.floor(maxWidthPx / Math.max(1, fontSizePx * avgCharWidthRatio))
  );
  const words = clean.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxCharsPerLine) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Fits text into a target box by stepping down font size before truncating,
 * ensuring deterministic wrapping with zero DOM measurement jitter.
 */
export function fitTextToBox(opts: TextFitOptions): TextFitResult {
  const minSize = opts.minFontSizePx ?? 18;
  const ratio = opts.avgCharWidthRatio ?? 0.54;

  let size = opts.preferredFontSizePx;
  let lines = wrapTextToLines(opts.text, opts.maxWidthPx, size, ratio);

  while (lines.length > opts.maxLines && size > minSize) {
    size = Math.max(minSize, size - 2);
    lines = wrapTextToLines(opts.text, opts.maxWidthPx, size, ratio);
  }

  let truncated = false;
  if (lines.length > opts.maxLines) {
    truncated = true;
    lines = lines.slice(0, opts.maxLines);
    const last = lines[lines.length - 1];
    lines[lines.length - 1] =
      last.length > 3 ? `${last.slice(0, last.length - 1).trimEnd()}…` : `${last}…`;
  }

  // On a 390px-wide mobile preview of a 1920px frame (~0.203x scale),
  // >= 20px at 1080p remains legible for captions/subheads and >= 18px for body.
  const mobileReadable = size >= 18;

  return {
    fontSizePx: size,
    lines,
    truncated,
    mobileReadable,
  };
}

/**
 * Reliable documentary number formatting with explicit unit suffix and tabular precision.
 */
export function formatDocumentaryNumber(
  value: number,
  options?: {
    decimals?: number;
    unit?: string;
    compact?: boolean;
  }
): string {
  const decimals = options?.decimals ?? (Number.isInteger(value) ? 0 : 1);
  let formatted: string;

  if (options?.compact && Math.abs(value) >= 1_000_000_000) {
    formatted = `${(value / 1_000_000_000).toFixed(decimals)}B`;
  } else if (options?.compact && Math.abs(value) >= 1_000_000) {
    formatted = `${(value / 1_000_000).toFixed(decimals)}M`;
  } else if (options?.compact && Math.abs(value) >= 10_000) {
    formatted = `${(value / 1_000).toFixed(decimals)}K`;
  } else {
    formatted = value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  return options?.unit ? `${formatted} ${options.unit}`.trim() : formatted;
}

