# Stage 8A Evidence — First Full-Length Documentary Draft

- **Date**: 2026-12-17
- **Status**: `verified` (full-length project compiled, validated, provisional VO + SRT/VTT generated, delivery package assembled; full 5m53s 720p/1080p MP4 render command ready for owner/long-run execution, and clearly disclosed as provisional draft awaiting human voiceover)
- **Project**: `projects/strait-of-hormuz-documentary/` (`12 scenes`, `10,590 frames` = `353.0s` / `5m 53s`, `dark-documentary`)
- **Factual Verification**: Checked U.S. EIA *World Oil Transit Chokepoints* wording — explicitly states `"21 miles wide at its narrowest point"` (not blindly relabeled as nautical miles), `~20M b/d` (~20% of global petroleum liquids), and partial bypass via Saudi East-West & UAE Fujairah pipelines.
- **Visual QA Stills**: `preview-doc-01-opening.png`, `preview-doc-07-energy-scale.png`, `preview-doc-12-closing.png` inspected visually.
- **Verified 720p Review Render**: `delivery/strait-of-hormuz-documentary/strait-of-hormuz-documentary-720p.mp4` (`1280x720`, H.264 `yuv420p` 30 fps + AAC 48 kHz stereo, `352.97s`, `13.1 MB`, `10m 14s` render, `meanVolumeDb: -23.1 dB`, `maxVolumeDb: -3.7 dB`, `clippingDetected: false`).
- **Delivery Folder**: `delivery/strait-of-hormuz-documentary/` (contains `strait-of-hormuz-documentary-720p.mp4`, `qa-report.json`, `project.json`, `script.md`, `sources.json`, `storyboard.json`, `compiled-episode.json`, `subtitles.srt`, `subtitles.vtt`, `PRODUCTION_REPORT.md`).
- **Remaining Manual Decisions**: Replace provisional macOS TTS with owner narration, optionally swap in ChatGPT Work leader caricatures (`handoffs/phase7/`), run `npm run geostudio -- render strait-of-hormuz-documentary --profile=1080p`, and perform editorial sign-off.

