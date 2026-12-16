import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GraphicsSceneSpecSchema } from '../src/graphics/graphicsSchema';
import {
  applyEpisodeTheme,
  GRAPHICS_SHOWCASE_FRAMES,
  GRAPHICS_SHOWCASE_MANIFEST,
} from '../src/episodes/graphicsShowcase';
import {
  MIXED_ENGINE_SHOWCASE_FRAMES,
  MIXED_ENGINE_SHOWCASE_MANIFEST,
} from '../src/episodes/mixedEngineShowcase';
import {
  estimateWordCues,
  findActiveCaptionCue,
  parseSubtitles,
  serializeSrt,
  serializeVtt,
} from '../src/graphics/captions';
import {
  fitTextToBox,
  formatDocumentaryNumber,
} from '../src/graphics/textLayout';
import {
  computeEpisodeDurationFrames,
  computeSceneStartFrames,
  EpisodeManifestSchema,
} from '../src/schemas/episode';
import {
  resolveGeoStudioTheme,
  THEME_PRESETS,
} from '../src/theme/themes';

describe('Phase 4E: Typography, Motion Graphics & Unified Themes', () => {
  it('switches themes without altering scene durations, frame counts, or data', () => {
    const dark = GRAPHICS_SHOWCASE_MANIFEST;
    const paper = applyEpisodeTheme(dark, 'historical-paper');
    const cartoon = applyEpisodeTheme(dark, 'cartoon-editorial');

    expect(computeEpisodeDurationFrames(paper)).toBe(GRAPHICS_SHOWCASE_FRAMES);
    expect(computeEpisodeDurationFrames(cartoon)).toBe(GRAPHICS_SHOWCASE_FRAMES);
    expect(computeSceneStartFrames(paper)).toEqual(computeSceneStartFrames(dark));
    expect(paper.scenes.length).toBe(dark.scenes.length);
    expect(paper.themeId).toBe('historical-paper');

    const resolvedPaper = resolveGeoStudioTheme('historical-paper');
    const resolvedDark = resolveGeoStudioTheme('dark-documentary');
    expect(resolvedPaper.colors.background).not.toBe(resolvedDark.colors.background);
    expect(Object.keys(THEME_PRESETS)).toEqual([
      'dark-documentary',
      'historical-paper',
      'cartoon-editorial',
    ]);
  });

  it('round-trips SRT and WebVTT captions and computes deterministic word cues', () => {
    const sampleSrt = `1
00:00:01,000 --> 00:00:04,250
Maritime routes concentrate global energy transit.

2
00:00:04,500 --> 00:00:07,000
Captions stay synchronized across preview and export.
`;
    const cues = parseSubtitles(sampleSrt);
    expect(cues).toHaveLength(2);
    expect(cues[0].startSeconds).toBeCloseTo(1.0, 3);
    expect(cues[0].endSeconds).toBeCloseTo(4.25, 3);
    expect(cues[0].timingSource).toBe('supplied');

    const vtt = serializeVtt(cues);
    expect(vtt.startsWith('WEBVTT')).toBe(true);
    const reparsedFromVtt = parseSubtitles(vtt);
    expect(reparsedFromVtt).toHaveLength(2);
    expect(reparsedFromVtt[1].text).toBe(cues[1].text);

    const srtAgain = serializeSrt(reparsedFromVtt);
    expect(srtAgain).toContain('00:00:01,000 --> 00:00:04,250');

    const words = estimateWordCues(cues[0].text, 1.0, 4.25);
    expect(words).toHaveLength(6);
    expect(words[0].startSeconds).toBeCloseTo(1.0, 3);
    expect(words[words.length - 1].endSeconds).toBeCloseTo(4.25, 3);

    expect(findActiveCaptionCue(cues, 2.5)?.id).toBe(cues[0].id);
    expect(findActiveCaptionCue(cues, 9.0)).toBeNull();
  });

  it('fits overflowing headlines cleanly and formats documentary numbers with units', () => {
    const fit = fitTextToBox({
      text: 'A Very Long Geopolitical Documentary Headline That Must Fit Inside Two Lines Cleanly',
      maxWidthPx: 900,
      maxLines: 2,
      preferredFontSizePx: 70,
      minFontSizePx: 32,
    });
    expect(fit.lines.length).toBeLessThanOrEqual(2);
    expect(fit.fontSizePx).toBeLessThan(70);
    expect(fit.mobileReadable).toBe(true);

    expect(formatDocumentaryNumber(20.5, { decimals: 1, unit: 'M bbl/d' })).toBe('20.5 M bbl/d');
    expect(formatDocumentaryNumber(1_250_000, { decimals: 2, compact: true })).toBe('1.25M');
  });

  it('computes exact transition overlaps (0 on cut, N on overlap) for Graphics & Mixed-Engine manifests', () => {
    const gfx = EpisodeManifestSchema.parse(GRAPHICS_SHOWCASE_MANIFEST);
    // 270 + 285 + 270 + 270 - 3*15 = 1050 frames (35.0s at 30fps)
    expect(GRAPHICS_SHOWCASE_FRAMES).toBe(1050);
    expect(computeSceneStartFrames(gfx)).toEqual([0, 255, 525, 780]);

    const mixed = EpisodeManifestSchema.parse(MIXED_ENGINE_SHOWCASE_MANIFEST);
    // 135 + 135 + 135 + 135 + 105 - (15 + 15 + 15 + 0 [cut]) = 600 frames (20.0s at 30fps)
    expect(MIXED_ENGINE_SHOWCASE_FRAMES).toBe(600);
    expect(computeSceneStartFrames(mixed)).toEqual([0, 120, 240, 360, 495]);
    expect(mixed.scenes.map((s) => s.sceneType)).toEqual([
      'earth-globe',
      'cinematic-map-v2',
      'cartoon-scene',
      'archival-scene',
      'graphics-scene',
    ]);
  });

  it('excludes hardcoded demo boilerplate from GraphicsScene.tsx and accepts chapterSubtitle', () => {
    const gfxSource = fs.readFileSync(
      path.join(process.cwd(), 'src/components/graphics/GraphicsScene.tsx'),
      'utf8'
    );
    expect(gfxSource).not.toContain('Unified theme tokens');

    const parsed = GraphicsSceneSpecSchema.safeParse({
      mode: 'title-showcase',
      headline: 'Geography of the Strait of Hormuz',
      chapterNumber: 'ACT I',
      chapterTitle: 'Strait of Hormuz',
      chapterSubtitle: 'Maritime gateway linking the Persian Gulf to the Gulf of Oman.',
    });
    expect(parsed.success).toBe(true);
  });
});

