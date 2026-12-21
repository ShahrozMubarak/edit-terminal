---
name: edit-terminal-characters
description: Create original SVG or PNG characters, rig cutouts, direct expressions, poses and lip sync, animate crowds, props, vehicles and cartoon environments.
---

# Build and direct a character

1. Specify silhouette, proportions, outfit, facing, emotional change and one readable action. Use [acting and pose direction](references/acting.md) for editorial poses, reactions and optional comedy.
2. Use the existing [cartoon engine](../../../docs/CARTOON_ENGINE.md) for a reusable actor. Check [rig anatomy](references/rig-anatomy.md) and [SVG rigging](references/rigging.md) for pivots, layer order and cycles. Keep a stable ground anchor when swapping poses.
3. Stage the action in [CartoonScene](../../../src/components/cartoon/CartoonScene.tsx) or use [EditorialCharacterStage](../../../src/components/cinematic/EditorialCharacterStage.tsx) for a pose sheet. Lead with gaze, then change weight, gesture and settle. Tie the mouth to dialogue and let it close in silence.
4. Inspect mirrored poses, elbow and shoulder joins, foot contact, overlapping props, legibility at phone scale and the transition back to idle. Space out repeated crowd actions deterministically.

## Cross-skill visual reference workflow

For each new actor set, use the [cross-skill reference routing](../../../docs/references/reference-routing.md) to choose a pose or reaction reference, then draw original, consistent silhouettes and outfit details. For a map sequence, hand off the actor pivot, crop and cues to the character-map skill. Study only the named frames, not all archived artwork; verify continuity through pose changes.

## Illustrated narrative scenes

Use [cinematic 2D storytelling](../edit-terminal-2d-storytelling/SKILL.md) for sustained character acting, animal stories, layered environments and visual payoffs. Choose a story structure before animating individual poses.

## Shot continuity

Parent expressive marks to local head anchors. Keep the eyes readable when the body scales down. Animate the gaze before the torso and place foreground masks above the actor at contact edges.
