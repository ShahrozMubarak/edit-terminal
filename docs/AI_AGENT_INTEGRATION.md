# GeoStudio — AI Agent Integration (Phase 6B)

GeoStudio uses a **file- and data-first copy/export/import handoff** so any agent (Antigravity, OpenAI Codex, ChatGPT, Claude) can collaborate on scripts, storyboards, and themes without requiring paid API keys or executing untrusted code.

## Export Handoff (`POST /api/projects/:id/handoff` or `npm run geostudio -- handoff <id>`)
Produces `projects/<id>/handoff-storyboard.json` containing only:
- Project metadata (`projectId`, `title`, `themeId`, `defaultRegion`)
- Preserved `script.md` and `sources.json`
- Current scene summaries (`id`, `label`, `sceneType`, `durationSeconds`, `locked`)
- Implemented `availableSceneTypes` and `registeredAssetIds` from `assets/registry.json`

## Validate & Apply Proposals (`POST /api/projects/:id/proposals/validate` & `/apply`)
1. Proposals must be plain JSON (`{ "themeId"?: ..., "scenes"?: [...] }`). No code is ever executed.
2. Validation rejects unsupported `themeId` or `sceneType` values, non-positive durations, or missing `overlays.title`.
3. Diff preview lists `added`, `updated`, `lockedSkipped`, and `themeChange`.
4. Applying a proposal snapshots the current project into `.revisions/rev-<N>.json`, preserves every `locked: true` scene untouched, saves atomically, and recompiles `compiled-episode.json`.
5. If an external agent edits project files directly on disk while the browser is open, optimistic revision checking (`expectedRevision`) returns HTTP `409 Conflict` so the browser never silently overwrites the agent's work.

