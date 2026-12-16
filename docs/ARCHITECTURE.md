# GeoStudio Architecture

## System Overview

GeoStudio is a deterministic, code-first video production engine designed to run reliably offline on 16 GB RAM Intel Macs and Windows laptops without paid map APIs or commercial video-generation services.

```text
begining/
├── .agents/skills/                 # Cross-agent skills (17 bundles)
├── assets/
│   └── registry.json               # Verified asset metadata, license & attribution
├── docs/                           # Architecture, style, workflow, skills & setup docs
├── public/
│   ├── maps/                       # Natural Earth 50m shaded relief rasters (world + Hormuz)
│   └── audio/hormuz/               # Normalized -14 LUFS VO clips, ambient music, SFX
├── scripts/
│   ├── prepare-hormuz-assets.mjs   # Relief cropper, offline TTS, music/SFX synth & master mix
│   ├── probe-video.mjs             # ffprobe-static stream auditor
│   ├── render-video.mjs            # Cross-platform renderer (sequence+ffmpeg+audio on macOS <15)
│   └── validate-skills.mjs         # Skill structure, link & security validator
├── src/
│   ├── index.ts                    # Remotion registerRoot entry
│   ├── Root.tsx                    # Studio registry (11 compositions in Folder groups)
│   ├── schemas/episode.ts          # Zod EpisodeManifest & Scene schemas
│   ├── episodes/straitOfHormuz.ts  # 60-second Strait of Hormuz pilot manifest
│   ├── theme/brand.ts              # Centralized GeoStudio palette & typography tokens
│   ├── geo/
│   │   ├── worldData.ts            # Cached Natural Earth 110m/50m TopoJSON + D3-Geo
│   │   ├── regionalAtlas.ts        # 1:10m Persian Gulf equirectangular atlas aligned to relief
│   │   ├── camera.ts               # Multi-keyframe pan/zoom/tilt + trig shake solver
│   │   └── labels.ts               # Deterministic 8-way collision-avoidance label solver
│   ├── components/
│   │   ├── map/                    # Terrain, Camera, Highlights, Routes, MaritimeAssets, RegionalTerrainMap
│   │   ├── characters/             # AnalystCharacter + DocumentaryCharacter (roles, expressions, walk)
│   │   ├── symbols/                # AnimatedFlag (11 flags) + CountrySymbol badges
│   │   ├── ui/                     # DocumentaryChrome + DocumentaryTitles + SubtitleCaption
│   │   ├── charts/                 # StatCounter, BarChart, LineChart, HistoricalTimeline
│   │   ├── transitions/            # @remotion/transitions presets + documentarySlateWipe
│   │   └── camera/                 # ParallaxStage + CINEMATIC_EASINGS
│   └── compositions/
│       ├── GeoStudioDemo.tsx       # 15s Phase 1 validation composition
│       ├── MapShowcase.tsx         # 30s Indo-European maritime chokepoints map showcase
│       ├── DocumentaryEpisode.tsx  # Reusable data-driven documentary composition engine
│       └── showcases/              # 8 individual component Studio showcases
├── tests/                          # Vitest suites (GIS, map solvers, component library)
├── remotion.config.ts              # 16 GB RAM tuned render defaults (H.264, yuv420p, c=2)
├── tsconfig.json                   # Strict TypeScript config
└── AGENTS.md                       # Authoritative multi-agent operating guide
```

## Core Architectural Principles

1. **Deterministic Frame Execution**: Every visual transformation is a pure function of `(frame, fps)` via Remotion's `useCurrentFrame()` and `interpolate()` / `spring()`.
2. **Hybrid 110m/50m Offline GIS Pipeline**: `world-atlas` 110m supplies fast continental land/bathymetry and base borders while 50m supplies crisp high-detail borders for focal highlighted countries using matched `Sphere` `geoNaturalEarth1` projection.
3. **16 GB RAM Budget**:
   - `Config.setConcurrency(2)` limits parallel Chromium tabs during rendering.
   - `MapTerrainBackdrop` avoids offscreen SVG `<clipPath>` and full-screen blur filters so 900-frame 1080p renders complete in ~3 minutes on Intel Macs.
4. **Cross-Platform Media Tooling**: `scripts/render-video.mjs` and `scripts/probe-video.mjs` support Windows, Linux, macOS 15+ (`remotion render`) and macOS `<15` (`--sequence` + `ffmpeg-static` / `ffprobe-static`).
