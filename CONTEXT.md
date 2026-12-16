# GeoStudio Project Context

- **Purpose**: Code-based geopolitical & historical documentary engine (Remotion + React + TypeScript + D3-Geo + Three.js + FK SVG/PNG Cartoon Rig).
- **Root Docs**: `AGENTS.md`, `PROJECT_STATUS.md`, `docs/SETUP_REPORT.md`, `docs/ARCHITECTURE.md`, `docs/HORMUZ_STORYBOARD.md`, `docs/MAP_ENGINE_V2.md`, `docs/EARTH_ENGINE.md`, `docs/CARTOON_ENGINE.md`.
- **Skills**: 17 verified skills in `.agents/skills/` and `~/.agents/skills/`.
- **Commands**: `npm run typecheck`, `npm test`, `npm run validate:skills`, `npm run studio`, `npm run prepare:map-v2`, `npm run render:map-v2`, `npm run prepare:earth`, `npm run render:earth`, `npm run prepare:cartoon`, `npm run render:cartoon-preview`, `npm run render:cartoon`, `npm run probe -- <mp4>`.
- **FFmpeg Compatibility**: On macOS <15 (`Darwin 22.6.0`), `scripts/render-video.mjs` passes `--muted --sequence` and muxes external WAV via `ffmpeg-static`.

## Recent Entries
- **Phase 1–3 (`b16e0cb`, `2aee20a`, `c9bbb94`)**: Configured 17 skills, `GeoStudioDemo` (15s), `MapShowcase` (30s), `EpisodeManifestSchema` + `StraitOfHormuzPilot` (60s VO/SFX, 1080p `31.3 MB`).
- **Phase 4A & 4A.1 (`535f3ea`, `96789c5`)**: Built `CinematicMapV2` (`satellite`, `strategic-dark`, `historical-paper`), generalized `regions.ts`/`regionalAtlas.ts`, fixed `21 nmi (39 km)` & `coastline-only` historical borders, rendered `WorldRegionsMapShowcase`.
- **Phase 4B 3D Earth (`7000bb5`)**: Added `@remotion/three`, `spherical.ts`, `earthCamera.ts`, `EarthGlobe` (3 themes + 2D fallback), `EarthToMapTransition`, 8 showcases + 30s `EarthEngineShowcase` (1080p `42M`/`7m04s`), 30/30 tests.
- **Phase 4C Cartoon Engine V2 (2026-12-17)**: Built 21-slot FK rig (`characterSchema.ts`), 6 manifests (`custom-png-demo` PNG/SVG swap), 20 animations, 10 expressions, 3-mode offline lip-sync, 6 environments, 12 props, `'cartoon-scene'` schema, 9 `Cartoon-V2` showcases + `CartoonEngineShowcase` (`720p` `1.5 MB`/`54s`, `1080p` `9.3 MB`/`1m19s`), 39/39 tests; stopped before Phase 4D.
