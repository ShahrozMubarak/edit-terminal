# GeoStudio — Local Production Application (Phase 6A)

The GeoStudio Local App provides a browser-based workspace backed by a localhost-only Node server (`127.0.0.1`) that opens real `projects/<project-id>/` folders and previews them with **Remotion `<Player>`** using the exact same `DocumentaryEpisode` composition and `compiled-episode.json` manifest used by CLI renders.

## Quick Start

```bash
# Development mode (API on http://127.0.0.1:4174 + Vite UI on http://127.0.0.1:4173)
npm run app

# Production single-server mode (builds dist-app/ and serves UI + API on http://127.0.0.1:4174)
npm run app:build
npm run app:server
```

- **Local UI URL (dev)**: `http://127.0.0.1:4173`
- **Local API / built UI URL**: `http://127.0.0.1:4174`
- **Remotion Studio** remains preserved unchanged via `npm run studio`.

## Architecture & Safety Guarantees
- **Localhost-only binding**: `server/geostudio-server.mjs` binds explicitly to `127.0.0.1`.
- **Path containment**: `resolveSafeSubpath()` rejects any path traversal outside `projects/`, `public/`, or `assets/`.
- **Atomic saves & recoverable revisions**: Every `PUT /api/projects/:id` writes a temporary file and atomically renames it, snapshots the previous revision into `projects/<id>/.revisions/rev-<N>.json`, increments `revision`, and recompiles via `scripts/geostudio-cli.mjs compile`.
- **Optimistic concurrency (agent-edit safe)**: Passing `expectedRevision` returns HTTP `409 Conflict` if an external agent or CLI command modified the project on disk, allowing a one-click reload without overwriting external work.
- **No Node APIs in browser bundle**: `npm run app:build` compiles `app/` cleanly into `dist-app/` with `@remotion/player@4.0.550` and `DocumentaryEpisode`.

## Implemented Operations (Phase 6A)
- Project sidebar: list recent projects, create new project, open, duplicate, archive/unarchive, and reload from disk.
- Center stage: live Remotion `<Player>` with Play/Pause/Seek, scene card strip synced to `sceneStarts`, and real manifest diagnostics badge.
- Right inspector: edit episode title, switch unified theme (`dark-documentary`, `historical-paper`, `cartoon-editorial`), restore recoverable revisions, and edit selected scene label, headline, duration, narration excerpt, and visual instructions.

