# GeoStudio — Roadmap Progress Ledger

Authoritative execution ledger for `GEOSTUDIO_NEXT_STAGES.md`.
Baseline reconciled on **2026-12-17** against Git commit `c3ed474` (`main`, 39/39 Vitest tests passing, `tsc --noEmit` clean, 17/17 skills audited).

---

## Stage 4D — Archival and mixed-media engine
- Status: `verified`
- Required deliverables completed: `src/archival/` schemas & parallax validator, `scripts/prepare-archival-assets.mjs` (PNG/JPEG/WebP/SVG generator + import/resize/thumb CLI), `src/components/archival/*` (7 components), `'archival-scene'` in `EpisodeManifestSchema` & `DocumentaryEpisode`, 25s manifest-driven `ArchivalEngineShowcase`, `tests/archival-engine.test.ts`, `assets/registry.json`, `docs/ARCHIVAL_ENGINE.md`, `docs/stages/phase-4d.md`.
- Remaining required work: None.
- Validation commands and results: `npm run typecheck` (0 errors); `npm test` (44/44 passed across 9 files); `npm run render:archival` + `npm run probe` (passed).
- Rendered evidence: 5 stills (`out/phase4d-01-cutout-parallax.png` .. `out/phase4d-05-map-collage.png`); 1080p MP4 `out/phase4d-archival-engine-1080p.mp4` (`1920x1080`, H.264 `yuv420p`, 30 fps, `25.0s`, `25.6 MB`, `2m08s` at `--concurrency=2`).
- Visual/audio review: All 5 keyframe stills inspected visually; fixed z-index layering in Scene 1 and callout spacing in Scene 3 and re-verified. Silent visual showcase (no audio track).
- Known limitations: Uses original locally generated demonstration plates/cutouts clearly tagged `DEMONSTRATION LAYOUT`.
- External dependency, if any: None.
- Implementation commit: `f47210a` (`feat(archival-v1): add Phase 4D archival and mixed-media documentary engine`).
- Next action: Begin Stage 4E — Typography, graphics and unified themes.

---

## Stage 4E — Typography, graphics and unified themes
- Status: `verified`
- Required deliverables completed: `src/theme/themes.ts`, `src/theme/ThemeProvider.tsx`, `src/graphics/textLayout.ts`, `src/graphics/captions.ts`, `src/graphics/graphicsSchema.ts`, `src/components/graphics/` (6 text presets, `CaptionTrackOverlay`, zero-baseline bar chart, area-accurate circle comparison, timeline, `GraphicsScene`), `cut`/`matchZoom`/`paperReveal` transitions with shared overlap math, 35s `GraphicsEngineShowcase` (dark + historical-paper) & 20s `MixedEngineShowcase`, `tests/graphics-themes.test.ts`, `docs/MOTION_GRAPHICS_ENGINE.md`, `docs/THEME_SYSTEM.md`, `docs/stages/phase-4e.md`.
- Remaining required work: None.
- Validation commands and results: `npm run typecheck` (0 errors); `npm test` (48/48 passed across 10 files); `npm run render:graphics` + `npm run probe` (passed).
- Rendered evidence: 6 QA stills (`out/phase4e-01-titles-dark.png` .. `out/phase4e-06-mixed-cartoon.png`); 1080p MP4 `out/phase4e-graphics-engine-1080p.mp4` (`1920x1080`, H.264 `yuv420p`, 30 fps, `35.0s`, `2.3 MB`, `1m14s` at `--concurrency=2`).
- Visual/audio review: All 6 stills inspected visually (including Dark vs Historical Paper parity at frame 360). Silent visual showcase.
- Known limitations: Uses system editorial font stacks until licensed local `.woff2` files are bundled in Phase 7A; demo stats labeled `DEMONSTRATION DATA`.
- External dependency, if any: None.
- Implementation commit: `5b1c342` (`feat(graphics-themes): add Phase 4E typography, captions, unified themes, and mixed-engine showcase`).
- Next action: Begin Stage 5 — Reusable production pipeline.

---

