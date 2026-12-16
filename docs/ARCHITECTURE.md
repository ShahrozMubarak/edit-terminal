# GeoStudio Architecture

## System Overview

GeoStudio is a deterministic, code-first video production engine designed to run reliably offline on 16 GB RAM Intel Macs and Windows laptops without paid map APIs or commercial video-generation services.

```text
begining/
├── .agents/skills/          # Cross-agent skills (17 bundles)
├── assets/
│   └── registry.json        # Verified asset metadata, license & attribution
├── docs/                    # Architecture, style, workflow, skills & setup docs
├── scripts/
│   └── validate-skills.mjs  # Skill structure, link & security validator
├── src/
│   ├── index.ts             # Remotion registerRoot entry
│   ├── Root.tsx             # Composition registry (1920x1080 @ 30 FPS)
│   ├── theme/brand.ts       # Centralized GeoStudio palette & typography tokens
│   ├── geo/worldData.ts     # Offline Natural Earth TopoJSON + D3-Geo utilities
│   ├── components/
│   │   ├── map/             # StrategicMap (country highlights, routes, labels)
│   │   ├── characters/      # AnalystCharacter (parametric 2D SVG cutout rig)
│   │   └── ui/              # DocumentaryChrome (title, lower-third, citations)
│   └── compositions/        # GeoStudioDemo (<TransitionSeries> timeline)
├── tests/                   # Vitest unit tests (GIS integrity, brand, timings)
├── remotion.config.ts       # 16 GB RAM tuned render defaults (H.264, yuv420p, c=2)
├── tsconfig.json            # Strict TypeScript config
└── AGENTS.md                # Authoritative multi-agent operating guide
```

## Core Architectural Principles

1. **Deterministic Frame Execution**: Every visual transformation is a pure function of `(frame, fps)` via Remotion's `useCurrentFrame()` and `interpolate()` / `spring()`.
2. **Offline GIS Pipeline**: `world-atlas/countries-110m.json` is decoded once via `topojson-client` and projected with `d3-geo` (`geoNaturalEarth1`). Route polylines are sampled using `geoInterpolate` and measured with `geoLength`.
3. **16 GB RAM Budget**:
   - `Config.setConcurrency(2)` limits parallel Chromium tabs during rendering.
   - `Config.setVideoImageFormat('jpeg')` reduces intermediate frame disk/memory overhead.
   - Heavy 3D (`three`, `@remotion/three`) is strictly opt-in per scene rather than bundled globally.
4. **Cross-Platform Media Tooling**: Uses Remotion's bundled FFmpeg/FFprobe (`npx remotion ffmpeg` / `npx remotion ffprobe`) so macOS and Windows contributors do not require separate global FFmpeg binaries.
