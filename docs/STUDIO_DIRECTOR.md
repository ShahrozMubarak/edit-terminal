# Studio Director

## Plan

1. Keep the existing timeline and inspector. Add a keyboard-accessible review desk, timecoded notes and a focus view. Check both themes at desktop and phone widths.
2. Honor master audio on every platform. Trim scene audio by frame range, preserve project FPS and check the exported streams against the project.
3. Build a 60-second, six-scene Hormuz project. Check facts against 2024 data, render with Edit Terminal, inspect frames, measure audio and package the branch.

## Story beats

Use the six existing Daniel narration clips, with the exact script in the new project. Open on a tanker and reveal the scale of the flow. Find Hormuz on a globe, then isolate the traffic lanes. Cut to a liquefied gas carrier and quantify its share of trade. Follow exports east. Contrast pipeline capacity with the size of daily flows. Return to the strait at dusk.

## Run locally

Use Node 22.12+ and the locked dependencies. Run `npm ci`, then `npm run app`. Choose **Hormuz • The narrow gate** in the project menu. The new light interface respects a previous dark preference.

- **Ctrl/Cmd K** opens Review. Type part of the narration or a visual instruction and press Enter to seek to a matching scene.
- **M** pauses playback and opens a note at the playhead. Notes and chapter markers are per project in browser storage. They refer to absolute frames, so recheck them after ripple edits. Download the text list from Review.
- **F** toggles focus mode. Escape exits. Use the Focus button when a text input has keyboard focus.
- **Export** displays scene audio coverage and compiler diagnostics. Save first to include edits. Existing projects keep their timeline, history and queue controls.
- **Cinema** filters the drawer to cinematic scenes. The new project uses the Hormuz atlas template. Its six illustrations are specific to the story. Edit the headline, timing, voice clips and order in the editor. Geography and data annotations are authored in the template.

## Reproduce the movie

```sh
npm run geostudio -- render hormuz-60 --profile=1080p
npm run geostudio -- qa hormuz-60
npm run geostudio -- filmstrip hormuz-60
```

The movie is in `projects/hormuz-60/out/`. Filmstrip samples each scene midpoint from a completed CLI export. Reopen the project to see the images. Use `--profile=720p` on both render and filmstrip to make a smaller preview. Regenerate previews after each new render. Unsaved edits and a changed project revision hide old previews.

The voice is the pilot's synthetic Daniel track. The SRT and VTT files use estimated phrase timings, with nautical units clarified. Source links and dates live in sources.json. The globe uses D3 spherical projection and local world-atlas data. The tanker, gas carrier, bridge officer and lane diagram are original SVG artwork. No external news footage, film clips or likenesses were added.

## Verification

Run `npm run typecheck`, `npm test`, `npm run validate:skills` and `npm run app:build`. TypeScript now includes app/ as well as src/. CLI QA requires at least one named full export and checks dimensions, frame rate, duration and the presence of expected audio. Browser queue jobs render audio from saved edit decisions. Keep the underlying media in place until the job finishes.

## Review of the included cut

The Linux export decoded through frame 1,800, with a 60.000-second H.264 picture at 30 fps, 48 kHz AAC, integrated loudness of −15.2 LUFS and a −2.5 dB true peak. No one-second freezes or quarter-second black intervals were detected in the final scan. Reviewed 24 selected frames from the final MP4, including the opening, map zoom, passage diagram, radio gesture, market highlights, pipes, chart and closing fade. See the project QA report for measured streams.

Editorial scores out of ten based on sampled frames and stream checks

| Area | Score | Observation |
| --- | --- | --- |
| Composition | 8 | Clear foreground vessels and horizon separation |
| Typography | 8 | Strong primary numbers, smaller secondary labels |
| Illustration | 7 | Detailed ships and officer, simplified mountains |
| Motion | 8 | Frame-driven glides and readable data reveals |
| Camera | 7 | The regional push is clear, with a hard scale cut |
| Storytelling | 8 | Shows the lane constraint and bypass gap |
| Pacing | 7 | Long opening shot, faster geography sequence |
| Audio | 6 | Controlled peaks, synthetic guide voice |
| Consistency | 8 | Navy and gold carry through the paper chart |
| Mobile | 7 | Good headlines, small source lines |

These are editorial judgments. Full real-time human playback and voice approval remain outstanding.
