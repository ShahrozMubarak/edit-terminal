---
name: edit-terminal-2d-storytelling
description: Direct original cinematic 2D illustrated shorts, animal stories, animated history, suspense, character dialogue, parables and emotional explainers with layered sets, pose acting and narration-led editing.
---

# Cinematic 2D storytelling

Use for a story carried by illustrated characters and a changing environment. For isolated rig work see [characters](../edit-terminal-characters/SKILL.md). For a full documentary coordinate with [director](../edit-terminal-director/SKILL.md). Consult the [shared reference router](../../../docs/references/reference-routing.md), the **13-frame keyframed cutout study + live `Ubc27oraXSI` breakdown** at [2d-cutout-keyframe-study-13](../../../docs/references/2d-cutout-keyframe-study-13/README.md), and only the relevant section of the [five short studies](references/studies.md).

## Choose one story structure

| Need | Structure | Payoff test |
| --- | --- | --- |
| A parable or psychological hook | A. Repeat an action, change its cost, echo it in another world | The opening means something new on replay |
| Historical suspense | B. Restrict knowledge to one witness, escalate clues in the same set | The audience senses the danger before the witness |
| Comedy or origin story | C. Dispute, concession, complication, bargain | The final pose shows a changed relationship |
| Multiple lives or timelines | D. Give each chapter its own experience of time | Chapters feel different with titles hidden |
| Cooperation | E. Set a limitation, pass a task between partners, show both rewards | Both contributions are visible |

Write the final image first. Identify what the viewer believes at the opening and what changes that belief. Make the first frame readable before the first spoken sentence. Verify claims, label dramatizations and invent fresh characters, props, dialogue and settings.

## Draw a world that can act

1. Make a model sheet with a profile, three-quarter view, an action pose and a contrasting rest pose. Lock proportions, eye height, markings and scale against a recurring prop. Check the silhouette at phone size. Give an animal a plausible spine, shoulder, hip, paw contact and weight shift. Show emotion through ear angle, gaze and stance. For humans, use shoulders, hands and the line of the back.
2. Draw broad matte shapes with slightly irregular contours. Group fur or fabric into directional wedges. Use a base, shadow and limited edge light. Reserve the sharpest detail for the face and the contact point. Favor original layered SVG or transparent painted parts. Reject geometric placeholder art in final shots.
3. Separate distant light and sky, soft landmarks, midground silhouettes, the ground and contact shadows, actors, and optional foreground occlusion. Establish one light direction. Use a restrained accent for the causal object. Carry it into the payoff. Redraw shadow length and sky together when time changes.
4. Compose for the requested aspect ratio. In portrait, stack gaze, action and consequence vertically with negative space for captions. In landscape, reblock the distance between actors. Keep the face and decisive gesture clear of player controls.

## Animate a decision

- Plan each shot with time range, spoken cue, viewer question, framing, pose in/out, planted points, set change, audio cue and cut reason. Block a silent animatic before polishing.
- Let the eyes lead, the head follow and the weight settle. Pin the supporting foot or paw. Draw separate extremes for large turns and foreshortening. Animate joints and local shapes. Avoid sliding a single flat drawing around the frame.
- At 30 fps, try a 6-frame glance, 10-frame reach, 3-frame contact and 11-frame settle. Scale to project fps and acting intent. These are starting values. On repetition vary effort, delay or outcome. Remove idle movement during a decisive pause.
- Establish space in a wide, move closer for a decision, insert a clue and return to a changed wide. Preserve screen direction and the prop anchor. Use a locked camera during delicate contact. Parallax follows camera translation with nearer layers moving farther. Cut on a cause and let the next image show its effect.
- Time dialogue to recorded cues. Let a listener react before a reply. Use one environmental bed, sparse synchronized sounds and silence where a reaction deserves room. Place short, bold, high-contrast phrases in stable negative space. Emphasize a pivotal word sparingly. Supply complete accessible captions separately where needed.

## 2D Keyframed Cutout & Puppet Motion (Non-3D)

Use this fast, expressive 2D cutout workflow whenever a story calls for snappy illustrated/collage character acting **without 3D meshes** (see [2d-cutout-keyframe-study-13](../../../docs/references/2d-cutout-keyframe-study-13/README.md)):

