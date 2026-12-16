# GeoStudio Project Context

- **Purpose**: Code-based geopolitical & historical documentary engine (Remotion + React + TypeScript + D3-Geo + SVG characters).
- **Root Docs**: `AGENTS.md`, `PROJECT_STATUS.md`, `docs/SETUP_REPORT.md`, `docs/ARCHITECTURE.md`, `docs/SKILLS_REGISTRY.md`.
- **Skills**: 17 verified skills in `.agents/skills/` (3 upstream: `remotion-best-practices`, `react-best-practices`, `web-design-guidelines`; 14 custom `geostudio-*` skills).
- **Commands**: `npm run typecheck`, `npm test`, `npm run validate:skills`, `npm run render:preview`, `npm run render:demo`, `npm run probe -- <mp4>`.
- **FFmpeg Compatibility**: On macOS <15 (`Darwin 22.6.0`), Remotion 4.0.550 compositor hits missing macOS 15 `libavdevice.dylib` symbol; `scripts/render-video.mjs` uses `remotion --sequence` + `ffmpeg-static`, and `scripts/probe-video.mjs` uses `ffprobe-static`.

## Recent Entries
- **Init & Skills (2026-12-16)**: Initialized Git (`main`), `package.json` (`remotion@4.0.550`, `d3-geo`, `topojson-client`, `world-atlas`, `vitest`), 17 audited skills, and `scripts/validate-skills.mjs`.
- **Demo & Setup Report Complete (2026-12-16)**: Built `GeoStudioDemo` (15s @ 1080p 30 FPS), pinned `zod@4.6.7`, added `ffmpeg-static`/`ffprobe-static` fallback scripts, verified 4/4 tests, inspected 3 stills, rendered 1080p & 720p MP4s, and wrote `docs/SETUP_REPORT.md`.
