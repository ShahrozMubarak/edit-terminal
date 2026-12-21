---
name: edit-terminal-character-maps
description: Combine animated editorial characters, historical leaders, original PNG pose sheets and rigged actors with geographically accurate animated maps, territory changes, dialogue, routes and map-to-character transitions.
---

# Stage characters on animated geography

Use this guide when a human or personified character and a map must share a shot or act together in a sequence. It is a distinct composite directing task, not a replacement for either the maps or characters skill. Start with the story's geographic question and one human action that makes the answer easier to understand. Use original character art and compositions, anchored inside one continuous living map world following [edit-terminal-maps](../edit-terminal-maps/SKILL.md).

## Choose a scene pattern

| Pattern | Direction |
| --- | --- |
| Leader introduces a nation | Establish its verified historical territory, ease the camera to its region, then bring the leader's original transparent portrait or full-body pose up from a stable anchor. Hold a readable name if needed. |
| Two leaders debate or negotiate | Frame both countries or a shared border, place each leader on its own side, direct gaze toward the other, alternate speaking and reaction poses, and show the geographic consequence only after the relevant cue. |
| Journey or migration | Use a geographically anchored character or symbolic group moving along a verified historical or illustrative path. Show arrival, then settle or swap to a reaction pose. Distinguish representative people from actual tracked positions. |
| Territory changes | Keep a verified before/after boundary layer; show the character's reaction or a brief gesture as the map changes. Never use a character or flag to imply unsupported ownership. |
| Map to close-up | Preserve the geographic anchor as the camera approaches, then cut or match into a larger actor pose. Return to the saved map pose for the next geographic explanation. |
| Personified territory | In optional comedy, give an original geographic silhouette simple limbs or expressions. Preserve the underlying verified silhouette, and distinguish playful metaphor from actual historical events. |
| Object-led journey | Use a locally anchored character to introduce a single symbolic prop, then hand focus to a route or destination; bring a receiver into the scene only if it adds meaning. |
| Resource economy | Move from island or regional orientation to a representative actor, a verified economic or extraction overlay and a comparison of dated geographic evidence. Never animate the actor as evidence of an unsupported event. |
| Scale or population | Use a small group of symbolic actors next to a verified number or density layer. Never imply the number of drawn figures equals real people without an explicit scale and legend. |
| Magnifying-glass character zoom | Hold a circular lens over the parent map and clip zoomed ground texture + original 2D animated actors inside the lens so comedic or human detail reads without losing geographic orientation. See [map-study-hybrid-2d-14](../../../docs/references/map-study-hybrid-2d-14/README.md). |
| Blueprint sticker-cutout comedy | Move white-rimmed photographic or vector cutouts onto a cobalt blueprint grid (`#0753A4` + subtle grid) and add lightweight 2D animated eyes/props for expressive comedic or comparative beats. |
| Stylized board-game / town border diagram | For micro border quirks too small for ordinary satellite zoom, switch to a clean top-down flat-vector river, winding roads, miniature buildings/cars, flag-topped pawns, and lifted comparison silhouettes. |
| Leader-to-dialogue two-shot | Establish an original 2D leader standing cleanly over a highlighted map (`04`/`06`), then cut straight to a blurred architectural backdrop two-shot with opposing gaze, expressive brows, and at most one concise speech bubble (`05`/`09`). See [doc-mixed-media-scenarios-15](../../../docs/references/doc-mixed-media-scenarios-15/README.md). |
| Angled split-screen phone/remote dialogue | Divide the frame with a crisp jagged white line linking two distant characters speaking on phones (e.g., island vs. capital) plus one concise rounded speech bubble (`07`). See [doc-mixed-media-scenarios-15](../../../docs/references/doc-mixed-media-scenarios-15/README.md). |
| Personified countries & institutions talking | Stage flag-filled verified silhouettes with simple eyes and stick limbs alongside personified buildings (e.g., banks) and tangible economic props (money bags, bullion, crates) plus a top-left year progress bar on a flat world-map stage (`14`/`15`). |
| Economic crisis overlay | Layer illustrated institutional icons (e.g., cracking/falling bank buildings) and jagged downward red crash arrows over crimson-highlighted affected nations with a top-left year progress bar (`13`). |