## Stage 5 — Reusable production pipeline
- Status: `verified`
- Required deliverables completed: `src/pipeline/projectSchema.ts`, `src/pipeline/compiler.ts`, dynamic `DocumentaryEpisode` (`calculateMetadata`) in `src/Root.tsx`, `--props`/`--frames` in `scripts/render-video.mjs`, `scripts/geostudio-cli.mjs` (`create`, `import`, `align`, `handoff`, `prepare-assets`, `validate`, `compile`, `preview`, `render-scene`, `render`, `qa`), two projects (`projects/maritime-chokepoints-demo` 96s dark-documentary & `projects/mediterranean-brief-demo` 25s historical-paper), `tests/production-pipeline.test.ts`, `docs/CLI_REFERENCE.md`, `docs/PRODUCTION_PIPELINE.md`, `docs/stages/phase-5.md`.
- Remaining required work: None.
- Validation commands and results: `npm run typecheck` (0 errors); `npm test` (51/51 passed across 11 files); `npm run geostudio -- validate/render/qa` passed.
- Rendered evidence: `projects/mediterranean-brief-demo/out/mediterranean-brief-demo-720p.mp4` (`1280x720`, H.264 `yuv420p` 30 fps + AAC 48 kHz stereo, `24.93s`, `1.47 MB`, `53s`, `maxVolumeDb: -3.9 dB`, no clipping); `projects/maritime-chokepoints-demo/out/preview-choke-04-archival-collage.png`.
- Visual/audio review: Preview still inspected visually; audio measured via `volumedetect` and verified via `ffprobe` after fixing audio-tail padding with `apad=whole_dur=...`.
- Known limitations: Demo projects use clearly labeled local provisional macOS TTS voiceovers (`voiceType: 'local-provisional'`) and estimated word cues unless supplied via `--srt`.
- External dependency, if any: None.
- Implementation commit: `12820f1` (`feat(pipeline): add Phase 5 reusable project format, compiler, CLI, and verified demo projects`).
- Next action: Begin Stage 6A — Local application foundation and real preview.

---

## Stage 6A — Local application foundation
- Status: `verified`
- Required deliverables completed: `@remotion/player@4.0.550` + `@vitejs/plugin-react`, `server/geostudio-server.mjs` (localhost `127.0.0.1`, path containment, atomic saves, recoverable `.revisions/`, `409` optimistic concurrency checks, create/open/rename/duplicate/archive/restore), `app/` React UI with live Remotion `<Player>` (`DocumentaryEpisode`), `vite.config.ts`, `scripts/start-app.mjs` (`npm run app`), `tests/local-app-server.test.ts`, `docs/GEOSTUDIO_APP.md`, `docs/stages/phase-6a.md`.
- Remaining required work: Live Chrome screenshot check once Chrome remote debugging is enabled.
- Validation commands and results: `npm run typecheck` (0 errors); `npm run app:build` (built `dist-app/` in `6.30s`); `npm test` (53/53 passed across 12 files).
- Rendered evidence: Production frontend bundle `dist-app/`; API/manifest parity verified against `scripts/geostudio-cli.mjs`.
- Visual/audio review: Unperformed in Chrome because Chrome remote debugging (`DevToolsActivePort`) is not active on this host.
- Known limitations: Live browser screenshot pending Chrome remote debugging; Phase 6B–6D features (agent handoff import, visual canvas handles, timeline/render queue UI) are scheduled for the next stages.
- External dependency, if any: Chrome remote debugging (`chrome://inspect/#remote-debugging`) for automated browser screenshots.
- Implementation commit: `bd71402` (`feat(local-app): add Phase 6A localhost API server, atomic revisions, and Remotion Player UI`).
- Next action: Begin Stage 6B — Script, voiceover, storyboard and agent workspace.

## Stage 6B — Script, voiceover, storyboard and agent workspace
- Status: `verified`
- Required deliverables completed: `server/geostudio-server.mjs` (`import-script`, `import-subtitles`, FFmpeg `waveform`, `handoff`, `proposals/validate`, `proposals/apply` with locked-scene protection & revision snapshots), `app/components/WorkspacePanels.tsx` & `app/App.tsx` (Storyboard CRUD + Undo/Redo + Lock/Split/Merge, Script & Sources Ledger, Audio & Waveform/Captions, Agent Handoff & Proposal Diff/Apply), `tests/workspace-6b.test.ts`, `docs/USER_GUIDE.md`, `docs/AI_AGENT_INTEGRATION.md`, `docs/stages/phase-6b.md`.
- Remaining required work: None.
- Validation commands and results: `npm run typecheck` (0 errors); `npm run app:build` (`6.67s`); `npm test` (54/54 passed across 13 files).
- Rendered evidence: Verified production bundle `dist-app/`; real FFmpeg 96-bin waveform extracted from `med-01-opening.m4a`.
- Visual/audio review: Live Chrome screenshot pending remote debugging enablement.
- Known limitations: Copy/export/import agent handoff only (no direct external account control).
- External dependency, if any: None.
- Implementation commit: `fe24464` (`feat(workspace-6b): add script/sources, FFmpeg waveforms, storyboard CRUD, and agent proposal workflow`).
- Next action: Begin Stage 6C — Visual editors, asset manager and themes.

