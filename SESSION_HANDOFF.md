# Session handoff · 2026-12-22

Main after 94796cd · Reverse-engineered 15 user-supplied map storytelling frames (`docs/references/map-study-storytelling-15/`), archived 4 approved original `1080×1920` plates (`docs/references/map-overlays-standard/`, MIT), codified 3-tier text hierarchy, narrative overlay mechanics, and Shorts (`9:16`) vs. Long-Form (`16:9`) directing rules into `edit-terminal-maps`, validated `12/12` skills, and pushed docs/skills/references to `origin/main`. Local app/source prototypes (`KronosM01Reel20s`, `EditTerminal3DShowcase`, `NorthAtlanticMap10s`, `MapOverlaysShowcase`, `LivingMapProof`) remain uncommitted in the working tree. Next, apply the new map storytelling grammar to the next original Short or long-form documentary beat.

On main after a7ea9b2, the [cinematic 2D guide](.agents/skills/edit-terminal-2d-storytelling/SKILL.md) adds five source studies. Scope is skill documentation and routing. Check discovery and links. Full renders remain untested. Next, preview the original lighthouse rehearsal. YouTube playback was incomplete, so the four linked studies distinguish caption evidence from timeline previews.

## Earlier checkpoints

Resume new production work on `main`. On `2026-12-21`, obsolete map references (`docs/references/map-animation/`, `map-studies.md`, `ref-01..03`, `ref-07..11`), stalled Short links, old rendered map test videos, and temporary Suez/Panama experiment compositions were removed so [edit-terminal-maps](.agents/skills/edit-terminal-maps/SKILL.md) serves as the single authoritative map-animation guide (one continuous living map world, thick tactile SVGs, `BRAND.fonts.displaySans`). The Studio Director branch was fully merged at `701ca52`.

Historical checkpoint: the cleanup and deliveries on `feature/studio-director` in `ShahrozMubarak/edit-terminal` are complete. The B-roll update builds on `fa86c35`. See [long-form selection](.agents/skills/edit-terminal-broll-and-clips/references/long-form.md). Run `node --test scripts/clip-select.test.mjs` with FFmpeg and FFprobe available. For a new recording, begin with a timed narration cue and confirm the candidate against the full exchange. Source acquisition and editorial review remain separate from the local helper.

## Map direction update · 2026-12-20

Start an animated map with [the map guide](.agents/skills/edit-terminal-maps/SKILL.md). Mark the spoken cues, choose verified assets and test the closest zoom. The new recipes are guidance and sample code. V2 still needs scene-specific integration for PNG overlays.

## Checkpoints

| Commit | What to find |
| --- | --- |
| `3c3e57a` | Editor with Studio Director and Flow preview |
| `1ac9643` | Motion ad workflow, 13 reference studies and frame recipes |
| `1ded5d3` | Consolidated task guides and routing validation |
| `5fd8062` | Long-form B-roll search and trimming |

Read [context](CONTEXT.md) and [current status](PROJECT_STATUS.md) before historical phase reports. Use the [migration table](docs/SKILLS_REGISTRY.md) for old prompts. The separate motion ads skill now lives under motion graphics.

At cleanup, typecheck and all 88 tests passed. The two clip-based projects validated with all 19 required videos present. No pending source edits were identified in the verified branch snapshot. The [ad archive](docs/MOTION_AD_PRODUCTION.md) stays separate. Flow cursors simulate activity and its look adjustments affect preview only.

## Next action if continuing editor development

Run `git status --short --branch`, then `git grep -nE 'CanvasEditorOverlay|CanvasLayersOverlay|canvasLayers|canvasMath' -- app src tests`. Trace app/components/CanvasStage.tsx through CanvasEditorOverlay.tsx and compare saved layers with src/compositions/DocumentaryEpisode.tsx in an exported frame. Compare the existing wiring with the last section of [Phase 9](PHASE9_PROGRESS.md). Check selection, drag, resize, rotation, coordinate conversion and persistence through save/reload. Record the first missing behavior and a reproduction before implementing it. The older report calls 9E the next step, but canvas code already exists. Full coverage remains unverified.

For a new creative brief, skip that audit and route directly through [AGENTS.md](AGENTS.md). No new production was requested at that historical checkpoint.
