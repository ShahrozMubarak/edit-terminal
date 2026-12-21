# Edit Terminal in brief

Edit Terminal is a local documentary and motion graphics editor for Intel Mac and Windows laptops with 16 GB RAM. GeoStudio remains the engine and CLI name. Use [AGENTS.md](AGENTS.md) to choose a guide and [SESSION_HANDOFF.md](SESSION_HANDOFF.md) to resume.

## Working model

- Node 22.12+ and npm. Run `npm ci` once, then `npm run app`. See [Studio Director](docs/STUDIO_DIRECTOR.md) for review controls and [CLI commands](docs/CLI_REFERENCE.md) for renders.
- Project inputs live under `projects/<id>/`. Follow `src/pipeline/projectSchema.ts` → `src/pipeline/compiler.ts` → `app/lib/liveCompiler.ts` and the Remotion composition in `src/Root.tsx`. Edit inputs and regenerate derived manifests.
- `server/geostudio-server.mjs` handles local saves and revisions. Browser review notes use absolute frames. Recheck them after ripple edits.
- Scene families include maps, Earth, rigged cartoons, archival footage, charts and cinematic sequences. See [architecture](docs/ARCHITECTURE.md) and [implementation history](docs/IMPLEMENTATION_HISTORY.md).
- On older Intel macOS, check the FFmpeg fallback in `scripts/render-video.mjs` before changing dependencies.

## Current decisions · 2026-12-20

- [Map direction](.agents/skills/edit-terminal-maps/references/map-direction.md) now covers voice cues, measured camera moves, image overlays and original reference studies. Match real imagery or PNGs to the prompt.

- [Long-form clip selection](.agents/skills/edit-terminal-broll-and-clips/references/long-form.md) covers primary sources, transcript search and narration timing. Use `scripts/clip-select.mjs` with local files.

- Seven custom guides and three framework guides share one [registry](docs/SKILLS_REGISTRY.md). Open only the relevant references.
- Keep the editor minimal. Flow is an optional preview with simulated cursors and temporary look controls.
- [First Click](docs/MOTION_AD_PRODUCTION.md) is the approved ad quality reference. Its editable project is private.
- Preserve the 17 source clips in `public/return/` and two in `public/niovi/`. Both example projects require them.