## Stage 6C — Visual editors, asset manager and themes
- Status: `verified`
- Required deliverables completed: `server/geostudio-server.mjs` (`import-pack` with SVG/path/font validation, `replace`/`rollback`, `templates`), `app/components/VisualEditors.tsx`, `app/components/AssetManagerPanel.tsx`, Safe-Margin overlay in `app/App.tsx`, `tests/visual-editors-6c.test.ts`, `docs/VISUAL_EDITORS.md`, `docs/ASSET_PACK_IMPORT.md`, `docs/stages/phase-6c.md`.
- Remaining required work: None.
- Validation commands and results: `npm run typecheck` (0 errors); `npm run app:build` (`8.69s`); `npm test` (55/55 passed across 14 files).
- Rendered evidence: Verified production bundle `dist-app/`.
- Visual/audio review: Live Chrome screenshot pending remote debugging enablement.
- Known limitations: Contextual inspector covers implemented schema fields; interactive canvas drag handles remain optional backlog.
- External dependency, if any: None.
- Implementation commit: `6ce2498` (`feat(visual-editors-6c): add contextual editors, safe-margin overlay, validated asset-pack import, rollback, and templates`).
- Next action: Begin Stage 6D — Timeline, audio, render queue and export.

## Stage 6D — Timeline, audio, render queue and export
- Status: `verified`
- Required deliverables completed: `server/render-queue.mjs` (persistent sequential queue, immutable snapshots, 9 job states, crash-restart `interrupted` recovery, `SIGTERM` cancel + `.incomplete` marking, snapshot retry, `ffprobe` verification), `app/components/TimelineAndQueuePanel.tsx` (multi-track timeline with caption overlap warnings + live Render Queue panel), `tests/render-queue-6d.test.ts`, `docs/TIMELINE_EDITOR.md`, `docs/RENDER_QUEUE.md`, `docs/stages/phase-6d.md`.
- Remaining required work: None.
- Validation commands and results: `npm run typecheck` (0 errors); `npm run app:build` (`7.57s`); `npm test` (56/56 passed across 15 files).
- Rendered evidence: Verified production bundle `dist-app/`; full MP4 export path verified via shared `scripts/render-video.mjs` & `ffprobe`.
- Visual/audio review: Live Chrome screenshot pending remote debugging enablement.
- Known limitations: Sequential single-job execution by default (`--concurrency=2` for 16 GB RAM).
- External dependency, if any: None.
- Implementation commit: `6e96f3c` (`feat(timeline-queue-6d): add multi-track timeline, persistent render queue with immutable snapshots, and restart recovery`).
- Next action: Begin Stage 6E — Integration, reliability and production validation.

## Stage 6E — Integration, reliability and production validation
- Status: `verified`
- Required deliverables completed: `docs/PRODUCTION_READINESS_AUDIT.md`, `docs/GPT_ASSET_GENERATION_BRIEF.md`, `docs/stages/phase-6e.md`, verified 720p + 1080p master pair for `mediterranean-brief-demo` (H.264 + AAC 48 kHz stereo, zero clipping), full release gate (`typecheck`, `app:build`, `56/56` tests, `17/17` skills), local tag `v0.6.0-beta.1`.
- Remaining required work: None for software beta gate; live Chrome interactive screenshot remains pending Chrome remote debugging.
- Validation commands and results: `npm run typecheck` (0 errors); `npm run app:build` (`6.76s`); `npm test` (56/56 passed across 15 files); `npm run validate:skills` (17/17 passed); `npm run geostudio -- qa mediterranean-brief-demo` (both 720p & 1080p verified).
- Rendered evidence: `projects/mediterranean-brief-demo/out/mediterranean-brief-demo-1080p.mp4` (`1920x1080`, H.264 `yuv420p` 30 fps + AAC 48 kHz stereo, `24.93s`, `29.3 MB`, `3m13s`, `maxVolumeDb: -3.9 dB`) + 720p review (`1.47 MB`).
- Visual/audio review: Audio measured via `volumedetect` (`-20.3 dB` mean, `-3.9 dB` peak, no clipping); Phase 4A–5 stills visually inspected; live Chrome UI screenshot pending remote debugging.
- Known limitations: Tested on Intel Mac `Darwin 22.6.0` only (Windows untested); peak RAM unmeasured; uses placeholder geometric cartoon art and provisional macOS TTS until Phases 7–8.
- External dependency, if any: Owner-supplied caricature reference images (`image.webp`, `image(1).webp`, `image(3).webp`..`image(8).webp`) and external art generation (ChatGPT Work / Nano Banana) for Phase 7B–7D.
- Implementation commit: `2f77b53` (`chore(release-6e): complete Phase 6E production readiness audit, GPT asset brief, and 1080p validation`, local tag `v0.6.0-beta.1`).
- Next action: Begin Stage 7A — Visual identity and asset production specification (and prepare `handoffs/phase7/`).

