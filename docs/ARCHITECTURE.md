# GeoStudio Architecture

## System Overview

GeoStudio is a deterministic, code-first video production engine designed to run reliably offline on 16 GB RAM Intel Macs and Windows laptops without paid map APIs or commercial video-generation services.

```text
begining/
├── .agents/skills/                 # Shared task guides and framework references (see AGENTS.md)
├── assets/
│   └── registry.json               # Verified asset metadata, license & attribution
├── docs/                           # Architecture, style, workflow, skills & setup docs
├── public/
│   ├── maps/                       # Natural Earth 50m shaded relief + V2 regional style rasters (`public/maps/v2/`)
│   ├── earth/                      # 2K & 1K (`low/`) night lights, bump, water specular & cloud textures
│   ├── cartoon/                    # External PNG/SVG replaceable character & prop demo assets (`prepare:cartoon`)
│   └── audio/hormuz/               # Normalized -14 LUFS VO clips, ambient music, SFX
├── scripts/
│   ├── prepare-cartoon-assets.mjs  # Generates external RGBA PNG + SVG cutout demo assets for Phase 4C
│   ├── prepare-earth-assets.mjs    # 2K/1K Earth night, cloud, bump & water specular cache builder
│   ├── prepare-hormuz-assets.mjs   # Relief cropper, offline TTS, music/SFX synth & master mix
│   ├── prepare-map-v2-assets.mjs   # Multi-region 16:9 equirectangular satellite/dark/parchment generator
│   ├── probe-video.mjs             # ffprobe-static stream auditor
│   ├── render-video.mjs            # Cross-platform renderer (--gl passthrough, sequence+ffmpeg+audio on macOS <15)
│   └── validate-skills.mjs         # Skill structure, link & security validator
├── src/
│   ├── index.ts                    # Remotion registerRoot entry
│   ├── Root.tsx                    # Studio registry (Documentaries, Maps-V2, Earth-3D, Cartoon-V2, Maps, Showcases)
│   ├── schemas/episode.ts          # Zod EpisodeManifest, CinematicMapV2, 3D Earth & Cartoon Scene schemas
│   ├── cartoon/                    # FK rig schema, 6 character manifests, 20 animations, 10 expressions, 3-mode lip-sync, camera
│   ├── episodes/                   # StraitOfHormuzPilot & WorldRegionsMapShowcase manifests
│   ├── theme/brand.ts              # Centralized GeoStudio palette & typography tokens
│   ├── geo/
│   │   ├── worldData.ts            # Cached Natural Earth 110m/50m TopoJSON + D3-Geo
│   │   ├── regions.ts              # Universal 16:9 region bounds, crop & camera framing helpers
│   │   ├── regionalAtlas.ts        # Universal 1:10m equirectangular regional & world atlases
│   │   ├── spherical.ts            # lat/lon <-> XYZ conversions, great-circle vs sea-lane sampling, border buffers
│   │   ├── earthCamera.ts          # Deterministic 3D orbital camera keyframes & screen label projection
│   │   ├── camera.ts               # Multi-keyframe pan/zoom/tilt + trig shake solver
│   │   └── labels.ts               # Deterministic 8-way collision-avoidance label solver
│   ├── components/
│   │   ├── earth/                  # EarthGlobe, EarthShaders, EarthCountryOverlay, EarthRoutesAndMarkers, EarthToMapTransition, EarthFallback2D
│   │   ├── cartoon/                # RiggedCharacter, CartoonEnvironment, CartoonProp, CartoonEffects, CartoonScene
│   │   ├── map/                    # V1 & V2 (`map/v2/`) maps, routes, markers, chrome & post layer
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
│       ├── v2/MapV2Showcase.tsx    # 15s 3-style CinematicMapV2 showcase
│       ├── earth/                  # 30s EarthEngineShowcase + 7 individual Earth Studio showcases
│       ├── cartoon/                # 30s CartoonEngineShowcase + 8 individual Cartoon Studio showcases
│       └── showcases/              # Individual component Studio showcases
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
