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

## References

- See [Easing and Timing Reference](./references/easing-and-timing.md) for curve presets, spring configs, and 30 FPS frame budgets.
- Remotion docs: https://www.remotion.dev/docs/animating-properties

## Validation

- Verify `durationInFrames` sums exactly to the target duration after subtracting transition overlaps.
- Inspect keyframe stills at entry, mid-motion, and settled states (`npx remotion still <Comp> out/check.png --frame=<N>`).
