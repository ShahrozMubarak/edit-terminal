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

Prefer Remotion's bundled binaries (`npx remotion ffmpeg` and `npx remotion ffprobe`) so workflows run identically on macOS and Windows even when global `ffmpeg` is not installed on `PATH`.

## Standard Audio & Video Recipes

1. **Inspect Media Streams**:
   ```bash
   npx remotion ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt -of json out/geostudio-demo-1080p.mp4
   ```
2. **Normalize Voiceover for YouTube (`-14 LUFS`, `-1.0 dBTP`)**:
   ```bash
   npx remotion ffmpeg -i raw-vo.wav -af "loudnorm=I=-14:TP=-1.0:LRA=7" -ar 48000 -c:a pcm_s16le public/audio/vo-normalized.wav
   ```
3. **Remotion Render Presets (16 GB RAM Safe)**:
   - **720p Fast Preview**: `npx remotion render GeoStudioDemo out/preview.mp4 --scale=0.6667 --crf=28 --concurrency=2`
   - **1080p YouTube Final**: `npx remotion render GeoStudioDemo out/final-1080p.mp4 --codec=h264 --pixel-format=yuv420p --crf=18 --concurrency=2`
4. **Synchronization & Captions**:
   - Measure voiceover segment durations with `ffprobe` before setting scene `durationInFrames = Math.ceil(seconds * fps)`.
   - Place background music in `<Audio volume={...} />` and duck volume from `0.18` down to `0.07` during active narration frames.
   - Use commercially cleared music/SFX (CC0, YouTube Audio Library without conflicts, or verified licensed tracks logged in `assets/registry.json`).

## Validation

- Always run `npx remotion ffprobe` on final MP4 exports to confirm `1920x1080`, `30/1` FPS, `h264`, `yuv420p`, and exact target duration.
