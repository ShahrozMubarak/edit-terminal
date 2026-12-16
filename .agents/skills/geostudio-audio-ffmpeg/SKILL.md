---
name: geostudio-audio-ffmpeg
description: >-
  Guides FFmpeg/FFprobe media inspection, narration loudness normalization
  (-14 LUFS), voiceover synchronization, music ducking, SRT/VTT captioning, and
  Remotion MP4 YouTube export presets. Activate when processing audio, subtitles,
  or encoding/inspecting rendered video.
---

# GeoStudio Audio Mixing, FFmpeg & YouTube Export

Use this skill for audio preparation, captioning, and video encoding/inspection.

## FFmpeg Tooling in This Workspace

- **Windows, Linux & macOS 15+**: Remotion's bundled binaries (`npx remotion ffmpeg` / `npx remotion ffprobe`) work out of the box.
- **macOS <15 (e.g., Ventura 13.x Intel Mac)**: Remotion 4.0.550's `@remotion/compositor-darwin-x64` links macOS 15 SDK symbols (`_AVCaptureDeviceTypeContinuityCamera`). Use the workspace-local `ffmpeg-static` and `ffprobe-static` packages via `scripts/render-video.mjs` and `scripts/probe-video.mjs`, which automatically use Remotion's `--sequence` frame output + `ffmpeg-static` H.264 encoding on Darwin `<24`.

## Standard Audio & Video Recipes

1. **Inspect Media Streams**:
   ```bash
   npm run probe -- out/geostudio-demo-1080p.mp4
   ```
2. **Normalize Voiceover for YouTube (`-14 LUFS`, `-1.0 dBTP`)**:
   ```bash
   node -e "const {execFileSync}=require('child_process'); execFileSync(require('ffmpeg-static'), ['-i','raw-vo.wav','-af','loudnorm=I=-14:TP=-1.0:LRA=7','-ar','48000','-c:a','pcm_s16le','public/audio/vo-normalized.wav'], {stdio:'inherit'});"
   ```
3. **Remotion Render Presets (16 GB RAM Safe)**:
   - **720p Fast Preview**: `npm run render:preview` (`--scale=0.6667 --crf=28 --concurrency=2`)
   - **1080p YouTube Final**: `npm run render:demo` (`1920x1080`, `h264`, `yuv420p`, `--crf=18 --concurrency=2`)
4. **Synchronization & Captions**:
   - Measure voiceover segment durations with `npm run probe -- <audio>` before setting scene `durationInFrames = Math.ceil(seconds * fps)`.
   - Place background music in `<Audio volume={...} />` and duck volume from `0.18` down to `0.07` during active narration frames.
   - Use commercially cleared music/SFX (CC0, YouTube Audio Library without conflicts, or verified licensed tracks logged in `assets/registry.json`).

## Validation

- Always run `npm run probe -- out/<video>.mp4` on final MP4 exports to confirm `1920x1080`, `30/1` FPS, `h264`, `yuv420p`, and exact target duration.