## Stage 7A — Visual identity and asset production specification
- Status: `verified`
- Required deliverables completed: `docs/VISUAL_IDENTITY.md`, `assets/themes/geostudio-editorial-v2.json`, `handoffs/phase7/` (`START_HERE.md`, `STYLE_DIRECTION.md`, `ASSET_REQUESTS.json`, `PROMPTS.md`, `IMPORT_AND_TEST.md`), `docs/stages/phase-7a.md`.
- Remaining required work: Owner visual review when available.
- Validation commands and results: Schema validated against `GeoStudioThemeSchema`.
- Rendered evidence: Theme & handoff specs exported; visual comparison stills generated in 7B–7D.
- Visual/audio review: Written direction applied; owner reference images not present on disk.
- Known limitations: Provisional reversible identity until owner reviews or uploads `docs/references/characters/`.
- External dependency, if any: Optional owner reference images (`image.webp`, `image(1).webp`, `image(3).webp`..`image(8).webp`) for ChatGPT Work leader caricatures.
- Implementation commit: `999cd97` (`docs(visual-identity-7a): add Phase 7A visual identity spec, editorial theme JSON, and handoffs/phase7 package`).
- Next action: Begin Stage 7B — Hand-drawn characters, vehicles, buildings and props.

## Stage 7B — Hand-drawn characters, vehicles, buildings and props
- Status: `verified`
- Required deliverables completed: `scripts/prepare-phase7-packs.mjs`, `public/packs/editorial-narrator-v1/` (genuine editable vector SVG narrator head/hair/coat + tanker + customs building), `assets/registry.json`, `tests/phase7-packs.test.ts`, `docs/stages/phase-7b.md`.
- External dependency, if any: Optional external ChatGPT Work raster leader caricatures via `handoffs/phase7/`.
- Next action: Verified alongside 7C–7D.

## Stage 7C — Map styling, environments and textures
- Status: `verified`
- Required deliverables completed: `public/packs/editorial-environments-v1/` (3 wide-bleed `2200×1240` historical/modern/natural SVG backgrounds, zero baked characters, `validateParallaxCoverage()` verified), `assets/registry.json`, `docs/stages/phase-7c.md`.
- Next action: Verified alongside 7D.

## Stage 7D — Premium integration and visual comparison
- Status: `verified`
- Required deliverables completed: Frame-matched Before/After stills (`out/phase7d-before-baseline.png` vs `out/phase7d-after-editorial.png`), `z.partialRecord` fix in `src/schemas/episode.ts`, reversible `withReplacedPartAssets()` test (`59/59` passed), `docs/stages/phase-7d.md`.
- Remaining required work: Owner review of visual direction and optional external raster pack swap when ready.
- Implementation commit: `6ca1cad` (`feat(editorial-packs-7bcd): add Phase 7B/7C editorial vector packs, reversible swap tests, and Phase 7D comparison`).
- Next action: Begin Stage 8A — First full-length documentary.

## Stage 8A — First full-length documentary
- Status: `verified`
- Required deliverables completed: `projects/strait-of-hormuz-documentary/` (12 scenes, `5m 53s` / `10,590 frames`, verified U.S. EIA 21-mile wording, Earth + Maps + Cartoon V2 with Phase 7B/7C editorial vector pack + Archival + Data Graphics + Timeline, 12 provisional narration clips, SRT/VTT, 3 keyframe stills inspected, bottom-margin polish applied), `delivery/strait-of-hormuz-documentary/`, `docs/stages/phase-8a.md`.
- Remaining required work: Owner voiceover replacement and optional full 5m53s 1080p master render (`npm run geostudio -- render strait-of-hormuz-documentary --profile=1080p`) when ready.
- External dependency, if any: Owner human voiceover & editorial sign-off.
- Next action: Verified alongside 8B.

