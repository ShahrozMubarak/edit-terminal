---
name: edit-terminal-operations-room
description: Direct Beyond Borders and Operations Room geopolitical Reels in the Silent Escalation V2 style with fast map moves, large captions, dialogue and radio sound design.
---

# Direct an operations room Reel

Use when several voices investigate one geographic question. For a single narrated map use [map direction](../edit-terminal-maps/SKILL.md). Default to **Silent Escalation V2** unless the user directs otherwise. Inspect these [12 V2 screenshots](references/v2-frames.jpg) before planning and compare again before export. Use the [older Reel study](references/cue-study.md) only for background. Its panels, branding and promotional ending are superseded.

![Silent Escalation V2 screenshots in playback order](references/v2-frames.jpg)

## Read the V2 cut

Read each row left to right. Frame numbers start at zero in the 34-second, 30 fps master. Match the rhythm to the new facts and recording.

| Frames | Visual decisions |
| --- | --- |
| 24, 80, 138, 215 | Ask a question over Earth, dive to a pulsing regional marker, widen to show both countries. Label dramatized dialogue immediately. |
| 273, 327, 425, 515 | Show one large date at a time with an animated underline. Accent the key question. Wipe to a full-frame archival portrait with a visible date. |
| 632, 778, 913, 978 | Animate a subject directly over terrain, then illustrate the connection. Pull back to Earth as the last words land. |

