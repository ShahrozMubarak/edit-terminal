# GeoStudio Project Context

- **Purpose**: Code-based geopolitical & historical documentary engine (Remotion + React + TypeScript + D3-Geo + SVG characters).
- **Root Docs**: `AGENTS.md`, `PROJECT_STATUS.md`, `docs/SETUP_REPORT.md`, `docs/ARCHITECTURE.md`, `docs/SKILLS_REGISTRY.md`.
- **Skills**: 17 verified skills in `.agents/skills/` and `~/.agents/skills/`.
- **Commands**: `npm run typecheck`, `npm test`, `npm run validate:skills`, `npm run studio`, `npm run render:demo`, `npm run render:map-showcase`, `npm run probe -- <mp4>`.
- **FFmpeg Compatibility**: On macOS <15 (`Darwin 22.6.0`), `scripts/render-video.mjs` uses `remotion --sequence` + `ffmpeg-static`, and `scripts/probe-video.mjs` uses `ffprobe-static`.

## Recent Entries
- **Phase 1 Setup (2026-12-16)**: Initialized Git (`main`), core deps (`remotion@4.0.550`, `d3-geo`, `topojson-client`, `world-atlas`, `vitest`), 17 audited skills, `GeoStudioDemo` (15s 1080p), and `docs/SETUP_REPORT.md`.
- **Phase 2A Maps (2026-12-16)**: Built hybrid `110m`/`50m` Natural Earth atlas (`worldData.ts`), keyframe/shake solver (`camera.ts`), 8-way label solver (`labels.ts`), 6 map components, and rendered 30s 1080p `MapShowcase` (`26.8 MB`, verified via `ffprobe`).
- **Phase 2B Component Library (2026-12-16)**: Built `DocumentaryCharacter`, `AnimatedFlag`, `CountrySymbol`, `DocumentaryTitles`, `AnimatedStatCounter/BarChart/LineChart`, `HistoricalTimeline`, `DocumentaryTransitions`, `ParallaxStage`, and 8 individual Studio showcases (`12/12` Vitest tests, stills visually verified).
