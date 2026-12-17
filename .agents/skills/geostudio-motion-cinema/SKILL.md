---
name: geostudio-motion-cinema
description: >-
  Guides deterministic Remotion video motion, animation principles, easing curves,
  cinematic camera pan/zoom, parallax layering, masks, and @remotion/transitions
  for geopolitical and historical documentaries. Activate when creating or
  refactoring scenes, camera rigs, motion curves, transitions, or timeline
  pacing in GeoStudio.
---

# GeoStudio Motion & Cinematic Camera

Use this skill for all frame-based animation, camera movement, compositing, and scene transitions inside Remotion.

## Core Rules

1. **Deterministic Frame Math Only**: Drive every visual property from `useCurrentFrame()` and `useVideoConfig()`. Never use CSS `transition`, CSS `@keyframes`, `requestAnimationFrame`, `setTimeout`, or `Math.random()`.
2. **Restrained Documentary Motion**: Prefer crisp ease-out and ease-in-out cubic/quartic curves (`Easing.bezier(0.22, 1, 0.36, 1)`, `Easing.inOut(Easing.cubic)`) or critically damped springs (`damping: 200, stiffness: 120, mass: 1`).
3. **Banned Patterns**: Never use bounce/elastic easings, neon glow filters, floating dust particles, or character-by-character typewriter text animations.
4. **Always Clamp**: Pass `{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }` to `interpolate()` unless intentional overshoot is required.

## Standard Primitives

- **Camera Zoom/Pan Wrapper**: Wrap full-bleed map or scene layers in a container whose `transform` is computed around a focal point `(cx, cy)`:
  ```tsx
  const progress = interpolate(frame, [0, 90], [0, 1], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const zoom = interpolate(progress, [0, 1], [1, 2.2]);
  const tx = interpolate(progress, [0, 1], [0, -240]);
  const ty = interpolate(progress, [0, 1], [0, 95]);
  // transform: `translate(${tx}px, ${ty}px) scale(${zoom})` with transformOrigin: 'center center'
  ```
- **Parallax Layers**: Separate background (`0.3x` camera shift), midground (`1.0x`), and foreground HUD/captions (`0x` pinned to 1080p title-safe frame).
- **Transitions**: Use `@remotion/transitions` `<TransitionSeries>` with `fade()` or `slide()`. Remember that overlapping transitions subtract from total duration (`total = sum(sequences) - sum(transitions)`).

## Weighted Motion Physics & 2D Character Acting (`src/cinematic/motionPhysics.ts`)

Learned from the AiTELLY Hormuz tactical breakdown and Edit Terminal's 2D caricature pose sheets:

1. **Mass-Differentiated Inertia (`evaluateWeightedInertia`)**:
   - `'light'` (UI/HUD callouts): Crisp ease-out `Easing.bezier(0.22, 1, 0.36, 1)`.
   - `'medium'` (characters/cards): Balanced `Easing.inOut(Easing.cubic)`.
   - `'heavy'` (ships, terrain, cameras): Weighted slow-in/slow-out `Easing.bezier(0.32, 0, 0.18, 1)`.
   - `'projectile'` (jets, missiles, fast craft): Brisk `Easing.bezier(0.12, 0.88, 0.25, 1)` for speed contrast.
2. **Maritime Wave Coupling (`evaluateMaritimeBob`)**: Sync vessel heave (`yPx`) and roll (`rollDeg`) to procedural ocean state.
3. **Punchy Impact Stamps (`evaluateStampSettle`)**: Scale-down-and-settle (`1.45 -> 0.96 -> 1.0`) for bold tactical or UI callout stamps.
4. **2D Editorial Character Acting (`evaluate2DCharacterActing`, `EditorialCharacterStage.tsx`)**: Drive pose-sheet actors (`idle`, `talk`, `point`, `laugh`, `step`) with subtle breathing, cadence nods, lean-ins, ground shadows, and optional On-Demand Comedy Mode gags (`sweat-drop`, `blush`, `googly-eyes`) so 2D characters never sit frozen.
5. **Problem → Hardware Cutaway → Payoff Rhythm**: Alternate wide spatial context (map/globe) → close-up mechanism cutaway (`tactical-xray-3d`) → dynamic payoff shot every `3–8` seconds with contrasting camera focal lengths.

## References

- See [Easing and Timing Reference](./references/easing-and-timing.md) for curve presets, spring configs, and 30 FPS frame budgets.
- Remotion docs: https://www.remotion.dev/docs/animating-properties

## Validation

- Verify `durationInFrames` sums exactly to the target duration after subtracting transition overlaps.
- Inspect keyframe stills at entry, mid-motion, and settled states (`npx remotion still <Comp> out/check.png --frame=<N>`).
