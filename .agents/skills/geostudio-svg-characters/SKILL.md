---
name: geostudio-svg-characters
description: >-
  Guides original modular 2D SVG cutout character design, rigging, pivot
  hierarchy, facial expressions, deterministic talk/walk/gesture cycles, and
  historical scene props for Remotion. Activate when creating or animating
  characters, crowds, vehicles, or historical cutout scenes.
---

# GeoStudio 2D SVG Cutout Characters & Rigging

Use this skill to create original, reusable, geometric documentary characters inspired by clean cutout animation without copying proprietary creator artwork.

## Design & Rigging Standards

1. **Original Modular SVG**: Author clean vector components (`<g>` groups) with explicit `transformOrigin` / SVG `transform="translate(x y) rotate(deg)"` pivots at neck, shoulder, elbow, and hip joints.
2. **Parametric Props**: Every character component should accept:
   - `expression`: `'neutral' | 'speaking' | 'analytical' | 'concerned'`
   - `pose`: `'idle' | 'explaining' | 'pointing'`
   - `outfitColor`, `tieColor`, `accentColor`, `glasses` (boolean), and optional `prop` (`'clipboard' | 'briefcase' | 'scroll'`).
   - `frame` and `fps` for deterministic motion.
3. **Deterministic Cycles**:
   - **Blinking**: Brief `4`-frame eye closure every ~`90` frames using modulo arithmetic (`frame % 96 >= 90`).
   - **Speaking**: Smooth sinusoidal / interpolated mouth aperture (`Math.abs(Math.sin(frame * 0.45))`) only when `expression === 'speaking'`.
   - **Breathing & Gesture**: Subtle `1.5–2.5 px` torso rise and `4–8°` forearm rotation driven by `Math.sin(frame * 0.08)` or Remotion `spring()`.
4. **Cutout Aesthetic**: Use flat shaded fills from the GeoStudio palette (`#101F33` suit, `#E5B75B` accent, `#F1F5F9` shirt, subtle `2px` crisp strokes) so characters integrate cohesively on map and dark slate backdrops.
5. **No External Unlicensed Sprites**: Never trace or copy copyrighted character art. Prefer clean inline TSX SVG components or verified local transparent PNGs logged in `assets/registry.json`.

## References

- See [Character Rig Anatomy](./references/rig-anatomy.md) for joint hierarchy, viewBox coordinate conventions, and crowd instancing rules.

## Validation

- Render character stills across all expression states (`neutral`, `speaking`, `analytical`) and check that limb rotations stay attached at shoulder/elbow pivots with no gaps.
