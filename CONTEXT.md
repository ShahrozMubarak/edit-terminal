# GeoStudio Project Context

- **Purpose**: Code-based geopolitical & historical documentary engine (Remotion + React + TypeScript + D3-Geo + SVG characters).
- **Root Docs**: `AGENTS.md`, `PROJECT_STATUS.md`, `docs/SETUP_REPORT.md`, `docs/ARCHITECTURE.md`, `docs/HORMUZ_STORYBOARD.md`, `docs/MAP_ENGINE_V2.md`.
- **Skills**: 17 verified skills in `.agents/skills/` and `~/.agents/skills/`.
- **Commands**: `npm run typecheck`, `npm test`, `npm run validate:skills`, `npm run studio`, `npm run prepare:hormuz`, `npm run render:hormuz-preview`, `npm run render:hormuz`, `npm run prepare:map-v2`, `npm run render:map-v2-preview`, `npm run render:map-v2`, `npm run render:regions-preview`, `npm run render:regions`, `npm run probe -- <mp4>`.
- **FFmpeg Compatibility**: On macOS <15 (`Darwin 22.6.0`), `scripts/render-video.mjs` passes `--muted --sequence` and muxes external WAV via `ffmpeg-static`.

## Recent Entries
- **Phase 1 & 2 (2026-12-16)**: Setup 17 skills, `GeoStudioDemo` (15s), `MapShowcase` (30s), and 8 Studio showcases (`b16e0cb`, `2aee20a`).
- **Phase 3 Pilot (2026-12-16)**: Built `EpisodeManifestSchema`, `DocumentaryEpisode`, `1:10m` Hormuz atlas + Natural Earth relief (`public/maps/`), vessels/infrastructure (`MaritimeAssets`), synced English VO + music/SFX (`prepare-hormuz-assets.mjs`), and rendered 60s `StraitOfHormuzPilot` (`1080p` `31.3 MB` + `720p` `4.6 MB`, 15/15 tests, `c9bbb94`).
- **Phase 4A Map V2 (2026-12-17)**: Added `CinematicMapV2` + `MapV2Showcase` (`535f3ea`) with 3 offline styles, NASA/Natural Earth tiles (`public/maps/v2/`), floating stroke-halo labels, grain/vignette post layer.
- **Phase 4A.1 Generalization (2026-12-17)**: Generalized `regions.ts` + `regionalAtlas.ts` + `prepare-map-v2-assets.mjs` (`.cache/map-sources/`), integrated `CinematicMapV2` into `EpisodeManifestSchema` + `DocumentaryEpisode`, fixed `21 nmi (39 km)` & `coastline-only` historical borders, rendered `WorldRegionsMapShowcase` (Taiwan Strait, Eastern Europe, Mediterranean: `720p` `1.3M`, `1080p` `29M`).
