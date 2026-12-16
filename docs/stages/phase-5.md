# Stage 5 Evidence — Reusable Production Pipeline

- **Date**: 2026-12-17
- **Status**: `verified`
- **Hardware / Environment**: Intel Mac (`Darwin 22.6.0`, 16 GB RAM), `--concurrency=2`

## Deliverables Implemented
1. `src/pipeline/projectSchema.ts` & `src/pipeline/compiler.ts` — Versioned `projects/<project-id>/` schemas, authoritative timeline & transition compiler, `AudioPlan` generator, per-scene content hashing (`computeSceneContentHash`), SRT/VTT export, and separated diagnostic buckets (`missingAssets`, `unsupportedFields`, `unresolvedFacts`, `incompleteAlignments`).
2. `src/Root.tsx` & `scripts/render-video.mjs` — Added dynamic `DocumentaryEpisode` composition with `calculateMetadata` plus `--props` and `--frames` pass-through so any compiled project renders without custom per-episode React components.
3. `scripts/geostudio-cli.mjs` (`npm run geostudio -- ...`) — Implemented `create`, `import`, `align`, `handoff`, `prepare-assets`, `validate`, `compile`, `preview`, `render-scene`, `render`, and `qa`.
4. Two pipeline projects using different regions and themes:
   - `projects/maritime-chokepoints-demo/` (96.0s / 2880 frames, `dark-documentary`, Hormuz + Taiwan Strait + Cartoon + Archival + Data Graphics + provisional narration).
   - `projects/mediterranean-brief-demo/` (25.0s / 750 frames, `historical-paper`, Mediterranean coastline-only + provisional narration).
5. `tests/production-pipeline.test.ts`, `docs/CLI_REFERENCE.md`, `docs/PRODUCTION_PIPELINE.md`.

## Verification Results
- `npm run typecheck`: Passed (0 errors).
- `npm test`: **51 / 51 passed** across 11 test files (including 3 new tests in `tests/production-pipeline.test.ts` verifying both disk projects, single-scene edit preservation, and bad-manifest/missing-asset rejection).
- **Rendered Evidence & QA**:
  - `projects/mediterranean-brief-demo/out/mediterranean-brief-demo-720p.mp4`: `1280x720`, H.264 `yuv420p` 30 fps + AAC 48 kHz stereo, `24.93s`, `1.47 MB`, `meanVolumeDb: -20.3 dB`, `maxVolumeDb: -3.9 dB`, `clippingDetected: false`, rendered in `53s` (after fixing audio-tail truncation with `apad=whole_dur=...`).
  - `projects/maritime-chokepoints-demo/out/preview-choke-04-archival-collage.png`: Visually inspected and verified clean layout & subtitles.

## Known Limitations
- Narration clips in both demonstration projects use temporary local macOS Speech Synthesis (`Daniel`, marked `voiceType: 'local-provisional'`) rather than a user-approved production voiceover.
- Word-level caption cues default to deterministic length-weighted estimation (`timingSource: 'estimated'`) unless supplied via `--srt`.

