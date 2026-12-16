# Stage 4D Evidence — Archival and Mixed-Media Engine

- **Date**: 2026-12-17
- **Status**: `verified`
- **Hardware / Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM), `--concurrency=2`

## Deliverables Implemented
1. `src/archival/archivalSchema.ts` — Zod schemas for PNG/JPEG/WebP/SVG assets, provenance & authenticity tags (`authentic-archival`, `demonstration-layout`, `generated-illustration`, `reconstructed-example`), crop/anchor/transform/mask/grade/Ken Burns specs, `validateParallaxCoverage()`, `clampSafePan()`, `replaceArchivalAsset()`, and `resolveArchivalAssetOverrides()`.
2. `src/archival/sampleAssets.ts` & `scripts/prepare-archival-assets.mjs` — Offline generator for original sample RGBA PNG cutouts, 1600x1000 JPEG & WebP plates, SVG emblem, thumbnails, and reusable `--import`/`--max-width`/`--thumb` CLI utility.
3. `src/components/archival/` — `ArchivalImage.tsx` (with missing-asset fallback), `KenBurnsPhoto.tsx`, `CutoutLayerStack.tsx`, `DocumentReveal.tsx`, `SplitComparison.tsx`, `MapPhotoCollage.tsx`, `ArchivalScene.tsx`.
4. `src/schemas/episode.ts` & `src/compositions/DocumentaryEpisode.tsx` — Added `'archival-scene'` and `archival` spec while preserving all Phase 1–4C episodes.
5. `src/episodes/archivalShowcase.ts` & `src/Root.tsx` — 25s (750-frame) manifest-driven `ArchivalEngineShowcase` under `<Folder name="Archival-V1">` covering all 5 modes + data-only asset override (`archival-demo-vessel-png` -> `demo-beacon-cutout.png`).
6. `assets/registry.json` & `docs/ARCHIVAL_ENGINE.md` — Provenance entries and architecture/CLI reference.

## Verification Results
- `npm run typecheck`: Passed (0 errors).
- `npm test`: **44 / 44 passed** across 9 test files (including 5 new tests in `tests/archival-engine.test.ts`).
- **Visual QA Stills**:
  - `out/phase4d-01-cutout-parallax.png` (frame 75) — fixed header/badge `zIndex` over parallax layers, re-rendered and verified.
  - `out/phase4d-02-ken-burns.png` (frame 225) — verified safe-clamped pan/zoom, radial mask, optional sepia/grain/vignette.
  - `out/phase4d-03-document-reveal.png` (frame 380) — fixed `KEY PASSAGE` callout spacing below subheadline, re-rendered and verified.
  - `out/phase4d-04-split-compare.png` (frame 500) — verified JPEG vs WebP side-by-side wipe & divider.
  - `out/phase4d-05-map-collage.png` (frame 660) — verified `CinematicMapV2` historical-paper base, data-swapped lighthouse PNG cutout, and editable text block.
- **1080p Render & `ffprobe`**:
  - `out/phase4d-archival-engine-1080p.mp4`: `1920x1080`, `h264`, `yuv420p`, `30/1 fps`, `25.000000s`, `25,635,762 B` (~24.4 MB), render time `2m08s`.

## Known Limitations
- Sample imagery uses original locally synthesized demonstration plates/cutouts clearly tagged `DEMONSTRATION LAYOUT` rather than third-party copyrighted archival photography.
- Interactive motion playback was verified via multi-scene keyframe stills and full MP4 encoding/probe; audio track is omitted in this visual showcase.

