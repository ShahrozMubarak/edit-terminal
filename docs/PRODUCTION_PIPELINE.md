# GeoStudio — Reusable Production Pipeline (Phase 5)

## Project Directory Layout (`projects/<project-id>/`)
- `project.json` — Versioned project metadata (`fps`, `width`, `height`, `themeId`, `defaultRegion`, `revision`).
- `script.md` — Original documentary script (preserved untouched).
- `sources.json` — Fact/source ledger (`claim`, `source`, `date`, `units`, `verified`, `isDemoData`).
- `narration.json` — Voiceover metadata (`voiceType`, `timingSource`, `musicTrackPath`, supplied `cues`).
- `storyboard.json` — Ordered scenes with stable IDs, separate `narrationExcerpt` vs `visualInstructions`, `locked` flag, and engine payloads (`geo`, `earth`, `cartoon`, `archival`, `graphics`).
- `compiled-episode.json` & `compiled-episode-props.json` — Authoritative compiled `EpisodeManifest`, `sceneStarts`, `totalFrames`, per-scene `sceneHashes`, and `diagnostics`.
- `audio-plan.json` — Shared audio schedule (narration, music, SFX, ducking windows) consumed by both Remotion and the older-macOS FFmpeg master-mix path.
- `subtitles.srt` / `subtitles.vtt` — Synchronized captions exported from the compiled timeline.
- `asset-requests.json` — Actionable missing-asset requests (never silently fabricated).
- `handoff-storyboard.json` — Compact context package for agent-assisted storyboarding.
- `qa-report.json` — Stream probe, loudness/peak check, and manifest diagnostics.

## Shared Rendering Path
`src/Root.tsx` registers a dynamic `DocumentaryEpisode` composition with `calculateMetadata` that reads `durationInFrames`, `fps`, `width`, and `height` directly from `props.manifest`. Every project renders through this single composition without creating new React files per episode.

