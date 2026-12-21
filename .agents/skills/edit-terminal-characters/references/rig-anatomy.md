# SVG Character Rig Anatomy Reference

## Standard ViewBox (`0 0 320 420`)

- **Anchor `(160, 400)`**: Ground baseline center.
- **Torso Group**: Centered at `x=160, y=240` (jacket, shirt collar, tie/lapel).
- **Neck & Head Pivot `(160, 178)`**: Supports `-6°` to `+6°` expressive tilt; contains hair, ears, eyes (blink scaleY), eyebrows (angled for `analytical` or `concerned`), nose line, and parametric mouth.
- **Left/Right Shoulder Pivots `(112, 206)` & `(208, 206)`**: Upper arm (`46 px`) -> Elbow pivot -> Forearm + Hand (`44 px`) -> Optional prop slot.
- **Crowd Instancing**: Pass a deterministic `seed` index (`0..N`) to vary height scale (`0.92–1.05`), phase offset (`frame + seed * 13`), and muted coat colors while reusing one lightweight SVG component.
