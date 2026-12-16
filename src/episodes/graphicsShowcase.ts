import { estimateWordCues } from '../graphics/captions';
import {
  computeEpisodeDurationFrames,
  EpisodeManifest,
  EpisodeManifestSchema,
} from '../schemas/episode';
import type { ThemeId } from '../theme/themes';

const SAMPLE_CAPTION_1 =
  'Unified typography and theme tokens keep maps, cartoons, and data graphics visually coherent.';
const SAMPLE_CAPTION_2 =
  'Bar lengths enforce a zero baseline while circle comparisons scale by square-root area.';
const SAMPLE_CAPTION_3 =
  'Switching themes changes color and font tokens without altering scene durations or animation.';

const RAW_GRAPHICS_SHOWCASE: EpisodeManifest = {
  episodeId: 'phase4e-graphics-showcase',
  title: 'GeoStudio Typography, Data Graphics & Unified Themes Showcase',
  fps: 30,
  width: 1920,
  height: 1080,
  themeId: 'dark-documentary',
  scenes: [
    {
      id: 'gfx-01-titles-and-captions',
      startSeconds: 0,
      durationSeconds: 9,
      durationInFrames: 270,
      narration: '',
      sceneType: 'graphics-scene',
      graphics: {
        mode: 'title-showcase',
        kicker: 'PHASE 4E · TYPOGRAPHY & UNIFIED THEMES',
        headline: 'Readable Editorial Typography Across Every Scene',
        subtitle:
          'Deterministic word reveals, keyword highlights, chapter titles, and mobile-safe captions share one validated theme token schema.',
        keywords: ['Deterministic', 'keyword', 'highlights', 'validated'],
        chapterNumber: 'CHAPTER 01 · TYPE SYSTEM',
        lowerThird: {
          roleTag: 'EDITORIAL DESIGN SYSTEM',
          name: 'GeoStudio Theme Engine',
          affiliation: 'Dark Documentary · Historical Paper · Cartoon Editorial',
          accent: 'gold',
        },
        captions: [
          {
            id: 'cap-1',
            startSeconds: 0.5,
            endSeconds: 8.2,
            text: SAMPLE_CAPTION_1,
            timingSource: 'estimated',
            words: estimateWordCues(SAMPLE_CAPTION_1, 0.5, 8.2),
          },
        ],
      },
      animation: { parallaxFactor: 0, subtitleStartFrame: 10 },
      assets: ['geostudio-theme-tokens'],
      overlays: {
        title: 'Typography & Unified Themes',
        accent: 'gold',
        citation: 'GeoStudio Phase 4E Typography System',
        showSubtitles: false,
      },
      sources: ['GeoStudio Internal Design Specification'],
      transitionOut: { type: 'slateWipe', durationInFrames: 15 },
    },
    {
      id: 'gfx-02-data-comparison',
      startSeconds: 8.5,
      durationSeconds: 9.5,
      durationInFrames: 285,
      narration: '',
      sceneType: 'graphics-scene',
      graphics: {
        mode: 'data-comparison',
        kicker: 'MATHEMATICALLY ACCURATE DATA GRAPHICS',
        headline: 'Zero-Baseline Bars & Square-Root Area Comparisons',
        keywords: [],
        stat: {
          label: 'SAMPLE TRANSIT VOLUME',
          value: 20.5,
          unit: 'M bbl/d',
          decimals: 1,
          source: 'Illustrative demo metric (labeled)',
          isDemoData: true,
        },
        bars: {
          title: 'Illustrative Corridor Throughput',
          unit: 'index pts',
          source: 'GeoStudio Demonstration Dataset',
          isDemoData: true,
          items: [
            { label: 'Corridor Alpha', value: 100, highlight: true },
            { label: 'Corridor Beta', value: 64 },
            { label: 'Corridor Gamma', value: 38 },
            { label: 'Corridor Delta', value: 21 },
          ],
        },
        areaComparison: {
          title: 'Area-Proportional Scale (r ∝ √v)',
          unit: 'units',
          source: 'GeoStudio Demonstration Dataset',
          isDemoData: true,
          items: [
            { label: 'Tier A', value: 100, accent: 'gold' },
            { label: 'Tier B', value: 50, accent: 'conflict' },
            { label: 'Tier C', value: 25, accent: 'neutral' },
          ],
        },
        captions: [
          {
            id: 'cap-2',
            startSeconds: 0.6,
            endSeconds: 8.5,
            text: SAMPLE_CAPTION_2,
            timingSource: 'estimated',
            words: estimateWordCues(SAMPLE_CAPTION_2, 0.6, 8.5),
          },
        ],
      },
      animation: { parallaxFactor: 0, subtitleStartFrame: 10 },
      assets: ['geostudio-theme-tokens'],
      overlays: {
        title: 'Data Comparison Graphics',
        accent: 'gold',
        citation: 'Demonstration Data · GeoStudio Phase 4E',
        showSubtitles: false,
      },
      sources: ['GeoStudio Demonstration Dataset (Explicitly Labeled)'],
      transitionOut: { type: 'matchZoom', durationInFrames: 15 },
    },
    {
      id: 'gfx-03-timeline-editorial',
      startSeconds: 17.5,
      durationSeconds: 9,
      durationInFrames: 270,
      narration: '',
      sceneType: 'graphics-scene',
      graphics: {
        mode: 'timeline-editorial',
        kicker: 'CHRONOLOGY & TRANSITION TIMING',
        headline: 'Shared Transition & Timeline Compiler',
        subtitle:
          'Cuts preserve zero overlap while fades, wipes, zooms, and paper reveals compute one shared timeline.',
        keywords: [],
        timeline: {
          title: 'GeoStudio Engine Evolution (Phases 4A–4E)',
          source: 'GeoStudio Roadmap Progress Ledger',
          isDemoData: false,
          events: [
            {
              year: '4A',
              label: 'Map Engine V2',
              detail: 'Satellite, strategic dark, and historical paper presets.',
            },
            {
              year: '4B',
              label: '3D Earth',
              detail: 'Spherical GIS globe, routes, and 2D fallback.',
            },
            {
              year: '4C',
              label: 'Cartoon V2',
              detail: '21-slot FK rig, 20 presets, and offline lip-sync.',
            },
            {
              year: '4D–4E',
              label: 'Archival & Themes',
              detail: 'Mixed-media collages, SRT/VTT captions, and theme tokens.',
              highlight: true,
            },
          ],
        },
        captions: [
          {
            id: 'cap-3',
            startSeconds: 0.6,
            endSeconds: 8.2,
            text: SAMPLE_CAPTION_3,
            timingSource: 'estimated',
            words: estimateWordCues(SAMPLE_CAPTION_3, 0.6, 8.2),
          },
        ],
      },
      animation: { parallaxFactor: 0, subtitleStartFrame: 10 },
      assets: ['geostudio-theme-tokens'],
      overlays: {
        title: 'Timeline & Transitions',
        accent: 'gold',
        citation: 'GeoStudio Roadmap Progress Ledger',
        showSubtitles: false,
      },
      sources: ['GeoStudio Roadmap Progress Ledger'],
      transitionOut: { type: 'paperReveal', durationInFrames: 15 },
    },
    {
      id: 'gfx-04-closing-slate',
      startSeconds: 26,
      durationSeconds: 9,
      durationInFrames: 270,
      narration: '',
      sceneType: 'graphics-scene',
      graphics: {
        mode: 'closing-slate',
        headline: 'GeoStudio Phase 4E Verified',
        keywords: [],
        closingCredits: {
          heading: 'GeoStudio Unified Presentation Layer',
          lines: [
            'Themes: Dark Documentary · Historical Paper · Cartoon Editorial',
            'Transitions: Cut · Fade · Wipe · Slate Wipe · Match Zoom · Paper Reveal',
            'Captions: Shared SRT / WebVTT parser, serializer, and word-cue overlay',
          ],
          nextChapterHint: 'NEXT STAGE: PHASE 5 — REUSABLE PRODUCTION PIPELINE',
        },
      },
      animation: { parallaxFactor: 0, subtitleStartFrame: 10 },
      assets: ['geostudio-theme-tokens'],
      overlays: {
        title: 'Closing Slate',
        accent: 'gold',
        citation: 'GeoStudio Phase 4E',
        showSubtitles: false,
      },
      sources: ['GeoStudio Phase 4E'],
    },
  ],
};

export const GRAPHICS_SHOWCASE_MANIFEST: EpisodeManifest =
  EpisodeManifestSchema.parse(RAW_GRAPHICS_SHOWCASE);

export const GRAPHICS_SHOWCASE_FRAMES = computeEpisodeDurationFrames(
  GRAPHICS_SHOWCASE_MANIFEST
);

/**
 * Returns a theme-switched copy of any EpisodeManifest while guaranteeing
 * identical scene durations, data, and transition math.
 */
export function applyEpisodeTheme(
  manifest: EpisodeManifest,
  themeId: ThemeId
): EpisodeManifest {
  return EpisodeManifestSchema.parse({
    ...manifest,
    themeId,
  });
}

