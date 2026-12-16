# GeoStudio — Project Status

**Last Updated**: 2026-12-16
**Target Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM) & Windows Laptops (Offline-First Rendering)

## Milestone Summary

| Stage | Status | Notes |
| --- | --- | --- |
| Phase 1: Skills, Config & 15s Validation Demo | Complete | 17 audited skills (`.agents/skills/` + `~/.agents/skills/`), `GeoStudioDemo` 1080p & 720p verified |
| Phase 2: Professional Component Library & Showcases | Complete | 10 compositions in `src/Root.tsx`, 30s `MapShowcase` (`26.8 MB`), 8 Studio showcases |
| Phase 3: Documentary Pipeline & 60s Hormuz Pilot | Complete & Verified | Zod `EpisodeManifestSchema`, `DocumentaryEpisode`, 1:10m Gulf atlas, Natural Earth 50m shaded relief, vessels/oil icons, `-14 LUFS` VO + music/SFX |
| 60s Pilot Render (`StraitOfHormuzPilot`) | Complete & Verified | 720p (`4.6 MB`) + 1080p (`31.3 MB`, `238s` render), H.264 + AAC 48 kHz stereo verified via `ffprobe` |
| Automated Tests & Visual QA | Complete | 15/15 Vitest tests (`4` files), `tsc --noEmit` clean, `validate:skills` clean, 6 scene stills inspected |

## Next Milestones

1. Author a CLI script (`scripts/new-episode.mjs`) to scaffold a new `EpisodeManifest` + `prepare` audio pipeline from a user script & voiceover folder.
2. Add optional SRT/VTT caption export from `EpisodeManifest` narration timings for YouTube upload.
