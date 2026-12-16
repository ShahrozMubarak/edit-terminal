# GeoStudio — Pipeline CLI Reference (Phase 5)

All reusable project operations run through `npm run geostudio -- <command> <project-id> [options]` (`scripts/geostudio-cli.mjs`).

## Commands

| Command | Usage | Purpose |
| --- | --- | --- |
| `create` | `npm run geostudio -- create <id> --title="..." [--region=hormuz] [--theme=dark-documentary] [--force]` | Scaffold a new versioned project under `projects/<id>/`. |
| `import` | `npm run geostudio -- import <id> [--script=path] [--srt=path] [--audio=path]` | Import script text, supplied SRT/VTT captions, or narration audio while preserving original files. |
| `align` | `npm run geostudio -- align <id> [--mode=manual\|estimated\|srt] [--srt=path]` | Update caption timing provenance and regenerate `subtitles.srt` / `subtitles.vtt`. |
| `handoff` | `npm run geostudio -- handoff <id>` | Export compact `handoff-storyboard.json` for agent-assisted storyboarding. |
| `prepare-assets` | `npm run geostudio -- prepare-assets <id> [--provisional-voice]` | Verify required assets (emitting `asset-requests.json` for missing items) and optionally synthesize temporary local macOS review narration. |
| `validate` | `npm run geostudio -- validate <id>` | Compile and report `missingAssets`, `unsupportedFields`, `unresolvedFacts`, and `incompleteAlignments`; exits non-zero on invalid manifests. |
| `compile` | `npm run geostudio -- compile <id>` | Compile `project.json` + `storyboard.json` + `narration.json` + `sources.json` into `compiled-episode.json`, `compiled-episode-props.json`, `audio-plan.json`, `subtitles.{srt,vtt}`, and `asset-requests.json`. |
| `preview` | `npm run geostudio -- preview <id> [--scene=<scene-id>]` | Render mid-scene PNG preview still(s) through `DocumentaryEpisode`. |
| `render-scene` | `npm run geostudio -- render-scene <id> <scene-id> [--scale=0.6667]` | Render an individual scene clip via `DocumentaryEpisode --frames=...`. |
| `render` | `npm run geostudio -- render <id> [--profile=720p\|1080p]` | Mix `audio-plan.json` via FFmpeg (`apad` exact duration + limiter) and render full MP4 via `scripts/render-video.mjs`. |
| `qa` | `npm run geostudio -- qa <id>` | Run `ffprobe` on rendered MP4s and `volumedetect` loudness/clipping checks on `master-audio.wav` -> `qa-report.json`. |

