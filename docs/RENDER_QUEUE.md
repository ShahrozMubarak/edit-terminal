# GeoStudio — Persistent Local Render Queue (Phase 6D)

Implemented in `server/render-queue.mjs` and exposed via `/api/render-queue` in `server/geostudio-server.mjs`.

## Guarantees
- **Immutable Job Snapshots**: Submitting a job writes `projects/.render-queue/snapshots/<jobId>.json` and `<jobId>-props.json` immediately. Subsequent edits to the project never alter queued jobs.
- **Job Lifecycle States**: `queued` → `preparing` → `rendering` → `encoding` → `verifying` → `complete` (or `failed`, `cancelled`, `interrupted`). Shows `ETA: estimating` until real frame progress is available.
- **Crash-Restart Recovery**: On server startup, any job left in `preparing | rendering | encoding | verifying` is marked `interrupted` and can be re-queued cleanly from its immutable snapshot via `POST /api/render-queue/:jobId/retry`.
- **Safe Cancellation**: Terminates the active subprocess (`SIGTERM`) and renames any partial output file to `*.incomplete` so partial files cannot be mistaken for completed videos.
- **Export Profiles**: `still` (PNG), `scene-720p` (single scene MP4), `720p` (review MP4), and `1080p` (final H.264 `yuv420p` 30 fps master, preserving the older-macOS FFmpeg fallback and verifying output via `ffprobe`).

