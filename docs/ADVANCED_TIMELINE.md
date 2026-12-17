# GeoStudio Pro Advanced Multi-Track Timeline (`docs/ADVANCED_TIMELINE.md`)

## 1. Authoritative Integer-Frame Timing (`app/lib/timelineOps.ts`)

All timeline edits compute integer frame durations via `secondsToFrames(seconds, fps)` and `framesToSeconds(frames, fps)` (`clamp [fps, 120*fps]`), preventing cumulative float drift across splits, trims, and renders.

## 2. Five Data-Backed Tracks

1. **V1 Scenes** — Color-coded by visual mode (`map`, `earth`, `cartoon`, `graphics`, `archival`) with transition badges (`fade 15f`, etc.), HTML5 drag-and-drop clip reordering, right-edge pointer-capture **trim handle** (live visual preview with single grouped undo commit on `pointerup`), multi-selection (`Cmd/Ctrl`-click toggle, `Shift`-click range), and per-scene lock indicator.
2. **G1 Layers** — Synchronized scene overlay titles and cartoon actor counts mapped cleanly to `sceneStarts[idx]`.
3. **T1 Subtitles** — Compiled captions with automatic crossfade-overlap clamping in `src/pipeline/compiler.ts`.
4. **A1 Voice** — Scene narration audio clips (`audioClipPath`) with cached real FFmpeg peak waveform SVG bars fetched from `GET /api/projects/:id/waveform`.
5. **A2 Music** — Global `musicTrackPath` bed and scene-triggered `sfxPath` overlays.

Each track header exposes **Lock (`L`)** and **Mute/Hide (`M`)** state controls.

## 3. NLE Editing Operations & Markers

- **Split at Playhead**: `splitSceneAtPlayhead()` cuts the scene spanning `currentFrame` at the exact frame (falling back to midpoint cut when playhead sits outside or near edges `< 1s`).
- **Copy / Paste / Ripple Delete**: Multi-select copy, paste-after with unique unlocked IDs, and locked-safe ripple deletion (`rippleDeleteScenes()`).
- **Snap, Markers & In/Out Range**: Snap playhead scrubbing to clip boundaries, markers, chapters, and In/Out points (`snapFrame()`); clickable ruler diamond pins (`+ Marker`, `+ Chapter`) and shaded `In` / `Out` range selection.
