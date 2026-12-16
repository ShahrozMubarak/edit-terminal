# GeoStudio — Motion Graphics, Captions & Transitions Engine (Phase 4E)

Phase 4E unifies typography, captions, data graphics, and scene transitions across all GeoStudio engines (`earth-globe`, `cinematic-map-v2`, `cartoon-scene`, `archival-scene`, and `graphics-scene`).

## Typography & Layout (`src/graphics/textLayout.ts`, `src/components/graphics/TypographyPresets.tsx`)
- **Deterministic Text Fitting**: `fitTextToBox()` wraps and scales headlines to prevent overflow while checking mobile-preview readability (`>= 18px` at 1080p).
- **6 Theme-Aware Presets**:
  1. `MaskedTitle` — Clipped vertical editorial reveal.
  2. `WordReveal` — Deterministic staggered word entrance (2–3 frame stagger, no bounce/typewriter).
  3. `KeywordEmphasis` — Animated gold highlight underline sweep on target words.
  4. `ThemeChapterTitle` — Theme-token chapter card.
  5. `ThemeLowerThird` — Theme-token speaker/entity lower third.
  6. `ClosingTitle` — Centered credits/sources slate.

## Captions (`src/graphics/captions.ts`, `CaptionTrackOverlay`)
- Shared SRT and WebVTT parsing (`parseSubtitles`) and serialization (`serializeSrt`, `serializeVtt`).
- Distinguishes `timingSource: 'supplied'` from `timingSource: 'estimated'` (`estimateWordCues()`).
- Renders sentence captions or active word-cue highlighting with mobile-safe typography.

## Data Graphics (`src/components/graphics/DataGraphics.tsx`)
- `ThemedStatCard`, `ThemedBarChart` (zero-baseline enforced), `AreaScaleComparison` (mathematically area-proportional circles where radius $\propto \sqrt{\text{value}}$), and `ThemedTimeline`.
- `formatDocumentaryNumber()` provides consistent tabular formatting and explicit units.
- Every data component displays a source footer and an explicit `DEMONSTRATION DATA` badge whenever `isDemoData: true`.

## Unified Transitions (`src/components/transitions/DocumentaryTransitions.tsx`, `src/schemas/episode.ts`)
- Supported transitions: `'cut'` (0-frame overlap), `'fade'`, `'slideRight'`, `'wipeLeft'`, `'slateWipe'`, `'matchZoom'`, and `'paperReveal'`.
- `getTransitionOverlapFrames()` guarantees `'cut'` never subtracts frames from `computeEpisodeDurationFrames()` or `computeSceneStartFrames()`, keeping preview, captions, audio, and export aligned.

## Rendering Commands
```bash
npm run render:graphics-preview
npm run render:graphics
npm run render:mixed
npm run probe -- out/phase4e-graphics-engine-1080p.mp4
```