## Visual style and assets

- Prefer the user's original hand-drawn leader art and transparent PNG/WebP pose sheets; use consistent ink lines, expressive silhouettes, readable faces, era-appropriate clothes and coherent palette. Do not reproduce another creator's character designs, sequences, frames or audio.
- Use one character visual system per sequence. For reusable rigs, read [character rigging and direction](../edit-terminal-characters/SKILL.md). For original human portraits, use a consistent set of front, three-quarter, profile, speaking, pointing and reaction poses with matching proportions and a stable foot or bust pivot. Do not mirror asymmetric outfits or insignia blindly.
- Keep the terrain cinematic and recognizable. Follow [map production rules](../edit-terminal-maps/SKILL.md) and [overlay patterns](../edit-terminal-maps/references/map-overlays.md). Characters are the focus only when the spoken line is about them. When geography becomes the focus, reduce, reposition or remove the actor rather than covering the map.
- Use matte colors, selective soft contact shadows, deliberate depth and large minimal labels. No floating dashboard cards, tiny headings, huge glow, excessive flags, unnecessary speech bubbles or generic clipart. A face or hand gesture should be legible at phone size. In portrait, reserve actual subtitle and player control safe zones.
- Use short reaction poses and original comic beats only when appropriate to the subject. Do not trivialize suffering, fabricate speech, depict speculation as evidence or assign unsupported emotions to real people. Clearly label dramatizations, invented dialogue and symbolic illustrations. No exaggerated ethnic stereotypes. Verify dates, identities, boundary history, captions and quotes. Use [media licensing](../edit-terminal-broll-and-clips/references/licensing.md) and record asset provenance.

## Map/character coordinate contract

Use the same local geography, projection and camera evaluator as the map. The existing engines do not yet expose a dedicated hybrid scene type; compose a scene-specific synchronized overlay or adapter rather than passing invented props. For pose sheets inspect [EditorialCharacterStage](../../../src/components/cinematic/EditorialCharacterStage.tsx); for rigged actors use [CartoonScene](../../../src/components/cartoon/CartoonScene.tsx). For the map inspect [CinematicMapV2](../../../src/components/map/v2/CinematicMapV2.tsx). Read [map overlay anchoring](../edit-terminal-maps/references/map-overlays.md) for the existing screenAnchor example and portrait transform.

Record actor ID, asset and pose cues, start/end frames, verified longitude/latitude or named symbolic region, anchoring mode, optional route and size limits. Choose one anchoring mode explicitly:

- Ground-locked: actor's foot or base is registered to a projected map point; position follows pan, zoom, rotation and shake. Keep the terrain footprint true; shadow is attached to the actor's base. Decide whether the actor scales with map or has a clamped screen size.
- Anchored billboard: project the point through the same camera on every frame, render upright in screen coordinates and optionally connect an offset actor with a short leader. A stable screen height prevents a large zoom from filling the frame with the actor.
- Editorial inset: actor sits in a screen-space region, not at a claimed exact location; a leader or label can associate the actor with a region. Never clamp an off-screen geographic anchor to a false location.

Never apply the camera twice. For a regional raster or 2.5D tilt, use the actual world-to-screen transformation for that layer. Globe actors must respect horizon visibility. Reframe rather than distort or collide. Hide unresolved or off-screen anchors. Treat actor size as illustrative, not geographic scale. Draw terrain and historical masks first, routes and geographic highlights next, contact shadows and actors above them, then necessary place labels, captions and source credits. Recompute leader endpoints during motion.

The existing pose-stage component positions actors by startX, optional endX and y from scene-local frames. Those values alone are not geographic coordinates. A custom parent or adapter can compute projected positions each frame and supply the resulting screen x/y; disable its internal screen-space travel when already moving the anchor. Check the component's own translation/scale and shadow transforms so acting does not cause accidental anchor drift. Use rigged actor foot anchors for walking; for pose sheets choose coordinated walking poses with displacement tied to the route. Never simulate actual journeys without appropriate sourcing.

