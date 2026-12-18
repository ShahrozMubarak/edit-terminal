---
name: edit-terminal-motion-ads
description: Direct and render original motion graphics ads, software demos, commercial reels and brand spots in Edit Terminal. Use for reference analysis, voice-led pacing, animated search, hero cutouts, typography, product transitions, logo choreography, music and effects.
---

# Direct a short motion ad

Start with one person trying to do one thing. Show what gets in their way, demonstrate a change, then give them one useful next action. Apply the brief first. The timings below are starting points at 30 fps.

## Plan the cut

1. Inspect the brand files, actual product, offer, contact and audio. Confirm the destination aspect ratio. Recompose each format independently. Check any example numbers or invented UI for implied business claims.
2. Listen to the recording, time its verbs, pauses and final consonants, and write a beat sheet before animating. Keep the original audio available. If a short placement requires edits, cut at phrase boundaries, log omissions and preserve a full take.
3. Study the supplied references at playback speed and frame by frame around transitions. Separate observed staging from inferred technique. Still images establish hierarchy and color only. Read [the reference studies](references/studies.md) for examples. Use the principle with fresh objects, copy, compositions and timing. Never reuse a reference sequence, watermark or soundtrack.
4. Choose a recurring subject that can carry the story. For a site redesign, the same item can appear as a search result, a clipped mobile listing and a successful checkout. Only introduce a map when location changes the decision. Use the director and B-roll guides for shot purpose. In a graphics-only ad use a detail of the interaction for a cutaway.

### Example 30-second beat sheet

| Time | What the viewer sees | What carries into the next beat |
| --- | --- | --- |
| 0–4 s | A shopper types, waits and leaves | The item they wanted |
| 4–8 s | Two possible causes, one oversized word at a time | The product returns inside the site |
| 8–12 s | A stalled load, dated controls, a broken phone layout | The spinner gives the clock its shape |
| 12–16 s | A ticking hand measures lost time | Brief quiet before the brand |
| 16–20 s | Logo parts lock together, the same phone now works | A tap starts the next demonstration |
| 20–25 s | A record changes, a chart grows, an order completes | The check becomes the outcome |
| 25–30 s | One offer and a readable contact stay on screen | A small sound closes the action |

For each shot record the spoken cue, frame in/out, focal position, movement, settled reading time, sound cue and source. Replace this example with the actual transcript and product.

## Art direction

- Use one clear silhouette and at most one supporting cutout. Choose an isolated product, tactile prop or hand whose action explains the line. Prefer transparent, high-resolution PNGs with clean edges, matched lighting and a contact shadow. Reuse them across states. Build controls, lettering, paths and ticks as live DOM or SVG.
- Use a sans for UI and a contrasting italic serif for short setups. Reserve condensed display type for an isolated payoff. Give a word a full frame when it changes the meaning. Allow display letters behind a subject only if the key word survives the overlap. Avoid simultaneous large copy and a large, unrelated image.
- On a 1080 × 1920 canvas try 54–78 px UI, 92–140 px headings and 210–390 px single-word type. Measure actual glyph widths with the loaded font. Keep essential text away from app controls, test at phone scale and leave room for captions.
- Pair paper and ink with one or two accents. Tomato can signal friction or action and powder blue can mark a working surface. Combine color with a shape, word or state change. Keep highlights local to a corner or edge. Preserve the real logo and its proportions.

## Motion and sound

- Animate from the Remotion frame and fps. Use [frame recipes](references/frames.md) for typed fields, aligned cuts and load checks. Headlines can rise through a mask. A real query should visibly type inside its field, with a moving caret, a pause, submission and a response.
- Try 6–12 frames of acceleration, 10–18 frames of settling and 24–50 frames to read a short phrase. Alternate quick inserts with a longer demonstration. Allow at least two seconds of stable contact information. Follow the speaker when their rhythm disagrees with the grid.
- Connect scenes through a shared contour, direction or screen position. Keep the subject visible through the handoff. Use a hard cut when a new thought needs a break. Limit large moves to one at a time. Check the last frame before each cut and the first after it.
- Animate an authentic mark with masked pieces that settle into the untouched artwork. Check the backing color, alignment seams, alpha and final size. Establish the brand before asking for action.
- Mix clear narration first, then a quiet original or licensed bed that ducks under speech. Place small taps on actual contact, ticks on visible steps and soft air movement across longer changes. Leave silence around a key word. A useful web starting point is −16 to −14 LUFS integrated with true peaks below −1 dBTP. Check the encoded audio on a phone and in mono.

## Verify and deliver

Run the repository type check and skill audit. Render the project with Edit Terminal, run its QA command, then inspect the encoded result. Check the hook muted, the complete offer audio-only, the intentional failure versus the fixed state, font swaps, transition frames, final syllable, subtitle timing and CTA exposure. Verify duration, orientation and both media streams. Include editable source, fonts and licenses where permitted. Keep private recordings and reference downloads out of public commits.
