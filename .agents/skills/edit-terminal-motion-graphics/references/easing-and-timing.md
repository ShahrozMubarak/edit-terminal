# Easing, Spring & Timeline Timing Reference

## Approved Documentary Curves (Remotion `Easing`)

| Use Case | Curve | Notes |
| --- | --- | --- |
| Title & Lower-Third Entrance | `Easing.bezier(0.22, 1, 0.36, 1)` | Fast settle, zero bounce |
| Snappy Kinetic UI / Slam / Whip | `Easing.bezier(0.16, 1, 0.3, 1)` / `Easing.out(Easing.exp)` | Explosive launch, long smooth brake (anti-slow motion) |
| Map Camera Pan & Zoom | `Easing.inOut(Easing.cubic)` | Smooth start and brake |
| Route / Border Stroke Draw | `Easing.inOut(Easing.quad)` | Steady visual tracing |
| Exit / Fade Out | `Easing.in(Easing.cubic)` | Clean departure |

## Approved Spring Configs (`spring({ frame, fps, config })`)

- **Crisp UI Card / Badge**: `{ damping: 200, stiffness: 160, mass: 0.9 }`
- **Character Gesture / Head Tilt**: `{ damping: 26, stiffness: 140, mass: 0.8 }`
- **Heavy Map Focus Shift**: `{ damping: 200, stiffness: 90, mass: 1.2 }`

## Role-Specific Easing & Same-Timestamp Comparison

Never force one curve everywhere (see [`02-animation-timeline-curves.png`](../../../../docs/references/motion-design-standards/02-animation-timeline-curves.png) at `0.90 / 2.00s`):

- **Linear (`45%` distance)**: constant, mechanical speed — use strictly when the subject physically requires constant velocity.
- **Ease-out (`83%` distance)**: fast arrival, clean brake — preferred for text reveals, UI cards, and crisp kinetic hits.
- **Ease-in-out (`36%` distance)**: smooth start, momentum, and settle — preferred starting point for cinematic map cameras and spatial pans.
- **Overshoot (`107%` distance)**: brief pass-through and settle — use restrained overshoot for playful characters or expressive pops, never as a default on serious documentary elements.

## 30 FPS Pacing Guidelines

- **Micro UI / cursor / pill beat**: `6`–`15` frames (`0.2–0.5 s`) with `30–50%` overlap into the next move.
- **Fast-cut kinetic burst**: `9`–`36` frames (`0.3–1.2 s`) per micro-beat for energetic motion-graphics hooks, dense frame-by-frame proof sequences, and match-cut montages (`2–4` frame overshoot pops where appropriate).
- **Peak-velocity whip-blur wipe**: `3`–`5` frames hiding hard cuts between distinct screens or 3D tiles.
- **Stagger interval**: `2`–`3` frames (`66–100 ms`) between related labels or list items.
- **Title card hold**: minimum `60` frames (`2.0 s`) readable after settle.
- **Transition duration**: `8`–`18` frames (`0.27–0.6 s`) — tighter for fast kinetic match cuts, longer for smooth documentary handoffs.
- **Camera move duration**: `60`–`120` frames (`2.0–4.0 s`) to preserve spatial orientation and avoid motion sickness on 1080p screens.
