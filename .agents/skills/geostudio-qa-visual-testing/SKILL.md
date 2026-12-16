---
name: geostudio-qa-visual-testing
description: >-
  Guides Vitest unit verification, Remotion keyframe still rendering, visual
  inspection, ffprobe stream checks, and skill validation for GeoStudio.
  Activate before claiming any scene, map, or pipeline task is complete.
---

# GeoStudio QA, Unit Testing & Visual Regression Verification

Use this skill to verify correctness, visual craft, and output integrity before shipping any composition.

## Four-Layer Verification Gate

1. **Static & Skill Checks**:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run validate:skills` (frontmatter, relative links, security scan)
2. **Deterministic Unit Tests (`vitest`)**:
   - Assert every ISO country ID used in scenes exists in `world-atlas`.
   - Assert computed geodesic route distances are finite and physically plausible.
   - Assert `TransitionSeries` scene durations minus transition overlaps equal exact composition `durationInFrames`.
3. **Keyframe Visual Inspection**:
   - Render representative stills across every scene (`npx remotion still GeoStudioDemo out/still-s1.png --frame=60`, etc.).
   - Visually inspect each PNG for: text legibility over dark slate/land, zero label overlap, clean title-safe margins, intact character joints, and accurate country highlights.
4. **Encoded MP4 Stream Audit**:
   - Run `npx remotion ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate,pix_fmt -of json out/<video>.mp4`.
   - Confirm exact resolution (`1920x1080`), frame rate (`30/1`), codec (`h264`), pixel format (`yuv420p`), and duration (`15.0` s for demo).

## Validation

- Do not mark a video task complete until all 4 layers pass after the final edit.
