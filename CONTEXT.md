# GeoStudio Project Context

- **Purpose**: Code-based geopolitical & historical documentary engine (Remotion + React + TypeScript + D3-Geo + Three.js + FK SVG/PNG Cartoon Rig).
- **Root Docs**: `AGENTS.md`, `PROJECT_STATUS.md`, `docs/ROADMAP_PROGRESS.md`, `docs/ARCHITECTURE.md`, `docs/MAP_ENGINE_V2.md`, `docs/EARTH_ENGINE.md`, `docs/CARTOON_ENGINE.md`, `docs/ARCHIVAL_ENGINE.md`.
- **Skills**: 17 verified skills in `.agents/skills/` and `~/.agents/skills/`.
- **Commands**: `npm run typecheck`, `npm test`, `npm run validate:skills`, `npm run studio`, `npm run prepare:archival`, `npm run render:archival`, `npm run render:cartoon`, `npm run render:earth`, `npm run probe -- <mp4>`.
- **FFmpeg Compatibility**: On macOS <15 (`Darwin 22.6.0`), `scripts/render-video.mjs` passes `--muted --sequence` and muxes external WAV via `ffmpeg-static`.

## Recent Entries
- **Phase 1–3 (`b16e0cb`, `2aee20a`, `c9bbb94`)**: Configured 17 skills, `GeoStudioDemo` (15s), `MapShowcase` (30s), `EpisodeManifestSchema` + `StraitOfHormuzPilot` (60s VO/SFX, 1080p `31.3 MB`).
- **Phase 4A & 4A.1 (`535f3ea`, `96789c5`)**: Built `CinematicMapV2`, generalized `regions.ts`/`regionalAtlas.ts`, rendered `WorldRegionsMapShowcase`.
- **Phase 4B & 4C (`7000bb5`, `c3ed474`)**: Built 3D Earth (`EarthGlobe`, `EarthToMapTransition`) and 21-slot FK Cartoon Engine (`RiggedCharacter`, `CartoonScene`, 30s showcase).
- **Phase 4D Archival Engine (`f47210a`)**: Built `src/archival/` & `src/components/archival/` (cutouts, parallax coverage validator, Ken Burns, document highlight, split compare, `MapPhotoCollage`, `assetOverrides`), 25s `ArchivalEngineShowcase` (`1080p` `25.6 MB`/`2m08s`).
- **Phase 4E Typography, Graphics & Unified Themes (2026-12-17)**: Built `src/theme/themes.ts` (`dark-documentary`, `historical-paper`, `cartoon-editorial`), `ThemeProvider`, `src/graphics/` (text fit, SRT/VTT captions, 6 presets, zero-baseline bars, area-accurate circles, timeline), `cut`/`matchZoom`/`paperReveal` transitions, 35s `GraphicsEngineShowcase` (`1080p` `2.3 MB`/`1m14s`) + 20s `MixedEngineShowcase`, 48/48 tests; advancing to Phase 5.
