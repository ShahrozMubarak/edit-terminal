# Stage 6A Evidence — Local Application Foundation

- **Date**: 2026-12-17
- **Status**: `verified` (with live Chrome interactive screenshot recorded as unperformed due to Chrome remote debugging not enabled)
- **Hardware / Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM)

## Deliverables Implemented
1. Added `@remotion/player@4.0.550` (matching pinned Remotion `4.0.550`) and Vite 7-compatible `@vitejs/plugin-react@^5.0.0`.
2. `server/geostudio-server.mjs` & `server/geostudio-server.d.mts` — Localhost-only (`127.0.0.1`) API server with path-traversal protection, atomic writes, recoverable `.revisions/rev-<N>.json` snapshots, HTTP `409 Conflict` optimistic revision checks, and project create/open/rename/duplicate/archive/restore endpoints backed by `scripts/geostudio-cli.mjs`.
3. `vite.config.ts`, `app/index.html`, `app/main.tsx`, `app/styles.css`, `app/App.tsx`, `scripts/start-app.mjs` — Compact dark navy UI (`#081423` / `#101F33` / `#E5B75B`) with live Remotion `<Player>` rendering `DocumentaryEpisode`, scene jump strip, revision recovery dropdown, and live inspector.
4. `tests/local-app-server.test.ts` & `docs/GEOSTUDIO_APP.md`.

## Verification Results
- `npm run typecheck`: Passed (0 errors).
- `npm run app:build`: Built `dist-app/` cleanly in `6.30s` with zero Node-in-browser errors.
- `npm test`: **53 / 53 passed** across 12 test files (including `tests/local-app-server.test.ts` covering path traversal rejection, two-project creation, edits, `409 Conflict` detection, revision restore, duplicate, archive, and byte-exact compiled manifest parity with CLI).
- Local server startup verified on `http://127.0.0.1:4174`.

## Visual / Browser Review Limitation
- Automated Chrome DevTools browser screenshot could not connect because Chrome remote debugging (`DevToolsActivePort`) is not enabled on this machine. Enable `chrome://inspect/#remote-debugging` in Chrome to run interactive visual checks later.

