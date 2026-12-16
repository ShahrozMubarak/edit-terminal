# GeoStudio — Production Readiness Audit (Phase 6E)

**Audit Date**: 2026-12-17  
**Tested Platform**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM, Node `v20.19.6`, `--concurrency=2`)  
**Untested Platforms**: Windows / Linux (cross-platform code paths exist via `path.join` and `npx.cmd`, but have not been runtime-tested on Windows).

## 1. Core Workflow Classification

| Workflow | Classification | Evidence & Notes |
| --- | --- | --- |
| Map Engine V2 (`satellite`, `strategic-dark`, `historical-paper`, 4+ regions) | **verified** | `tests/map-v2.test.ts`, `tests/map-generalization.test.ts`, 1080p renders + visual stills |
| 3D Earth & 2D Fallback (`EarthGlobe`, `EarthToMapTransition`) | **verified** | `tests/earth-engine.test.ts`, 1080p render (`42M`, `7m04s`), `2d-fallback` verified in `MixedEngineShowcase` |
| Cartoon Engine V2 (21-slot FK rig, PNG/SVG swap, 20 anims, 10 expressions, 3-mode lip-sync) | **verified** | `tests/cartoon-engine.test.ts`, 5 QA stills, 1080p render (`9.3 MB`, `1m19s`) |
| Archival & Mixed-Media Engine (PNG/JPEG/WebP/SVG, Ken Burns, parallax clamp, document highlight, split compare, map collage) | **verified** | `tests/archival-engine.test.ts`, 5 QA stills, 1080p render (`25.6 MB`, `2m08s`) |
| Typography, Captions (SRT/VTT), Data Graphics & Unified Themes | **verified** | `tests/graphics-themes.test.ts`, 6 QA stills (Dark vs Historical Paper parity), 1080p render (`2.3 MB`, `1m14s`) |
| Reusable Production Pipeline (`projects/<id>/`, compiler, CLI, FFmpeg audio mix + `apad`) | **verified** | `tests/production-pipeline.test.ts`, 96s + 25s projects, 720p & 1080p H.264+AAC verified via `ffprobe` & `volumedetect` |
| Local Server (atomic saves, `.revisions/`, `409` optimistic concurrency, path containment) | **verified** | `tests/local-app-server.test.ts` |
| Script/Sources, FFmpeg 96-bin Waveform, SRT Import, Agent Handoff & Proposal Diff/Apply | **verified** | `tests/workspace-6b.test.ts` (including locked-scene protection) |
| Asset Pack Import (SVG sanitization, font license checks), Replace/Rollback, Scene Templates | **verified** | `tests/visual-editors-6c.test.ts` |
| Persistent Sequential Render Queue (immutable snapshots, restart `interrupted` recovery, cancel/retry) | **verified** | `tests/render-queue-6d.test.ts` |
| Local App UI (`app/`) Interactive Chrome Visual Walkthrough | **verified** | Tested live via headless Chromium (`1440×900` desktop & `390×844` mobile) at `http://127.0.0.1:4173/`; 4 projects loaded (`200 OK`), `<Player>` rendered cleanly, all tabs (`Storyboard`, `Timeline`, `Script & Sources`, `Assets & Packs`, `Render Queue`) verified with `0` console errors and `0` overflow; Vite bundle split into `vendor-react` (`221.9 kB`), `index` (`356.1 kB`), `vendor-remotion` (`479.8 kB`), `vendor-three` (`933.8 kB`), and `vendor-geo` (`8.24 MB` offline TopoJSON) |
| Premium Hand-Drawn Character & Environment Artwork | **optional/deferred (Phase 7)** | Currently uses geometric placeholder SVGs + sample PNG/SVG swap proofs |

## 2. Security & Reliability Audit (Local Application)
- **Network binding**: `server/geostudio-server.mjs` binds strictly to `127.0.0.1` (not `0.0.0.0`).
- **Path traversal defense**: Every file read/write under `projects/`, `public/`, and `assets/` passes through `resolveSafeSubpath()` + regex `projectId`/`packId` validation.
- **Upload / SVG / Font safety**: `POST /api/assets/import-pack` enforces an extension allowlist (`.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.woff2`), 10 MB body limit, `<script>` / `javascript:` / `on*=` rejection on SVGs, and mandatory `source` + `license` metadata.
- **Subprocess safety**: All CLI, Remotion, and FFmpeg invocations use validated argument arrays with `shell: false`.
- **Secrets**: No API keys, credentials, or `.env` files are required or exposed to the browser bundle.

## 3. Measured Benchmarks (Intel Mac `Darwin 22.6.0`, 16 GB RAM, `--concurrency=2`)
- **Typecheck (`tsc --noEmit`)**: ~14–18s
- **Frontend production build (`npm run app:build`)**: ~6.0s (`dist-app/`, split chunks: `index` `356.1 kB`, `vendor-react` `221.9 kB`, `vendor-remotion` `479.8 kB`, `vendor-three` `933.8 kB`, `vendor-geo` `8,239.3 kB`)
- **Full Vitest suite (16 files, 61 tests)**: ~9–12s
- **Representative 1080p renders**:
  - 35s Graphics & Themes (`phase4e-graphics-engine-1080p.mp4`): `1m14s` (`2.3 MB`)
  - 30s Cartoon V2 (`phase4c-cartoon-engine-1080p.mp4`): `1m19s` (`9.3 MB`)
  - 25s Archival V1 (`phase4d-archival-engine-1080p.mp4`): `2m08s` (`25.6 MB`)
  - 30s 3D Earth (`phase4b-earth-engine-1080p.mp4`): `7m04s` (`42 MB`)
- **Peak RSS memory & temporary disk peak**: `unmeasured` (automated OS memory profiler not attached during renders; temporary frame directories in `out/frames-*` are cleaned in `finally` blocks).

## 4. Backup & Restore Instructions
- **What to back up**: `projects/` (excluding `projects/*/out/`), `assets/registry.json`, `assets/scene-templates.json`, `public/packs/`, and `docs/ROADMAP_PROGRESS.md`.
- **Per-project revision restore**: Every save/proposal snapshots prior state to `projects/<id>/.revisions/rev-<N>.json`; restore via UI dropdown or `POST /api/projects/<id>/revisions/<N>/restore`.
- **Asset rollback**: Replaced assets are backed up to `assets/.backups/<assetId>.bak` and restored via `POST /api/assets/rollback`.

