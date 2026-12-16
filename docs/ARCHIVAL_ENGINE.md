# GeoStudio — Archival & Mixed-Media Engine (Phase 4D)

The Phase 4D archival engine adds reusable photographs, RGBA PNG cutouts, document/headline reveals, split comparisons, and mixed-media map collages to `DocumentaryEpisode` via `EpisodeManifestSchema`.

## Architecture

- **Schema & Validation**: [`src/archival/archivalSchema.ts`](../src/archival/archivalSchema.ts)
  - `ArchivalAssetSchema` — Supports `png`, `jpeg`, `webp`, and `svg` with explicit `width`, `height`, `hasAlpha`, and `provenance` (`source`, `license`, `attribution`, `authenticity`: `'authentic-archival' | 'demonstration-layout' | 'generated-illustration' | 'reconstructed-example'`).
  - `ArchivalSceneSpecSchema` — Supports 5 modes: `'ken-burns'`, `'cutout-layers'`, `'document-reveal'`, `'split-compare'`, and `'map-collage'`.
  - `validateParallaxCoverage()` & `clampSafePan()` — Prevents Ken Burns / parallax motion from exposing blank canvas edges.
  - `replaceArchivalAsset()` & `resolveArchivalAssetOverrides()` — Allows swapping any asset via scene data (`archival.assetOverrides`) with zero React code edits.
- **Components** (`src/components/archival/`):
  - `ArchivalImage.tsx` — Safe `<Img>` wrapper with explicit missing-asset fallback UI, crop/anchor positioning, linear/radial/inset masks, paper cutout outlines/shadows, and optional sepia/grain/vignette/paper grading.
  - `KenBurnsPhoto.tsx` — Deterministic pan/zoom clamped to safe edge coverage.
  - `CutoutLayerStack.tsx` — Depth-sorted parallax stack with deterministic entrances (`fade`, `slide-up`, `slide-left`, `slide-right`, `scale-pop`, `paper-drop`).
  - `DocumentReveal.tsx` — Editorial document/headline card with animated highlight sweeps, authenticity badge, SVG stamp support, and source attribution.
  - `SplitComparison.tsx` — Animated vertical/horizontal comparison wipe with synced divider handle and labels.
  - `MapPhotoCollage.tsx` — Mixed-media scene combining live `CinematicMapV2` geography, cutout layers, and editable editorial text blocks.
  - `ArchivalScene.tsx` — Unified dispatcher integrated into `DocumentaryEpisode` for `sceneType: 'archival-scene'`.

## Asset Preparation & Import Utility

```bash
# Regenerate Phase 4D sample assets (PNG, JPEG, WebP, SVG + thumbnails)
npm run prepare:archival

# Import, resize (<=2048px), convert, and generate a thumbnail for any local image
node scripts/prepare-archival-assets.mjs \
  --import=/path/to/photo.png \
  --out=public/archival/custom-photo.webp \
  --max-width=2048 \
  --thumb=public/archival/thumbs/custom-photo-thumb.webp
```

## Rendering Commands

```bash
# 720p preview render
npm run render:archival-preview

# 1080p final render (25s / 750 frames)
npm run render:archival

# Probe stream compliance
npm run probe -- out/phase4d-archival-engine-1080p.mp4
```

## Provenance & Editorial Integrity

- Authentic archival evidence and illustrative demonstration layouts are distinguished explicitly via `provenance.authenticity` and rendered badges (`ARCHIVAL SOURCE` vs `DEMONSTRATION LAYOUT`).
- Sepia, film grain, vignette, and paper overlays default to `0` (disabled) unless explicitly enabled in scene configuration.

