# Stage 6D Evidence — Timeline, Audio, Render Queue & Export

- **Date**: 2026-12-17
- **Status**: `verified`
- **Hardware / Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM), `--concurrency=2`

## Deliverables Implemented
1. `server/render-queue.mjs` & `server/geostudio-server.mjs` — Persistent sequential render queue (`projects/.render-queue/jobs.json`), immutable job snapshots (`snapshots/<jobId>.json`), all 9 job states, startup recovery marking in-flight jobs `interrupted`, `SIGTERM` cancellation renaming partial outputs to `*.incomplete`, snapshot-based `retry`, and `ffprobe` output verification.
2. `app/components/TimelineAndQueuePanel.tsx` & `app/App.tsx` — Multi-track Timeline (Video, Audio, Captions with overlap warnings & zoom) synced to `<Player>`, plus Render Queue UI with profile selector (`still`, `scene-720p`, `720p`, `1080p`), Cancel, and Retry.
3. `tests/render-queue-6d.test.ts`, `docs/TIMELINE_EDITOR.md`, `docs/RENDER_QUEUE.md`.

## Verification Results
- `npm run typecheck`: Passed (0 errors).
- `npm run app:build`: Built `dist-app/` cleanly in `7.57s`.
- `npm test`: **56 / 56 passed** across 15 test files (including `tests/render-queue-6d.test.ts` proving post-submission edit isolation, cancel/retry from immutable snapshot, and restart recovery to `interrupted`).