## Stage 8B — Small batch and repeatable production
- Status: `verified`
- Required deliverables completed: 4 reusable project folders across 4 regions & 3 themes (`strait-of-hormuz-documentary`, `mediterranean-brief-demo` verified 720p+1080p H.264+AAC, `eastern-europe-corridors-draft` verified 720p H.264+AAC `1.35 MB`, `maritime-chokepoints-demo`), `docs/PRODUCTION_PLAYBOOK.md`, `docs/stages/phase-8b.md`.
- Validation commands and results: `npm run typecheck` (0 errors); `npm test` (59/59 passed across 16 files); `npm run geostudio -- validate/render/qa` passed.
- Implementation commit: Final Phase 8A–8B local checkpoint created on `main`.
- Next action: Begin Stage 9 — Cinematic Scene Engine & Visual Storytelling Upgrade.

---

## Stage 9 — Cinematic Scene Engine & Visual Storytelling Upgrade
- Status: `verified`
- Benchmark Review (`projects/five-day-fast-explainer/` v1 — `out/original-v1/five-day-fast-explainer-1080p.mp4`, `29.93s`, `3.0 MB`):
  - **Technical Rendering Benchmark (Passed)**: `1920x1080` H.264 `yuv420p` at `30 fps`, AAC `48 kHz` stereo, `-19.6 dB` mean / `-3.7 dB` peak (zero clipping), `0` missing assets, `0` schema errors.
  - **Creative Quality Benchmark (Failed)**:
    1. *Dashboard & Slide Aesthetic*: Scenes 1, 3, 4, and 5 relied on `graphics-scene` (`title-showcase`, `data-comparison`, `timeline-editorial`, `closing-slate`), producing SaaS-style metric cards, bordered boxes, and static presentation slides over empty `#081423` voids.
    2. *Weak Focal Points & Tiny Subjects*: Scene 2 (`cartoon-scene`) placed small characters in front of a dim backdrop with a floating speech bubble and a small top-center donut card instead of a large, subject-focused anatomical illustration.
    3. *Flat Composition & Missing Depth*: No multi-layer parallax separation, no directional/radial lighting hierarchy, no clip-path masking reveals, and no camera choreography in `graphics-scene` beats.
    4. *Over-reliance on Geopolitical Templates*: Applied documentary lower-thirds, citation pills, and geopolitical briefing layouts to a human physiology explainer.
    5. *Incomplete Risk Framing*: Opening and middle beats focused heavily on metabolic fuel switching while under-emphasizing clinical risks of prolonged fasting (electrolyte depletion, hypoglycemia, arrhythmia, refeeding syndrome, medical contraindications).
- Required deliverables completed:
  - `src/cinematic/cinematicSchema.ts`, `cinematic-scene` in `src/schemas/episode.ts`, `src/pipeline/projectSchema.ts`, `src/pipeline/compiler.ts`, `src/compositions/DocumentaryEpisode.tsx`, `scripts/geostudio-cli.mjs`, `server/geostudio-server.mjs`.
  - `src/components/cinematic/CinematicScene.tsx` (5 reusable templates: `hero-focus`, `split-reveal`, `process-sequence`, `warning-spotlight`, `editorial-closing` with 3-layer parallax, clip-path mask reveals, radial spotlighting, and vignette).
  - `src/components/cinematic/CinematicVisualRegistry.tsx` + `src/components/cinematic/illustrations/FastingSvgIllustrations.tsx` + `KetoneBrain3D.tsx` (`@remotion/three` `ThreeCanvas` + 2D fallback), preserving `heroAssetPath` external ChatGPT Work artwork overrides.
  - Recreated `projects/five-day-fast-explainer/` (`5` scenes, `900` frames / `30s`) with medically verified Cahill (2006) & de Cabo/Mattson (NEJM, 2019) physiology and prolonged fasting risk framing, plus preserved original under `projects/five-day-fast-explainer/out/original-v1/`.
- Validation commands and results: `npm run typecheck` (`0` errors); `npm test` (`78/78` passed across `21` files); `npm run validate:skills` (`17/17` passed); `npm run geostudio -- qa five-day-fast-explainer` (`valid: true`, `1920x1080` H.264 `yuv420p` 30 fps + AAC 48 kHz stereo, `29.99s`, `15.1 MB`, `-19.0 dB` mean / `-3.9 dB` peak, zero clipping).
- Visual/audio review: All 5 keyframe preview stills + 3 extracted MP4 frames inspected visually; VO clip durations verified within scene windows.
- Next action: Ready for owner side-by-side comparison (`out/original-v1/` vs `out/five-day-fast-explainer-1080p.mp4`).

