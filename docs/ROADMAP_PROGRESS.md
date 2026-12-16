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
- Implementation commit: Recorded in next ledger update after Phase 4D commit.
- Next action: Begin Stage 4E — Typography, graphics and unified themes.

---

## Stage 4E — Typography, graphics and unified themes
- Status: `in_progress`
- Required deliverables completed: None yet (builds on existing `src/theme/brand.ts`, `src/components/charts/`, `src/components/ui/`, `src/components/transitions/`).
- Remaining required work: Theme token system, local font loading/wrapping, text presets, SRT/VTT captions, chart upgrades, transition set, 30–45s graphics showcase, short mixed-engine composition, `docs/MOTION_GRAPHICS_ENGINE.md`, `docs/THEME_SYSTEM.md`.
- Validation commands and results: Pending.
- Rendered evidence: Pending.
- Visual/audio review: Pending.
- Known limitations: None recorded yet.
- External dependency, if any: None.
- Implementation commit: Pending.
- Next action: Begin immediately after Stage 4D checkpoint.

---

## Stage 5 — Reusable production pipeline
- Status: `pending`
- Required deliverables completed: None yet.
- Remaining required work: Versioned `projects/<project-id>/` format, script/timing/storyboard compiler, CLI operations, audio mix plan, two pipeline projects, tests, `docs/CLI_REFERENCE.md`.
- Validation commands and results: Pending.
- Rendered evidence: Pending.
- Visual/audio review: Pending.
- Known limitations: None recorded yet.
- External dependency, if any: None.
- Implementation commit: Pending.
- Next action: Begin immediately after Stage 4E checkpoint.

---

## Stage 6A — Local application foundation
- Status: `pending`
- Next action: Begin after Stage 5 checkpoint.

## Stage 6B — Script, voiceover, storyboard and agent workspace
- Status: `pending`
- Next action: Begin after Stage 6A checkpoint.

## Stage 6C — Visual editors, asset manager and themes
- Status: `pending`
- Next action: Begin after Stage 6B checkpoint.

## Stage 6D — Timeline, audio, render queue and export
- Status: `pending`
- Next action: Begin after Stage 6C checkpoint.

## Stage 6E — Integration, reliability and production validation
- Status: `pending`
- Next action: Begin after Stage 6D checkpoint.

## Stage 7A — Visual identity and asset production specification
- Status: `pending`
- Next action: Begin after Stage 6E checkpoint.

## Stage 7B — Hand-drawn characters, vehicles, buildings and props
- Status: `pending`
- Next action: Begin after Stage 7A checkpoint.

## Stage 7C — Map styling, environments and textures
- Status: `pending`
- Next action: Begin after Stage 7B checkpoint.

## Stage 7D — Premium integration and visual comparison
- Status: `pending`
- Next action: Begin after Stage 7C checkpoint.

## Stage 8A — First full-length documentary
- Status: `pending`
- Next action: Begin after Stage 7D checkpoint.

## Stage 8B — Small batch and repeatable production
- Status: `pending`
- Next action: Begin after Stage 8A checkpoint.

