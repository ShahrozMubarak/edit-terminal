# GeoStudio — Project Status

**Last Updated**: 2026-12-16
**Target Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM) & Windows Laptops (Offline-First Rendering)

## Milestone Summary

| Stage | Status | Notes |
| --- | --- | --- |
| Environment & Tooling Audit | Complete | Node v20.19.6, npm 10.8.2, Git 2.52.0, gh 2.103.3, Chrome present; static FFmpeg/FFprobe added for macOS <15 |
| Core Dependencies (`package.json` + lockfile) | Complete | `remotion@4.0.550`, React `19.3.1`, TypeScript `5.9.3`, `d3-geo@3.1.2`, `topojson-client@3.1.0`, `world-atlas@2.0.2`, `zod@4.6.7`, `vitest@3.2.7` |
| Priority 1 Skills (10 skills) | Complete & Validated | 3 official + 7 custom `geostudio-*` skills |
| Priority 2 Skills (4 skills) | Complete & Validated | Advanced maps, data charts, selective 3D, TypeScript architecture |
| Priority 3 Skills (3 skills) | Complete & Validated | Batch pipeline, QA/visual testing, agent collaboration |
| Persistent Docs & Asset Registry | Complete | `AGENTS.md`, `CONTEXT.md`, `docs/*`, `assets/registry.json` |
| 15s 1080p 30 FPS Validation Demo | Complete & Verified | `GeoStudioDemo` rendered to 1080p (`7.05 MB`) & 720p preview (`794 KB`), verified via `ffprobe` |
| Final Setup Report (`docs/SETUP_REPORT.md`) | Complete | All 10 required sections documented |

## Next Milestones

1. Add episode storyboard schema (`src/schemas/`) and Vox-style chart components (`src/components/charts/`).
2. Extend `scripts/render-video.mjs` audio muxing for macOS `<15` when compositions include `<Audio>` narration/music tracks.
