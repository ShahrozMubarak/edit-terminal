# GeoStudio — Timeline Editor (Phase 6D)

The Timeline tab (`app/components/TimelineAndQueuePanel.tsx`) renders directly from the shared compiler's `sceneStarts`, `totalDurationSeconds`, and `captions` without introducing a second timing engine.

## Features
- **Time Ruler & Zoom**: Adjustable pixels-per-second zoom (`12..64 px/s`) with synchronized second markers.
- **Video Scenes Track**: Proportional scene blocks aligned to exact `sceneStarts[idx] / fps`; clicking any block selects the scene and seeks the Remotion `<Player>` to its start frame.
- **Audio / Voiceover Track**: Displays scene-linked voiceover clips aligned with the authoritative `audioPlan`.
- **Captions Track & Overlap Warnings**: Displays compiled SRT/VTT caption cues and surfaces explicit overlap warnings whenever `cue[i].startSeconds < cue[i-1].endSeconds`.

