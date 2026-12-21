# Session handoff · 2026-12-21

Main after e009f66 · Seven guides add shot continuity checks. Documentation only. Guide headers unchanged. Full suite and renders pending. Next, preview a map insert and verify the return landmark.

On main after a7ea9b2, the [cinematic 2D guide](.agents/skills/edit-terminal-2d-storytelling/SKILL.md) adds five source studies. Scope is skill documentation and routing. Check discovery and links. Full renders remain untested. Next, preview the original lighthouse rehearsal. YouTube playback was incomplete, so the four linked studies distinguish caption evidence from timeline previews.

## Earlier checkpoints

Resume new production work on `main`. Verified preceding checkpoint: `515ee31` (map reference boards). All eight custom project skills now use the [cross-skill video reference routing matrix](docs/references/reference-routing.md). It reuses existing archived references and original boards without duplicating assets; exact screenshots of the four latest Shorts remain pending because playback was unavailable. Next: add a permissioned, timecoded frame study once accessible and test a short original production. No engine or upstream framework changes. Latest verified preceding checkpoint: `9c937dd` (character-map skill). Both map skills now route to the [shared map-animation reference library](docs/references/map-animation/README.md). It contains three original schematic boards (nine frames), three new unique Short links and existing style-board references. The three players stalled; the actual frames remain pending. Next: when a permissioned clip is available, sample and annotate its visual beats; then test an original hybrid scene. This is a documentation update; earlier local tests have not been rerun. The Studio Director branch was fully merged at `701ca52`. For hybrid map/character animation use [the character maps guide](.agents/skills/edit-terminal-character-maps/SKILL.md), which adds original anchor and choreography recipes without changing engine code. Next: build a short original combined scene using the guide, verify at maximum zoom and render a phone-size preview. The reference Short playback stalled; it is not a completed reference study. Historical tests below predate this documentation-only update.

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
