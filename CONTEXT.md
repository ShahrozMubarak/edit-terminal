# Edit Terminal Project Context (formerly GeoStudio)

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
- **Phase 4E Typography, Graphics & Unified Themes (`5b1c342`)**: Built `src/theme/themes.ts`, `ThemeProvider`, `src/graphics/`, 6 text presets, area-accurate charts, `cut`/`matchZoom`/`paperReveal`, 35s `GraphicsEngineShowcase` + 20s `MixedEngineShowcase`.
- **Phase 5 Reusable Production Pipeline (`12820f1`)**: Built `src/pipeline/`, dynamic `DocumentaryEpisode` metadata, `scripts/geostudio-cli.mjs` (11 commands), `maritime-chokepoints-demo` (96s) & `mediterranean-brief-demo` (25s, 720p H.264+AAC).
- **Phase 6A Local App Foundation (`bd71402`)**: Built localhost server (`server/geostudio-server.mjs`) + Vite React UI (`app/`) with Remotion `<Player>`, `npm run app`.
- **Phase 6B Workspace & Agent Handoff (`fe24464`)**: Added Storyboard CRUD/Lock/Split/Merge/Undo/Redo, Script/Sources, FFmpeg 96-bin waveforms + SRT/VTT import, Agent Handoff & Proposal diff/apply.
- **Phase 6C Visual Editors & Asset Packs (`6ce2498`)**: Added contextual editors, Safe-Margin overlay, Asset Registry, validated Pack Import, Replace/Rollback, reusable templates.
- **Phase 6D Timeline & Render Queue (`6e96f3c`)**: Built multi-track Timeline + persistent sequential Render Queue (`server/render-queue.mjs`, immutable snapshots, `interrupted` recovery, cancel/retry).
- **Phase 6E Production Validation (`2f77b53`, `v0.6.0-beta.1`)**: Delivered `PRODUCTION_READINESS_AUDIT.md`, `GPT_ASSET_GENERATION_BRIEF.md`, 720p+1080p H.264+AAC renders (`29.3 MB`).
- **Phases 7A–8B Visual Identity, Editorial Packs & Documentary Batch (2026-12-17)**: Built `VISUAL_IDENTITY.md`, `handoffs/phase7/`, 8 genuine editorial vector SVGs (`public/packs/`), 5m53s `strait-of-hormuz-documentary` + `delivery/`, 4 batch projects across 4 regions & 3 themes, `PRODUCTION_PLAYBOOK.md`, `40dfcbf`.
- **Overall Polish (`f93f0fa`)**: Fixed FK `pivot` scaling + Phase 7B/7C Hormuz narrator/backdrop/tanker alignment, `GraphicsScene` caption clearance & boilerplate removal, split `vite.config.ts` chunks, 61/61 tests.
- **CapCut Pure-White App UI (`01e0236`)**: Installed `@fontsource-variable/inter`, built `app/components/Icons.tsx`, restyled `app/` into CapCut 4-zone workspace on `#FFFFFF`/`#F7F8FA`/`#111318`/`#2563EB` (Project Switcher, collapsible tool rail/drawer, `Scene|Project` inspector, persistent `V1`/`A1`/`T1` timeline, Export modal), browser-verified desktop (`1440×900`) & mobile (`390×844`, `0` overflow).
- **30s 5-Day Fast Explainer (2026-12-17)**: Built & exported `projects/five-day-fast-explainer/` (`5` scenes, `900` frames / `30s`, `public/packs/fasting-physiology-v1/bg-metabolic-lab.svg`, Cahill 2006 & de Cabo/Mattson NEJM 2019 sources, VO+captions, `1080p` `3.0 MB` H.264+AAC verified via `geostudio qa`).
- **Phase 9 Cinematic Scene Engine (2026-12-17)**: Added `cinematic-scene` (`src/cinematic/`, `src/components/cinematic/` with 5 templates, 3-layer parallax, clip-path masks, SVG & Three.js `KetoneBrain3D` illustrations, `heroAssetPath` override for ChatGPT Work art). Recreated `projects/five-day-fast-explainer/` (`1080p` `15.1 MB` `29.99s` H.264+AAC) with clinical risk framing; original preserved in `out/original-v1/`. `78/78` tests, `typecheck` & `qa` clean.
