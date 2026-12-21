# GeoStudio Creative Standards, Motion Rules & Ban List

These standards govern **every** Edit Terminal production — maps, motion graphics, 2D storytelling, character maps, B-roll, and documentaries. See the visual field guide and 18-frame + 4-video study in [motion-design-standards](../../../../docs/references/motion-design-standards/README.md).

---

## The Five Non-Negotiable Rules

1. **Composition before animation** — A beautiful static frame comes first. Design and inspect representative still frames before animating; if a still looks weak, cluttered, or generic, redesign it before writing motion code.
2. **Motion must have a purpose** — Every movement reveals information, directs attention, establishes scale, explains a relationship, or carries emotion. Never animate simply because you can.
3. **Transitions must connect ideas** — Not merely demonstrate effects. Use match cuts, shape/border/river continuity, foreground occlusion, mask reveals, continuous camera moves, scale/perspective shifts, motivated hard cuts, and sound-led transitions. Do not fade everything to black.
4. **Typography is part of the artwork** — Not an afterthought slapped above the video. Pair bold display type (e.g., Inter Tight, Manrope) with selective editorial serif contrast; integrate type *behind* mountains, subjects, or horizons with intentional kerning, short phrases, and selective keyword emphasis.
5. **Consistency over complexity** — A simple, beautifully directed scene beats a complicated, ugly one.

---

## Role-Specific Easing & Weight (Never One Universal Default)

Objects move according to their physical weight and narrative role (see [`02-animation-timeline-curves.png`](../../../../docs/references/motion-design-standards/02-animation-timeline-curves.png)):

- **Map cameras & spatial pans** → controlled ease-in-out (`Easing.inOut(Easing.cubic)`) so the lens accelerates, travels, and settles naturally.
- **Text, UI & fast kinetic hits** → crisp ease-out (`Easing.bezier(0.22, 1, 0.36, 1)`) for immediate readability and confident braking.
- **Playful characters & reactive props** → restrained overshoot (never bouncy rubber on serious documentary elements).
- **Linear movement** → reserved strictly for subjects that physically require constant speed.

---

## Multi-Gear Pacing & Fast-Cut Kinetic Motion Graphics

Create contrast between fast bursts and breathing room — never one flat speed:

- **Fast-cut kinetic bursts (`0.3–1.2s` / `9–36` frames at 30 fps)**: Use dense frame-by-frame kinetic motion graphics, hard ease-out slams, `2–4` frame overshoot pops, tilted cards, metric comparisons, and full-frame knockout word wipes for energetic hooks, rapid proof sequences, and tech/economic bursts.
- **Documentary rhythm (`2–3s` meaningful visual developments)**: Adapt cadence to the spoken narration. Give major reveals, maps, and statistics enough hold time to register.
- **Curiosity gaps & exact narration**: Reveal punchlines and conclusions only when the narration reaches them. Preserve supplied narration verbatim unless asked to revise it.

---

## Hard Ban List (Never Use as Defaults)

- PowerPoint-style or generic Canva-style layouts.
- Dashboard-like video layouts, excessive cards, and rectangular information boxes.
- Tiny fonts, unreadable labels, and walls of text / paragraphs.
- Generic floating text and text covering the main focal subject.
- Cheap gradients, shiny neon colors, and random glowing outlines.
- Unnecessary particles, excessive lens flares, and fake 3D effects.
- Repetitive zoom transitions and constant camera shaking.
- Excessive bouncing / elastic motion and linear robotic animation.
- Random object rotation, everything entering from the bottom, and every scene fading in/out.
- Flat lifeless illustrations, cheap geometric placeholder characters, inconsistent illustration styles, and low-resolution assets.
- Empty compositions with tiny subjects, overcrowded compositions with no focal point, and excessive darkness.
- Generic progress bars, unnecessary UI chrome, unmotivated motion, repeated camera angles, and effects used to hide weak composition.
- Making a video look like an animated website or prioritizing technical complexity over visual communication.

---

## Five High-Craft Motion Languages (Study Reference)

Select 1–2 complementary languages per video rather than cramming all five into one cut (full breakdown in [motion-design-standards](../../../../docs/references/motion-design-standards/README.md)):

1. **Minimalist Editorial & Daylight** (`05`, `06`, `08`, `09`) — light serif + bold geometric sans, ghosted display type, soft diagonal daylight shadows, dot-matrix halftones, color B-roll over muted sub-clips.
2. **Tactile Torn-Paper Collage** (`07`) — crumpled paper base, white-rimmed B&W cutouts, warm highlighter swipes, hand-drawn dashed underlines.
3. **Brand Poster Type-Behind-Subject** (`10`–`13`) — rich flat poster palette, single diagonal ribbon, giant condensed display word tucked *behind* the hero silhouette.
4. **Dark Luxury 3D / Macro Studio** (`14`–`17`, `pin.it/5EZq0RVdr`) — deep obsidian/crimson backdrops, rim lighting, subtle floor reflections, glass refraction, silky macro push-ins, foreground parallax.
5. **Z-Space DOF, Spatial Canvas & Hyper-Kinetic Montage** (`18`, `pin.it/6OEMvEb4A`, `pin.it/7EiMuKREi`, `DgrNN8aPHGM`) — shallow DOF blur across Z-depth planes, cut-free dotted-grid camera pans with marker wipes & spotlight lenses, and dense fast-cut kinetic bursts.
