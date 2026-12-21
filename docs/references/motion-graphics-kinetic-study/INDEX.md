# Kinetic Motion Graphics Study — Selective Index (`30` Frames, `5` Reels)

> **MANDATORY SELECTIVE-LOOKUP RULE:** **Never** read or load all 30 screenshots when creating a video. Read this table first, pick **only the 1–2 subfolder(s)** that match the current shot's job, and open **at most 2–4 specific frames** before designing your motion.
>
> **Study-Only Notice:** These 30 frames cropped from 5 Instagram Reels teach **velocity, easing, overlapping action, polarity flips, and transition mechanics only**. Never copy third-party brands, logos, colors, or exact layouts into Edit Terminal exports.

---

## 1. Fast Category Lookup Table

| If your prompt / shot needs… | Open ONLY this subfolder | Beat Speed (`30 fps`) | Signature Motion & Transition Mechanics | Top 2–3 Frames to Open |
| --- | --- | --- | --- | --- |
| **SaaS / app UI showcase, card lists, interactive filters, brand hook** | [`01-saas-ui-momentum/`](01-saas-ui-momentum/) (`Daa43CqoE_o`) | `0.5–0.9s` (`15–27f`) | Steep exponential ease-out Z-scale impulses, rounded-pill outline Z-wipe, slightly tilted pills breaking grid stiffness, continuous vertical scroll momentum, character-level light-up sweep. | `02-pill-outline-z-wipe.jpg`, `04-scrolling-cards-tilted-pill.jpg`, `06-character-sweep-payoff.jpg` |
| **Live-action + UI prompt bar, SFX-synced cuts, dramatic reveal wipes** | [`02-portal-luma-sfx-transitions/`](02-portal-luma-sfx-transitions/) (`DbadgEVOkjs`) | `0.35–0.7s` (`11–21f`) | Rack-focus blur-to-sharp primer, crosshair-framed tunnel Z-push portal, organic turbulent/ink luma-matte dissolve (no straight linear wipes), transient-synced audio hits. | `02-prompt-pill-sharp-reveal.jpg`, `03-crosshair-portal-z-push.jpg`, `04-organic-luma-matte-wipe.jpg` |
| **Punchy kinetic typography, voice/audio beats, high-contrast hook** | [`03-kinetic-type-anchor-morphs/`](03-kinetic-type-anchor-morphs/) (`DhJQ7SluHDH`) | `0.4–0.8s` (`12–24f`) | Single anchor sphere morphing across scenes (period → letter `"o"` → orb → radial wipe trigger), polarity flips (`#000` ↔ `#FFF` ↔ accent), stretched contour echo smear, sans + italic serif emotion pairing. | `02-letter-contour-echo-smear.jpg`, `04-radial-sphere-wipe-serif.jpg`, `05-polarity-flip-bold-callout.jpg` |
| **3D tilted charts, dashboards, multi-item picker, code/data reveal** | [`04-3d-dashboard-whip-blur/`](04-3d-dashboard-whip-blur/) (`DhGZ1-bKsMM`) | `1.2–2.0s` macro / `0.25–0.5s` micro (`8–15f`) | Perspective-tilted X/Y UI planes, glowing cursor-motivated zoom cuts, vertical 3D-faded slot-machine wheel, `3–5f` diagonal whip-blur wipe across dense 3D tiles hiding hard cuts. | `02-3d-tilted-chart-pills.jpg`, `03-3d-slot-wheel-brand-copy.jpg`, `05-diagonal-whip-blur-wipe.jpg` |
| **Glassmorphic product card, prompt→loader→result flow, particle intro** | [`05-glassmorphic-container-morph/`](05-glassmorphic-container-morph/) (`DhMqBShufXH`) | `0.45–0.9s` (`14–27f`) | Overlapping action (zero dead holds), particle vortex imploding into input bar rim light, single-container shape morph (`input` → `CTA` → `loader` → `summary card`), Z-rebound pop-in, specular border sweep. | `03-3d-particle-vortex.jpg`, `05-upload-cta-container-morph.jpg`, `06-z-rebound-glass-summary-card.jpg` |

---

## 2. Why These Motions Never Feel Slow (5-Reel Cheat Sheet)

1. **Zero Dead Holds via Overlapping Action**: Start the next move `30–50%` *before* the previous element finishes settling (e.g., camera pushes in while words light up; particle vortex collapses straight into the input bar).
2. **Steep Exponential Ease-Out**: Use `Easing.bezier(0.16, 1, 0.3, 1)` or `Easing.out(Easing.exp)` so elements launch fast on frame `0` and glide cleanly to rest — avoid sluggish symmetrical curves for UI and kinetic text.
3. **High-Contrast Polarity Flips**: Instant `black ↔ white ↔ saturated accent` swaps on `0.4–0.8s` beats reset visual energy instantaneously without heavy multi-second slides.
4. **Hiding Hard Cuts Inside Peak Velocity**: `3–5` frame diagonal whip-blur streaks (`04`), expanding pill/sphere radial wipes (`01`, `03`), or organic ink/luma-matte dissolves (`02`) make fast cuts feel liquid and continuous.
5. **Anchor-Object & Container Continuity**: Carry one persistent sphere, cursor, or rounded-rectangle container across states (`input bar → button → pill → result card`) with a brief Z-pullback rebound right before the payoff punches forward (`05`).
