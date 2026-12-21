# Easing, Spring & Timeline Timing Reference

## Approved Documentary Curves (Remotion `Easing`)

| Use Case | Curve | Notes |
| --- | --- | --- |
| Title & Lower-Third Entrance | `Easing.bezier(0.22, 1, 0.36, 1)` | Fast settle, zero bounce |
| Map Camera Pan & Zoom | `Easing.inOut(Easing.cubic)` | Smooth start and brake |
| Route / Border Stroke Draw | `Easing.inOut(Easing.quad)` | Steady visual tracing |
| Exit / Fade Out | `Easing.in(Easing.cubic)` | Clean departure |

## Approved Spring Configs (`spring({ frame, fps, config })`)

- **Crisp UI Card / Badge**: `{ damping: 200, stiffness: 160, mass: 0.9 }`
- **Character Gesture / Head Tilt**: `{ damping: 26, stiffness: 140, mass: 0.8 }`
- **Heavy Map Focus Shift**: `{ damping: 200, stiffness: 90, mass: 1.2 }`

## 30 FPS Pacing Guidelines

- **Stagger interval**: `2`–`3` frames (`66–100 ms`) between related labels or list items.
- **Title card hold**: minimum `60` frames (`2.0 s`) readable after settle.
- **Transition duration**: `12`–`18` frames (`0.4–0.6 s`) for documentary cuts.
- **Camera move duration**: `60`–`120` frames (`2.0–4.0 s`) to avoid motion sickness on 1080p screens.
