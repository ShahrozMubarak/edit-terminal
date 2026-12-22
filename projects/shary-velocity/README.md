# Shary Velocity

A 10-second, 1080 × 1920 personal intro. Both editions run the same 600 frames at 60 fps against a synthesized 144 BPM score. Cobalt is the default. Original preserves the coral, cream and navy version.

## Choose one transition

Open a single four-frame strip. Screenshots are sampled from the actual MP4 exports, left to right, at the zero-based frames shown. They are study material only. Read the named functions in [scene.mjs](scene.mjs) and adapt their timing to the new subject. The renderer never reads the screenshots.

| Shot and source functions | Frames | Original | Cobalt |
| --- | --- | --- | --- |
| Cursor to keyboard · opening, keys | 37 · 89 · 95 · 129 | [Diagonal wipe](frames/original-01.jpg) | [Diagonal wipe](frames/cobalt-01.jpg) |
| Key to map · keys, city | 165 · 193 · 199 · 247 | [Iris expansion](frames/original-02.jpg) | [Iris expansion](frames/cobalt-02.jpg) |
| Globe to eye · city, eye, filmEye | 278 · 295 · 307 · 353 | [Shape match](frames/original-03.jpg) | [Shape match](frames/cobalt-03.jpg) |
| Eye to moving film · strip | 376 · 406 · 428 · 447 | [Speed ramp](frames/original-04.jpg) | [Speed ramp](frames/cobalt-04.jpg) |
| Code, world, play and title · shot, sign | 453 · 471 · 481 · 571 | [Half-beat cuts](frames/original-05.jpg) | [Half-beat cuts](frames/cobalt-05.jpg) |

## How to adapt the move

1. **Pick the anchor.** Use a pointer, a line or a moving silhouette to lead the eye. Here the cursor moves toward center while the type grows. The diagonal takes over at beat 3.25. Cut at frame 100 while the audience is still following the diagonal.
2. **Let the action cause the wipe.** The second press starts at beat 7.38. The circular matte launches at 7.48 and expands with cubic acceleration. Check frames 199 and 200 for a clear handoff into the dark ocean. Keep the accent small until the new subject arrives.
3. **Match the geometry.** The globe radius lands at 286 design pixels. The iris begins at 287. The outgoing longitude lands on 3° and the new globe starts at 75° minus 72°. Matching the same patch of land matters as much as matching the circle. A blink hides the shutter change.
4. **Carry motion into the strip.** Reuse the eye as the first cell. Its scale inside the film is 0.654 × 1.53, almost exactly the departing size. Ramp travel by changing distance between keys. Keep the perforations on the same travel clock. Avoid an independent scroll animation.
5. **Use a quiet beat for contrast.** At frames 450–462 the code symbol holds still. The globe gets 463–474, then play gets 475–499. The final title enters at 500 and has 100 frames to resolve. Leave the hold intact when the words need it.

## Timing, blur and sound

The source uses Canvas and FFmpeg. It shares [track, mix and unit](../../.agents/skills/edit-terminal-motion-recipes/examples/motion.ts) with the [Remotion recipes](../../.agents/skills/edit-terminal-motion-recipes/SKILL.md). This project has its own entry point and does not register an editor composition.

- Convert time once. At 144 BPM and 60 fps, one beat is 25 frames. Use absolute boundaries. Rounding each half beat independently drifts. For another fps, convert from seconds for both motion and sound.
- Use track for shared velocity across uneven keys, smooth for a controlled close, snap for an immediate response and rush for acceleration into cover. The values describe the original edit. Retune distance before shortening the read.
- The render function samples three or five subframes across a 0.59-frame shutter window on fast moves only. It averages with successive weights 1, 1/2, 1/3 and so on. Each new frame begins opaque. Keep slow lettering sharp and avoid blending across cuts.
- [score.py](score.py) builds the kick, bass, snare, synth and sweeps on the same beat clock. The sweep peaks at the cut. If the cue moves, move its sound with it. The two exports share identical audio.
- Before exporting, scrub a frame before and after each cut in both directions. Watch muted at phone size. Check the first press, globe handoff and last impact with sound. Preserve any supplied narration and reveal order.

## Palette and Reel observations

The following three linked videos were reviewed on 2026-12-22. Times are approximate. These are observations of visible movement. The colors and implementation choices are original. No third-party clip, logo, music or screenshot is used in either render.

| Reference | Observable motion | Application to this edit |
| --- | --- | --- |
| [@slateacademy_](https://www.instagram.com/reel/DdO63LGPBsn/) | Around 2.6–4.0 s the camera swings low across a phone. A blue disc remains the focal point while the surrounding surface streaks past, then the mark lifts. | Give the fast foreground move one high-contrast anchor. Concentrate cobalt light on the field behind the type. |
| [@graftmotion.vfx](https://www.instagram.com/reel/DhD8QSLIwE7/) | Around 1.8–2.3 s the cyan shape fills the view before a cloud scene appears. Around 3.3–4.2 s small elements disappear behind the folder lip in sequence. | Use one accent across the change of scale. The key, center dot and pin inherit mint. Use real foreground cover for the film gates. |
| [@qasim.motion](https://www.instagram.com/reel/Daa43CqoE_o/) | Around 3.6–5.2 s dark rows travel upward and a green dot becomes a row of filters. The active color stays easy to follow. | Keep the background near black and use color to identify the active object. See the [earlier filter study](../../docs/references/motion-graphics-kinetic-study/01-saas-ui-momentum/05-interactive-filter-pills.jpg). |

Edit [colors.mjs](colors.mjs) for color-only changes. Cobalt uses ink `#050A19`, cool white `#F5FAFF`, cobalt `#1847E3`, mint `#51EBC3` and pale blue `#77D7FF`. Put dark lettering on the mint key. Keep coastlines and the title readable by keeping the light falloff behind them. The palette is local to this example.

## Reproduce it

Use Node 22.18+ or 24, FFmpeg with libx264 on PATH, and Python 3 with NumPy and SciPy. From a fresh checkout, install the repository dependencies first for d3-geo, topojson-client and world-atlas. The isolated package pins the canvas renderer and both font families. Use a virtual environment for Python if needed. Set PYTHON to the interpreter path when the default python3 on Unix or python on Windows is unavailable.

```sh
npm ci
cd projects/shary-velocity
npm ci
python -m pip install -r requirements.txt
npm test
npm run render -- cobalt preview
npm run render -- cobalt
npm run render -- original
npm run render -- original stills
```

[render.mjs](render.mjs) writes to the ignored out folder under the chosen palette. Preview is 540 × 960. Full output is 1080 × 1920. Stills mode writes selected PNG frames without encoding audio or video. Rendering again replaces the generated output for that mode. The checked-in strips remain unchanged.

The map is an orthographic projection of the installed world-atlas land-110m data. The Lahore marker is approximate. Barlow Condensed Bold and Inter Bold come from the pinned Expo Google Fonts packages. All lettering, keyboard geometry, shutters and film layers are drawn in code. The personal name and channel title belong to this example. Replace them in home and mark for a different brief.
