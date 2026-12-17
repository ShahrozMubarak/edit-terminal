import { describe, expect, it } from 'vitest';
import { clampScrubberValue } from '../app/components/ui/Primitives';
import {
  contrastRatio,
  RADII,
  SPACING_SCALE,
  STUDIO_THEMES,
  TYPOGRAPHY_SCALE,
} from '../app/design/tokens';

describe('Phase 9B Professional Application Design System', () => {
  it('enforces WCAG AA >= 4.5:1 contrast for primary, secondary, accent, and status text in both themes', () => {
    for (const theme of Object.values(STUDIO_THEMES)) {
      // Primary ink over main background, panel surface, and elevated surface
      expect(contrastRatio(theme.ink, theme.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.ink, theme.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.ink, theme.surfaceElevated)).toBeGreaterThanOrEqual(4.5);

      // Muted metadata text over main background, panel surface, and elevated surface
      expect(contrastRatio(theme.muted, theme.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.muted, theme.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.muted, theme.surfaceElevated)).toBeGreaterThanOrEqual(4.5);

      // Accent text over accent-soft pills/selection rows
      expect(contrastRatio(theme.accentText, theme.accentSoft)).toBeGreaterThanOrEqual(4.5);

      // Inverted primary solid button
      expect(contrastRatio(theme.btnInkText, theme.btnInkBg)).toBeGreaterThanOrEqual(4.5);

      // Semantic banners
      expect(contrastRatio(theme.okText, theme.okBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.warnText, theme.warnBg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(theme.dangerText, theme.dangerBg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('defines consistent typography, spacing, and radii design scales', () => {
    expect(TYPOGRAPHY_SCALE.panelHeading.sizePx).toBe(13);
    expect(SPACING_SCALE).toEqual([0, 4, 8, 12, 16, 24, 32, 48, 64]);
    expect(RADII.pill).toBe(999);
  });

  it('clamps and snaps NumericScrubber values deterministically without float drift', () => {
    expect(clampScrubberValue(10.34, 1, 120, 0.5)).toBe(10.5);
    expect(clampScrubberValue(-5, 1, 120, 0.5)).toBe(1);
    expect(clampScrubberValue(999, 1, 120, 0.5)).toBe(120);
    expect(clampScrubberValue(Number.NaN, 1, 120, 0.5)).toBe(1);
    expect(clampScrubberValue(3.3333, 0, 10, 0.1)).toBe(3.3);
  });
});
