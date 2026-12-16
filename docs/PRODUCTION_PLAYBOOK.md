# GeoStudio — Repeatable Production Playbook (Phase 8B)

## Make the Next Documentary (6-Step Checklist)
1. **Create Project Folder**:
   ```bash
   npm run geostudio -- create <slug> --title="Episode Title" --region=hormuz --theme=dark-documentary
   ```
2. **Import Script & Verify Sources**:
   - Place or import your script into `projects/<slug>/script.md` (original preserved in `script.original.md` when imported via app).
   - Record every factual statistic, date, unit, and URL in `projects/<slug>/sources.json`.
3. **Plan Storyboard (UI or Agent Handoff)**:
   - Export `handoff-storyboard.json` via `npm run geostudio -- handoff <slug>` or the Local App **Agent Handoff** tab.
   - Author or import `storyboard.json` using existing engines (`earth-globe`, `cinematic-map-v2`, `cartoon-scene`, `archival-scene`, `graphics-scene`).
4. **Attach Narration & Captions**:
   - Drop final human voiceover clips into `public/audio/projects/<slug>/` (or synthesize a temporary draft via `npm run geostudio -- prepare-assets <slug> --provisional-voice`).
   - Import supplied SRT/VTT captions via `--srt=<path>` or the Audio & Captions tab.
5. **Validate, Preview & Polish**:
   - Run `npm run geostudio -- validate <slug>` (must report `valid: true`, 0 missing assets).
   - Open `npm run app` (`http://127.0.0.1:4173`) to scrub scenes in Remotion `<Player>`, adjust timings/themes/visual controls, and verify safe margins.
6. **Render Review, Master & QA**:
   ```bash
   npm run geostudio -- render <slug> --profile=720p
   npm run geostudio -- render <slug> --profile=1080p
   npm run geostudio -- qa <slug>
   ```
   Inspect `projects/<slug>/qa-report.json` (`h264`, `yuv420p`, `30/1`, `aac 48000Hz stereo`, `clippingDetected: false`) before archiving to `delivery/<slug>/`.

## Task Ownership Split
- **Manual / Owner**: Editorial script approval, human voiceover recording, final factual sign-off, optional ChatGPT Work leader caricatures (`handoffs/phase7/`), and YouTube upload/publishing.
- **Antigravity / Codex**: Storyboard JSON drafting, source ledger structuring, theme/asset pack integration, automated tests, and batch rendering/QA.

## Batch Production Report (Phase 8B)
| Project | Duration | Region / Theme | Status & Outputs |
| --- | --- | --- | --- |
| `projects/strait-of-hormuz-documentary/` | `353.0s` (5m 53s, 12 scenes) | `hormuz` / `dark-documentary` | Validated, 12 provisional VO clips, SRT/VTT, 3 keyframe stills visually inspected; full 720p/1080p render ready via CLI (`npm run geostudio -- render strait-of-hormuz-documentary --profile=720p` / `1080p`). |
| `projects/mediterranean-brief-demo/` | `25.0s` (3 scenes) | `mediterranean` / `historical-paper` | Verified **720p (`1.47 MB`) + 1080p master (`29.3 MB`, `3m13s`)** H.264+AAC, zero clipping. |
| `projects/eastern-europe-corridors-draft/` | `30.0s` (3 scenes) | `eastern-europe` / `cartoon-editorial` | Verified **720p (`1.35 MB`, `~50s`)** H.264+AAC, zero clipping. |
| `projects/maritime-chokepoints-demo/` | `96.0s` (7 scenes) | `hormuz` + `taiwan-strait` / `dark-documentary` | Validated, 7 provisional VO clips, SRT/VTT, preview & Phase 7D before/after stills inspected. |

- **AI usage/cost**: `unknown` (not metered locally).
- **Backup & Recovery**: Back up `projects/` (excluding `projects/*/out/`), `assets/`, `public/packs/`, and `docs/ROADMAP_PROGRESS.md`. Per-project rollbacks live in `projects/<id>/.revisions/`.

