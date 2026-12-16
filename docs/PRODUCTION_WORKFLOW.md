# GeoStudio Documentary Production Workflow

## Stage-by-Stage Pipeline

1. **Fact-Checked Research & Script** (`geostudio-story-research`)
   - Verify all dates, borders, treaties, statistics, and quotations against primary sources.
   - Zero fabricated facts or invented sources.
2. **Timestamped Storyboard JSON** (`geostudio-story-research`)
   - Break narration into `4–12 s` beats (`120–360 frames` at `30 FPS`).
   - Specify ISO 3166-1 numeric IDs, route coordinates, camera targets, character expressions, and citations.
3. **Offline Asset Intake & Registry** (`geostudio-assets-licensing`)
   - Verify per-asset license and commercial permissions.
   - Optimize textures (`<=2048px`), store locally, and log every item in `assets/registry.json`.
4. **Audio Normalization & Timing** (`geostudio-audio-ffmpeg`)
   - Normalize voiceover to `-14 LUFS` (`npx remotion ffmpeg ... loudnorm=I=-14:TP=-1.0:LRA=7`).
   - Measure audio clip durations via `npx remotion ffprobe` to lock exact scene frame counts.
5. **Deterministic Scene Authoring** (`geostudio-motion-cinema`, `geostudio-cartography-gis`, `geostudio-svg-characters`, `geostudio-documentary-design`)
   - Build pure React/TS components driven by `useCurrentFrame()`.
6. **4-Layer QA & Render** (`geostudio-qa-visual-testing`)
   - Run `npm run typecheck`, `npm test`, and `npm run validate:skills`.
   - Render keyframe stills (`npx remotion still ...`) and inspect visually.
   - Render `npm run render:preview` (720p) for motion review, then `npm run render:demo` (1080p YouTube master) and verify via `npx remotion ffprobe`.
