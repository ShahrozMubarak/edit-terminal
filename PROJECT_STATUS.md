# Edit Terminal — Project status

**Last Updated**: 2026-12-19
**Target Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM) & Windows Laptops (Offline-First Rendering)

The current [task router](AGENTS.md) covers seven production and engineering guides plus three framework guides. Earlier counts below describe past milestones.

## Current branch · feature/studio-director

- Completed Studio Director review and Flow preview, plus the Hormuz, Niovi and lunar return examples.
- Consolidated 17 custom skills into seven. Kept the three framework packages, repaired React discovery links and added routing checks.
- Verified at `1ded5d3` — TypeScript, 88 tests across 25 files, 10 skill checks and project validation for `return-90` and `niovi-30`.
- Delivered both [First Click cuts](docs/MOTION_AD_PRODUCTION.md) separately. No publication of client assets is pending.

## Open items

- Reconcile the Phase 9E canvas checklist with existing code before planning further implementation. See [handoff](SESSION_HANDOFF.md).
- Earlier optional owner items remain separate from the ad work. They include documentary voice replacement and leader artwork in `handoffs/phase7/`.

## Historical milestones

| Stage | Status | Notes |
| --- | --- | --- |
| Phase 1: Skills, Config & 15s Validation Demo | Complete | 17 audited skills (`.agents/skills/` + `~/.agents/skills/`), `GeoStudioDemo` 1080p & 720p verified |
| Phase 2: Professional Component Library & Showcases | Complete | 10 compositions in `src/Root.tsx`, 30s `MapShowcase` (`26.8 MB`), 8 Studio showcases |
| Phase 3: Documentary Pipeline & 60s Hormuz Pilot | Complete & Verified | Zod `EpisodeManifestSchema`, `DocumentaryEpisode`, 1:10m Gulf atlas, Natural Earth 50m shaded relief, vessels/oil icons, `-14 LUFS` VO + music/SFX |
| 60s Pilot Render (`StraitOfHormuzPilot`) | Complete & Verified | 720p (`4.6 MB`) + 1080p (`31.3 MB`, `238s` render), H.264 + AAC 48 kHz stereo verified via `ffprobe` |
| Phase 4A: Cinematic Map Engine V2 | Complete & Verified | Three offline map styles (`satellite`, `strategic-dark`, `historical-paper`), NASA Blue Marble + Natural Earth 50m terrain rasters (`public/maps/v2/`), floating stroke-halo labels, film grain/vignette, historical neatline/Compass Rose, `MapV2Showcase` 720p (`1.6M`) + 1080p (`33M`) |
| Phase 4A.1: Universal Map Engine & Manifest Integration | Complete & Verified | Universal region presets + `.cache/map-sources/` crop pipeline (`regionPresets.json`, `regions.ts`, `regionalAtlas.ts`), integrated `CinematicMapV2` into `EpisodeManifestSchema` + `DocumentaryEpisode`, fixed verified `21 nmi (39 km)` labels + `coastline-only` historical mode, `WorldRegionsMapShowcase` (Taiwan Strait, Eastern Europe, Mediterranean) 720p (`1.3M`) + 1080p (`29M`) |
| Phase 4B: Advanced 3D Earth Engine | Complete & Verified | Three.js `0.187.0` + R3F `9.8.2` + `@remotion/three` `4.0.550`; spherical GIS (`spherical.ts`, `earthCamera.ts`), GLSL day/night terminator/bump/specular/atmosphere shaders, 3 themes (`satellite`, `strategic-dark`, `historical-paper`), maritime vs. antimeridian arcs, `EarthToMapTransition` + `EarthFallback2D`, 8 `Earth-3D` Studio compositions, 30s `EarthEngineShowcase` 720p (`3.3M`, `6m12s`) + 1080p (`42M`, `7m04s`) |
| Phase 4C: Asset-Independent Cartoon Engine V2 | Complete & Verified | Hierarchical 21-slot FK rig (`characterSchema.ts`), 6 Zod manifests (`characters.ts`) + external PNG/SVG asset swaps (`prepare:cartoon`, `custom-png-demo`), 20 presets + pose blending/freeze/squash (`animations.ts`), 10 expressions, 3-mode offline lip-sync (`amplitudeSamples`, `cues`, `visemes`/heuristic), 6 parallax environments, 12 articulated props, stage camera, `'cartoon-scene'` in `EpisodeManifestSchema`, 9 `Cartoon-V2` Studio compositions, 30s `CartoonEngineShowcase` 720p (`1.5 MB`, `54s`) + 1080p (`9.3 MB`, `1m19s`) |
| Phase 4D: Archival & Mixed-Media Engine | Complete & Verified | PNG/JPEG/WebP/SVG archival loader + fallback (`src/archival/`, `src/components/archival/`), provenance/authenticity badges, parallax coverage clamping, Ken Burns, cutout stack, document highlight reveal, split comparison, `MapPhotoCollage`, data-only `assetOverrides`, `'archival-scene'` in `EpisodeManifestSchema`, 25s `ArchivalEngineShowcase` 1080p (`25.6 MB`, `2m08s`). Commit `f47210a`. |
| Phase 4E: Typography, Graphics & Unified Themes | Complete & Verified | Zod theme tokens (`dark-documentary`, `historical-paper`, `cartoon-editorial`), `ThemeProvider`, deterministic text fitting, SRT/VTT captions, 6 typography presets, area-accurate & zero-baseline charts, `cut`/`matchZoom`/`paperReveal` transitions, 35s `GraphicsEngineShowcase` (1080p `2.3 MB`, `1m14s`) + 20s `MixedEngineShowcase`. Commit `5b1c342`. |
| Phase 5: Reusable Production Pipeline | Complete & Verified | Versioned `projects/<id>/` schemas + shared compiler (`src/pipeline/`), dynamic `DocumentaryEpisode` metadata, `scripts/geostudio-cli.mjs` (11 commands), 96s `maritime-chokepoints-demo` + 25s `mediterranean-brief-demo` (720p H.264+AAC `1.47 MB`, zero clipping). Commit `12820f1`. |
| Phase 6A: Local Application Foundation | Complete & Verified | `@remotion/player@4.0.550` + Vite React UI (`app/`), localhost Node API (`server/geostudio-server.mjs`) with atomic saves, recoverable revisions, `409` optimistic conflict detection, `npm run app`. Commit `bd71402`. |
| Phase 6B: Script, Audio, Storyboard & Agent Workspace | Complete & Verified | Storyboard CRUD + Lock/Split/Merge/Undo/Redo, Script & Sources Ledger (`script.original.md` preserved), real FFmpeg 96-bin waveform cache + SRT/VTT import, Agent Handoff export + validated Proposal diff/apply. Commit `fe24464`. |
| Phase 6C: Visual Editors, Asset Manager & Themes | Complete & Verified | Contextual Map/Earth/Cartoon/Archival/Graphics & Transition editors, Safe-Margin overlay, searchable Asset Registry, validated Pack Import (SVG sanitization, font license check), Asset Replace/Rollback, reusable data-only scene templates. Commit `6ce2498`. |
| Phase 6D: Timeline, Audio, Render Queue & Export | Complete & Verified | Multi-track Timeline (Video/Audio/Captions with overlap warnings & zoom), persistent sequential Render Queue (`server/render-queue.mjs`) with immutable snapshots, crash-restart `interrupted` recovery, safe `SIGTERM` cancel (`.incomplete`), snapshot retry, and `ffprobe` verification. Commit `6e96f3c`. |
| Phase 6E: Integration, Reliability & Production Validation | Complete & Verified | `docs/PRODUCTION_READINESS_AUDIT.md`, `docs/GPT_ASSET_GENERATION_BRIEF.md`, verified 720p (`1.47 MB`) + 1080p (`29.3 MB`, `3m13s`) H.264+AAC renders, local tag `v0.6.0-beta.1`. Commit `2f77b53`. |
| Phase 7A–7D: Visual Identity, Editorial Vector Packs & Comparison | Complete & Verified | `docs/VISUAL_IDENTITY.md`, `handoffs/phase7/`, 8 genuine editorial vector SVGs (`public/packs/`), reversible swap/rollback verified, Before/After stills inspected. Commits `999cd97`, `6ca1cad`. |
| Phase 8A–8B: Full Documentary Draft, Repeatable Batch & Playbook | Complete & Verified | 5m53s `strait-of-hormuz-documentary` + `delivery/`, 4 distinct regional/themed projects (`mediterranean-brief-demo` 720p+1080p, `eastern-europe-corridors-draft` 720p, `maritime-chokepoints-demo`), `docs/PRODUCTION_PLAYBOOK.md`. |
| Quality Polish & Browser UI Verification | Complete & Verified | Proportional FK `pivot` scaling, aligned Phase 7B/7C narrator/`fullBackdrop`/tanker, `GraphicsScene` caption clearance (`184px`) & boilerplate removal, split `vite.config.ts` chunks |
| CapCut-Structured Pure-White App UI | Complete & Verified | Bundled `@fontsource-variable/inter`; pure `#FFFFFF`/`#F7F8FA` palette with cobalt `#2563EB` accent; 4-zone CapCut desktop layout (`52px` topbar + Project Switcher + Export modal, `58px` rail + collapsible drawer, 16:9 cinema preview, `Scene \| Project` inspector, persistent bottom `V1`/`A1`/`T1` timeline); browser-verified `1440×900` & `390×844` (`0` console errors, `0` overflow) |
| Automated Tests & Visual QA | Complete | 61/61 Vitest tests (`16` files), `tsc --noEmit` clean, `app:build` clean, `validate:skills` clean |
