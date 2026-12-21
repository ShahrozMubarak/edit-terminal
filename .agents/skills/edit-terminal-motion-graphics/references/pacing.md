# Fast Pacing & Motivated Camera Choreography

1. **Multi-Gear Rhythm** — Contrast fast and slow moments instead of one flat tempo. Use **fast-cut kinetic bursts (`0.3–1.2s` / `9–36` frames at 30 fps)** with dense visual developments for energetic hooks and motion-graphics explainers, **2–3s beats** for documentary explanations, and deliberate quiet holds for major reveals. Preserve curiosity gaps and never reveal the payoff before narration reaches it.
2. **Camera** — Treat the camera like a physical lens: push-ins, pullbacks, tracking, foreground reveals, orbital movement, and 3-plane parallax (`Background — slow`, `Midground — medium`, `Foreground — fast`). Hold steady while a precise label lands.
3. **Timing & Transitions** — Transitions must connect ideas (match cuts, shape/border continuity, foreground occlusion, mask reveals, continuous camera moves, sound-led cuts) rather than fading everything to black. At 30 fps, try `6–10` frames for feedback, `8–12` frames for fast match cuts, and `12–18` frames for documentary handoffs. Scale frame counts with the composition fps. Ease out with `Easing.bezier(0.22, 1, 0.36, 1)`.
4. **Cinematic accent** — Reserve a 1–1.5 second push or subtle foreground parallax for the main reveal. Allow a quiet reading beat before the next cut. Match the narration.
5. **Example** — Open on a product detail. Snap a word into alignment with its edge, follow that edge into the full product, then slow the camera as the benefit appears in open space. Use a separate title only if it adds meaning.

## Anti-Slow Motion Checklist (Kinetic UI, Ads & High-Energy Bursts)

Codified from the 5-reel category-indexed study [motion-graphics-kinetic-study/INDEX.md](../../../../docs/references/motion-graphics-kinetic-study/INDEX.md) (**load only the 1–2 matching subfolders, never all 30 frames**):

- **Zero dead holds (`30–50%` overlapping action)**: Start the next push, scroll, or state morph before the previous element fully settles.
- **Compressed frame budgets (`30 fps`)**: `6–15f` (`0.2–0.5s`) micro UI snaps (cursor, pill, wheel tick, line pop); `15–27f` (`0.5–0.9s`) core kinetic beat; `3–5f` peak-velocity whip-blur wiping across hard cuts.
- **Polarity flips & momentum wipes**: Alternate high-contrast fields (`dark ↔ light ↔ accent`), rack-focus blur-to-sharp primers, crosshair portal Z-pushes into organic luma mattes, and radial sphere wipes instead of slow fades.
- **Anchor-object & container morphs**: Keep one persistent dot/orb/container morphing across states (`bar → button → pill → card`), adding a short Z-pullback rebound right before the payoff card punches forward.
- **Break rigid flatness**: Tilt UI planes subtly in 3D perspective (`rotateX`/`rotateY`) and stagger word/character light-up sweeps so even short holds stay alive.

---

## Solid Color Discipline & Selective Restraint
- **Solid Colors First (No Cheap Neon)**: Never copy dark neon corner glows from SaaS/fintech templates. Restyle node graphs, causal cards, and UI morphs in **clean solid colors** (matte slate, warm ivory, solid crimson/gold/cobalt/emerald); reserve subtle glow strictly for rare focal highlights or map borders.
- **Selective Arrangement ("Don't Use All in All Places")**: Never cram every visual style into one video. Treat the style board (`ref-01`–`ref-36`) as a curated menu and select only the 2–3 complementary styles that best serve a given story.

---

## Concise, Pointed Typography

- **Zero Small Text or Blog Paragraphs**: Never clutter frames with small explanatory paragraphs or multi-card dashboards.
- **At-the-Point Copy**: Use either:
  - Bold geometric sans pill badges (`IRAN`, `U.A.E.`, `8 SEPT 1939`, `3000 BUNCHES`),
  - Massive extruded-shadow impact numbers (`100X`, `107,826 KPH`, `1 MILLION DEGREES`), or
  - Clean minimal labels (`Fiber Bending`, `Optical Splitting`, `~11 YR`).
- **Mobile Legibility**: Every label and focal subject must read immediately on a phone screen.
