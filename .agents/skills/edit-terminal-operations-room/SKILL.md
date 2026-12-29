---
name: edit-terminal-operations-room
description: Direct 9:16 geopolitical briefing Reels, operations room dialogue, Conflictly-style globe dives, speaker captions, evidence inserts and radio sound design in Edit Terminal.
---

# Direct an operations room Reel

Use when several voices investigate one geographic question. For a single narrated map use [map direction](../edit-terminal-maps/SKILL.md). Start with the [cue study](references/cue-study.md). Its times describe one example. Let the new recording set the edit.

## Prepare the cut

1. Collect locked dialogue, speaker assignments, dated evidence, cleared media, runtime and delivery dimensions. Preserve the writer's exact words and reveal order. If dialogue is missing, request it or build a silent timing study. Never invent a conversation for a factual story. Identify dramatizations on screen from the opening and distinguish claims from verified events.
2. Follow [research and planning](../edit-terminal-director/SKILL.md). For each assertion log the source, date, location, confidence and permission. Do not treat the reference as news evidence. Keep qualifications audible and visible. Use original artwork, voices and sound. Exclude study stills, source branding and reference audio from exports.
3. Cut voices first. Export a cue sheet with one row per phrase using the fields below. Measure onsets from the final mix or aligned words. Estimated subtitles are provisional. Convert absolute seconds to frames with round(seconds × fps). Use an exclusive out frame and subtract the scene start for local animation.

   | In–out | Speaker and exact line | Trigger word and frame | Visible change | Evidence ID | Sound and exit |
   | --- | --- | --- | --- | --- | --- |
   | 04.20–06.80 | Insert supplied line | Place at f147 | Coast resolves under fixed pin | Verified map ID | Cut tick before speech, hold to f204 |

## Direct the voices

- Give each role a job. A reporter describes what is known, a questioner isolates the uncertainty, an analyst changes scale or explains the evidence. Use fewer roles if the script needs fewer. Leave a single narrator intact when supplied.
- Keep one dry, intelligible voice at a time. Try a narrow 350 Hz–3.5 kHz radio tone on an opening alert only. Restore full bandwidth on the first answer. Start with 3–6 frames of space at a handoff and a longer breath before the conclusion. Preserve expressive pauses.
- Place quiet room tone under cuts. Use an original low pulse for continuity, a brief click for a new source and a filtered air swell during scale changes. Remove the pulse under the hardest question. Avoid a hit on every pin. Start with 4–6 dB bed reduction during dialogue, then listen on a phone. Keep voice, bed and effects stems separate until approval.

## Build the picture

- Start at 1080 × 1920 and 30 fps unless directed otherwise. Reserve the top 12% and bottom 18% for app chrome. Center the role near 16% and the phrase near 21%. Keep text within the middle 76% of the width. Start with 32 px tracked role text and 50–56 px white semibold dialogue on a soft dark gradient. Break long lines by meaning, two lines maximum. Identify roles with words plus color. Keep the same role color across shots.
- Use a near-black field, cool rim, restrained highlights and one warm accent for the current fact. Place the globe center near 56% height. Show curvature before diving. A single brief displacement can introduce the connection. Keep subtitles stable. Avoid repeated flashes.
- Use [EarthGlobe](../../../src/components/earth/EarthGlobe.tsx) and [EarthToMapTransition](../../../src/components/earth/EarthToMapTransition.tsx). Set the region explicitly. Match the coastline, screen position and direction across the handoff. Try a 12–18 frame overlap. Use [map guidance](../edit-terminal-maps/SKILL.md) for labels and paths. Anchor a ring to the projected location, expand once, fade, then hold. Source local streets separately when regional imagery lacks detail.
- Let the question motivate the camera move. Settle on the named location by its stressed syllable. Hold geography while the answer unfolds. Add a [licensed insert](../edit-terminal-broll-and-clips/SKILL.md) only when it contributes evidence. Preserve the caption band, label source and date, lower background contrast and return to the same view. Mark illustrative material explicitly.
- Widen for context. Reveal verified connections one group at a time. Distinguish schematic paths from measured tracks. Let the last answer land on a still horizon. Use a separate end card only when requested.

## Implement and inspect

Check [project schema](../../../src/pipeline/projectSchema.ts) before authoring. Use a dedicated Remotion composition for continuous camera movement, timed role text or clipped footage when the schema cannot express the shot. Do not add imaginary JSON fields. Derive every motion from frame and fps. Avoid duplicate built-in subtitles. Confirm portrait dimensions on the exported file.

Deliver cue sheet, source list, storyboard, mix plan and review frames. Apply [production checks](../edit-terminal-production/SKILL.md). Scrub one frame before, at and after each speaker change. Reject stale roles, jumps in coastline position, hidden qualifiers or labels covered by controls. Watch muted at phone size, listen without picture, then play at speed in mono. Check the end of the last word and the final frame independently.
