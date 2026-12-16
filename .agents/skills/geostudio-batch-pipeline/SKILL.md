---
name: geostudio-batch-pipeline
description: >-
  Guides Zod-validated scene manifests, structured JSON-driven episode
  generation, 16 GB RAM concurrency/caching tuning, and batch preview/final
  rendering scripts. Activate when scaling to multi-scene episodes or batch
  video generation.
---

# GeoStudio Batch Production & Structured Scene Pipeline

Use this skill when scaling from single compositions to data-driven multi-scene documentaries and batch renders.

## Structured Scene Generation

1. **Zod Scene Manifests**: Define composition `schema` with `zod` and attach it to `<Composition schema={...} defaultProps={...} />` so Remotion Studio and CLI `--props=episode.json` validate every input before rendering.
2. **Data-Driven Sequences**: Map validated scene arrays into `<TransitionSeries.Sequence>` blocks dynamically, calculating total `durationInFrames` with `calculateMetadata` (`sum(scenes) - sum(transitions)`).

## 16 GB RAM Performance & Batch Tuning

- **Concurrency**: Default to `--concurrency=2` on 16 GB Intel Mac / Windows laptops (`--concurrency=1` for WebGL/3D-heavy scenes).
- **Preview vs Final**:
  - Fast review pass: `--scale=0.6667 --crf=28` (720p lightweight MP4).
  - Final YouTube master: `1920x1080`, `--codec=h264 --pixel-format=yuv420p --crf=18`.
- **Precompute Heavy Geometry**: Convert TopoJSON and resample dense GeoJSON paths once at module load or build step—never per frame.

## Validation

- Test CLI prop injection with `npx remotion render <Comp> out/test.mp4 --props=./path/to/manifest.json --frames=0-30`.