## Cue timing and acting

- Mark narration, geographic reveal, actor entrance, action, reaction, exit and next camera pose in the shot plan. Establish the place first, introduce the actor on its cue, direct gaze and pose, reveal the geographic consequence, then hold or clear the actor. Use one dominant movement at a time.
- At 30 fps, a starting recipe is an 8–12-frame eased entrance, 12–24-frame readable gesture, a short reaction hold and 6–10-frame exit. Retiming must follow narration and comprehension. Introduce a meaningful visual change approximately every 2–3 seconds in fast Shorts, without constant motion just to fill time.
- Use deterministic idle breathing, blinks, head nods, pointing, weight shift and expressions. Alternate speaking and listening; mouths close during silence. Avoid stiff, universal bouncing, random expressions or simultaneous competing gestures. Use lateral movement only when motivated by the geographic story. Keep body position stable through pose swaps.
- For a transition, move the map or actor in a deliberate order rather than moving both independently. Match movement direction and visual scale across shots; a cut to a larger character is often more readable than zooming a tiny actor beyond the asset resolution.

## Worked original shot plan (12 seconds, 30 fps)

Illustrative fictional diplomacy, not a historical claim. Substitute verified locations and facts for a real episode.

| Frames | Geographic layer | Character layer |
| --- | --- | --- |
| 0–72 | Establish two neighboring regions and a shared feature | None until the geography is legible |
| 72–144 | Hold framing; highlight the first region | Leader A appears, looks toward B, gestures once |
| 144–216 | Reveal the second region without losing the first | A settles; B enters, reacts and responds |
| 216–288 | Reveal a verified agreement, connection or changed boundary | Both actors settle; reduce their prominence |
| 288–360 | Hold the geographic result, then ease into the next shot | Clear the actors and leave the final map readable |

## Reference-driven hybrid choreography

- Object-transfer sequence: orient, introduce the carrier or giver, reveal the object, follow one route with a stable anchor, reveal the receiver or destination, then remove the prop before the next geographic point. The object can be held by a pose sheet or an independent anchored cutout; match the hand pivot through swaps. Do not imply a literal journey or meeting without evidence.
- Political-transfer sequence: date and territory first, introduce one actor per side at a readable scale, alternate an action and response rather than simultaneous acting, then retire the characters and show accurate before/after masks in one registered view. Use symbolic actions instead of invented quotes or unsupported negotiations.
- Island-economy sequence: establish global scale, zoom to the region, identify the resource through a verified map layer, introduce one representative person or original object to humanize the economic story, then compare dated evidence of the consequences. Do not replace data with character expressions or illustrative icons.
- For vertical shorts, reserve the viewport edges and subtitle zone, keep faces and relevant map features visible during motion, and never shrink type to accommodate a crowded two-character composition. Prefer a cut to a separate close-up when both leaders will not fit.

## Acceptance check

Watch the entire preview on mute and at normal speed, then inspect at phone size. Test first frame, every pose change, maximum camera zoom, mid-pan, arrival and exit. Confirm stable foot anchors, consistent asset scale and facing, believable easing, no double camera transforms, no label/subtitle collision, valid geographic and historical facts, and licensed/owned original character assets. Verify a repeat render reproduces the same frames. If implementing reusable engine code, add projection and timing tests plus a short combined-scene showcase; otherwise keep the work scene-local. Follow [production review](../edit-terminal-production/SKILL.md) before export.

## Cross-skill visual reference workflow

Use the [cross-skill reference routing](../../../docs/references/reference-routing.md) for actor, prop, map and reaction reference selection. Transfer anchor, gesture and reveal principles, not specific artwork. Pair a chosen board with a short pose/action cue list and verify the map remains understandable without the actors.

## Shot continuity

When a symbolic actor leaves a map, project its anchor into screen space at the cut. Preserve its facing and silhouette in the insert. Return to geographic coordinates with a changed pose. Check for drift on a moving camera.