1. **Layered 2.5D Depth Stack**: Place a Gaussian-blurred painted or photographic backdrop behind midground context silhouettes, then keep hero foreground cutouts razor-sharp with unified grounded contact shadows. Optional blurred over-the-shoulder foreground shapes add instant depth.
   - **Ignore live-action narrators / hosts**: Never composite a real-life human presenter or "hoodie guy" cutout into 2D animations. Keep the frame 100% pure 2D story world, actors, and props.
   - **Forced perspective & natural framing**: Pair oversized foreground elements (nests, cave rocks, doorways, rear-facing guards) with smaller blurred midground silhouettes to build dramatic scale without 3D.
2. **Rigid 2D Keyframe Choreography**: Drive every cutout strictly with deterministic `useCurrentFrame()` transforms (`translate(x, y)`, `rotate(deg)`, `scale(s)`, `opacity`). Use snappy `6–12` frame edge slides and bottom pop-ins (e.g., flying subject crossing upper sky while ground actors slide up below).
3. **Parented Prop Attachment & Transport**: When one object picks up or carries another, animate the prop onto the host pivot, then nest both inside one parented `<g>` / container transform so they travel together cleanly.
4. **Discrete Expression, Hand & Prop Swaps**: Hold the character body steady and swap flat 2D eyes, eyebrows, mouths, teardrops, raised hands (e.g., blocking palm), band-aids, or defeat poses (`'X'` eyes) directly on the spoken trigger word.
   - **Duplicated crowds with varied faces**: Reuse one body/creature cutout across schools (`25+` fish) or squads (`4+` guards), differentiating humans with distinct swapped 2D cartoon face masks, beards, and expressions.
   - **Action pose swaps & diegetic FX**: Swap cleanly between resting/snarling jaws, perched/gliding profiles, and pushing/falling rotated cutouts. Layer subtle ground dust puffs, chains, or weathered in-world painted wooden signs directly in the scene.
5. **Viewpoint Hard Cuts (`1.5–3s` Shorts Cadence)**: Favor crisp hard cuts between wide front setup, side burrow/soil cross-section, over-the-shoulder dialogue, and underwater/interior cutaways over slow crossfades. Always use original Edit Terminal artwork and verify facts.

## Widescreen 2D Panoramas & Institutional Scenarios

For long-form `16:9` historical beats (see [doc-mixed-media-scenarios-15](../../../docs/references/doc-mixed-media-scenarios-15/README.md)):

- **Horizontal reveal pan**: Pan slowly across a wide layered painted 2D streetscape/panorama to reveal a foreground witness framed under an arch or doorway with zero cut (`10`→`12`). Use framing/motion principles only; avoid gratuitous gore or extremist emblems in original productions unless historically essential and context-appropriate.
- **Institutional board scenario**: Animate live numbers and directional arrows on an in-world chalkboard or trading ledger while a secondary clerk updates entries and foreground actors react with contrasting emotions against silhouette gallery crowds (`11`).

## Build and prove it

Use existing scene and rig capabilities where they fit. For bespoke anatomy make a scene-local React/SVG component. Drive pose, camera and effects from Remotion frame and fps with deterministic interpolation. Keep the shot plan separate from validated engine fields. These directions add no runtime preset.

**Original 12-second rehearsal, 30 fps.** A lighthouse keeper shields a tiny flame (frames 0–74). A draft lifts the coat and pushes the flame sideways (75–149). The keeper notices a distant answering light and lowers a hand (150–239). Return to the opening framing with two lights visible through the window (240–359). Keep the camera still across the hand reveal. Make the flame response lag the coat. Reuse the window silhouette throughout.

Review the opening, anticipation, contact, release and final frame at phone size. Scrub both sides of cuts for pops, sliding feet, broken joints and caption collisions. Watch muted to verify causality, then listen without pictures to check clarity. Render a short preview through [production](../edit-terminal-production/SKILL.md). Report the chosen structure, evidence used, timing, preview path, actual checks and unresolved issues.

## Shot continuity

Use negative space to show a changed relationship. Establish a shared gesture, repeat the composition with an empty side and cut along the remaining character’s gaze. For threat, establish relative size before switching viewpoints. Test with captions hidden.