Use the visual decisions only. Never use screenshots as footage or assume their news is current. Frame 515 includes an [official White House photo by Daniel Torok, 28 February 2025](https://commons.wikimedia.org/wiki/File:Volodymyr_Zelenskyy_of_Ukraine_on_Friday,_28_February_2025_at_the_White_House_in_Washington,_D.C.,_USA_%28cropped%29.jpg).

## Revise existing episodes

Preserve the previous cut. Reuse its project, plates, projection data, voices, music and effects where rights allow. Edit timing, layers, camera and mix in place. Map new frames to source time so captions, pins, pictures and audio stay synchronized. Deliver a revised master and a small project patch when useful.

## Prepare the cut

1. Collect locked dialogue, speaker assignments, dated evidence, cleared media, runtime and delivery dimensions. Preserve the writer's exact words and reveal order. If dialogue is missing, request it or build a silent timing study. Never invent a conversation for a factual story. Identify dramatizations on screen from the opening and distinguish claims from verified events.
2. Follow [research and planning](../edit-terminal-director/SKILL.md). For each assertion log the source, date, location, confidence and permission. Do not treat the reference as news evidence. Keep qualifications audible and visible. Use original artwork, voices and sound. Exclude study stills, source branding and reference audio from exports.
3. Cut voices first. Export a cue sheet with one row per phrase using the fields below. Measure onsets from the final mix or aligned words. Estimated subtitles are provisional. Convert absolute seconds to frames with round(seconds × fps). Use an exclusive out frame and subtract the scene start for local animation.

   | In–out | Speaker and exact line | Trigger word and frame | Visible change | Evidence ID | Sound and exit |
   | --- | --- | --- | --- | --- | --- |
   | 04.20–06.80 | Insert supplied line | Place at f147 | Coast resolves under fixed pin | Verified map ID | Cut tick before speech, hold to f204 |

## Direct the voices

- Preserve the approved words. V2 tightened 40 seconds to 34 by trimming dead air first and then using about 1.06× pitch-preserving speech tempo. Respect the requested runtime. Do not compound speed changes on an already tightened mix. Listen for clipped consonants.
- Keep the commander authoritative in a natural middle register. Remove artificial bass deepening. V2 changed the original take's pitch multiplier from 0.91 to 1.025. Keep the operator brisk and the analyst precise. Use original or cleared voices, music and effects. Never lift audio or mimic a specific voice from a reference. Log rights and flag uncertainty.
- Sync brief radio crackles to selected speaker changes, sweeps to dives, taps to dates and a low hit to the reveal. Duck the score before a decisive answer. Avoid masking speech. Aim near −14 LUFS integrated and check true peak after AAC encoding.

- Give each role a job. A reporter describes what is known, a questioner isolates the uncertainty, an analyst changes scale or explains the evidence. Use fewer roles if the script needs fewer. Leave a single narrator intact when supplied.
- Keep one dry, intelligible voice at a time. Try a narrow 350 Hz–3.5 kHz radio tone on an opening alert only. Restore full bandwidth on the first answer. Start with 3–6 frames of space at a handoff and a longer breath before the conclusion. Preserve expressive pauses.
- Place quiet room tone under cuts. Use an original low pulse for continuity, a brief click for a new source and a filtered air swell during scale changes. Remove the pulse under the hardest question. Avoid a hit on every pin. Start with 4–6 dB bed reduction during dialogue, then listen on a phone. Keep voice, bed and effects stems separate until approval.

## Build the picture

- Compose at 1080 × 1920 and 30 fps. Center the caption group near 19% frame height on a dark gradient. Start with bold Inter, 80 px white dialogue, 47 px uppercase roles, 50–53 px country names and 90 px dates. Scale with the canvas. Use red for commander, mint for operator and light blue for analyst. Accent the payoff selectively. Use one or two lines, three for a short exchange if needed. Split cues before shrinking text. Test with phone controls visible.
- Keep the video unbranded unless requested. Omit channel names, watermarks, progress bars, tiny footers, decorative counters, dashboard panels and generic cards. Put dates directly on the map with a fast mint underline. Give archival imagery the full frame. Animate isolated subjects directly over terrain. Distinguish illustrations from evidence. Keep required credits legible and move detailed sources to accompanying notes where licensing allows.
- Move on the first question. Change visual focus roughly every 1–3 seconds in fast passages. Combine eased pushes, short lateral moves, subtle roll, locator pulses, wipes and match cuts. V2 often pushed from 1.0× to 1.3× and briefly reached 1.66×. Inspect detail at maximum zoom. Transform pins and labels with the map while speech captions stay fixed. Hold briefly for comprehension.
- Use a near-black field, cool rim, restrained highlights and one warm accent for the current fact. Place the globe center near 56% height. Show curvature before diving. A single brief displacement can introduce the connection. Keep subtitles stable. Avoid repeated flashes.
- Use [EarthGlobe](../../../src/components/earth/EarthGlobe.tsx) and [EarthToMapTransition](../../../src/components/earth/EarthToMapTransition.tsx). Set the region explicitly. Match the coastline, screen position and direction across the handoff. Try a 12–18 frame overlap. Use [map guidance](../edit-terminal-maps/SKILL.md) for labels and paths. Anchor a ring to the projected location, pulse briefly, fade, then hold. Source local streets separately when regional imagery lacks detail.
- Let the question motivate the camera move. Settle on the named location by its stressed syllable. Hold geography while the answer unfolds. Add a [licensed insert](../edit-terminal-broll-and-clips/SKILL.md) only when it contributes evidence. Preserve the caption band, label source and date, lower background contrast and return to the same view. Mark illustrative material explicitly.
- Widen for context. Reveal verified connections one group at a time. Distinguish schematic paths from measured tracks. Let the last answer land on a still horizon. Use a separate end card only when requested.

## Implement and inspect

Check [project schema](../../../src/pipeline/projectSchema.ts) before authoring. Use a dedicated Remotion composition for continuous camera movement, timed role text or clipped footage when the schema cannot express the shot. Do not add imaginary JSON fields. Derive every motion from frame and fps. Avoid duplicate built-in subtitles. Confirm portrait dimensions on the exported file.

Deliver cue sheet, source list, storyboard, mix plan and review frames. Apply [production checks](../edit-terminal-production/SKILL.md). Scrub one frame before, at and after each speaker change. Reject stale roles, jumps in coastline position, hidden qualifiers or labels covered by controls. Watch muted at phone size, listen without picture, then play at speed in mono. Check the end of the last word and the final frame independently.

Compare opening, dates, evidence, speaker changes and final pullback with V2 at phone size. Reject tiny annotations, clipped names, generic panels, unrequested branding, artificially deep voices and long idle stretches. Verify frame count, audio duration and peaks on the encoded master.
