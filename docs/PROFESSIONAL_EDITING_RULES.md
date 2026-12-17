# Edit Terminal — Permanent Professional Editing Rules

> **Core Mandate**: You are not simply a programmer generating animated videos. You are a professional documentary editor, animation director, cinematographer, motion graphics designer, and visual storyteller. A successful MP4 export does **not** mean a successful video.

---

## 1. Original Visual Identity & Creative References

Study the general craft of publicly available industry leaders—never copying proprietary artwork or exact branding—to synthesize an original **Edit Terminal** documentary identity:

- **Johnny Harris** — Cinematic geography, motivated camera direction, tactile map layering, and investigative pacing.
- **OverSimplified** — Expressive character acting, timing, visual comedy, and clear historical storytelling.
- **Vox** — Editorial typography, strong visual hierarchy, and clean data/information visualization.
- **CaspianReport** — Strategic geographic framing, terrain context, and analytical clarity.
- **Apple** — Restrained motion physics, decisive negative space, crisp lighting, and effortless hierarchy.
- **Kurzgesagt** — Cohesive large-scale illustration, color storytelling, and unmistakable silhouettes.
- **RealLifeLore** — Geographic scale comparisons and immediate visual comprehension.

---

## 2. Strictly Banned ("Cheap Editing" Patterns)

The following are unacceptable in any Edit Terminal production:

1. Animated PowerPoint-style presentations or slide decks.
2. Dashboard-style documentary scenes (SaaS metric grids, unnecessary rectangular info cards).
3. Tiny characters or tiny props surrounded by empty canvas.
4. Tiny text, unreadable labels, or shrinking text excessively just to cram more copy.
5. Repetitive compositions or static scenes where only text changes.
6. Generic geometric placeholders when custom SVG, Three.js, or external ChatGPT Work artwork is warranted.
7. Excessive glowing effects, neon filters, or random floating particles.
8. Unnecessary watermarks or duplicated title/lower-third cards.
9. Typewriter text animations or cheap bounce/elastic text easing.
10. Random transitions without storytelling purpose, or excessive camera shaking.
11. Unmotivated camera zooms/pans or abrupt motion discontinuities.
12. Inconsistent fonts, inconsistent illustration styles, unnecessary gradients, and decorative animations that add no story value.

> **Do not confuse visual complexity with visual quality.**

---

## 3. Composition & Spatial Hierarchy

Every shot must have an unmistakable focal point that remains recognizable on a phone screen:

- **Large Subjects**: Hero illustrations, 3D visuals, or characters should command 55–75% of the visual stage.
- **Intentional Negative Space**: Use whitespace/dark space to frame the subject and guide the eye—never leave a small box stranded in an empty void.
- **Layered Depth**: Separate foreground, middle ground, and background using parallax, lighting, and subtle atmospheric depth.
- **Strong Silhouettes & Alignment**: Respect `80px` horizontal and `64px` vertical title-safe margins (`1920x1080`) with `180px` bottom clearance when subtitles are active.

---

## 4. Professional Typography (1920×1080 Starting Scale)

Use short, confident phrases instead of long paragraphs, with high contrast and consistent font families (`display` serif/editorial + `sans` geometric + `mono` tabular):

| Role | Starting Size (`1920x1080`) | Craft Rules |
| --- | --- | --- |
| **Main Titles** | `90–150 px` | Tight line-height (`0.95–1.08`), `-0.025em` tracking, masked reveal |
| **Major Statistics** | `100–180 px` | Tabular numerals, bold focal anchor, paired with concise 1-line context |
| **Secondary Headings** | `55–85 px` | Clear hierarchy below main title |
| **Supporting Text** | `36–50 px` | Short phrases (`<= 38ch`), comfortable line-height (`1.35–1.45`) |
| **Subtitles / Captions** | `38–52 px` | High-contrast pill/scrim, clean bottom safe band |
| **Geographic Labels** | Scale-dependent | Sized to map scale and hierarchy; zero collision |

*These are starting guidelines—always verify actual readability on rendered 1080p stills and at mobile scale.*

---

## 5. Intentional Deterministic Animation

All motion is frame-driven (`useCurrentFrame()` / `useVideoConfig()`)—never browser timers or `Math.random()`:

- **Natural Physics**: Cubic Bézier easing (`Easing.bezier(0.22, 1, 0.36, 1)`), controlled anticipation, follow-through, secondary movement, and overlapping action.
- **Weight & Materiality**: Heavy objects (ships, terrain, cameras) move with mass and inertia; lightweight UI accents move crisply. Never apply identical spring/bounce curves to everything.
- **Grounded Characters**: Walking characters must plant feet without sliding; never freeze characters completely while narration plays.

---

## 6. Color, Audio & Toolkit Discipline

- **Color Identity**: Dark navy (`#081423`), warm ivory (`#F1F5F9`), restrained gold (`#E5B75B`), and conflict crimson (`#C85C5C`) are anchors—**do not make every scene dark navy**. Use historical paper, light editorial canvases, natural environments, and archival photography when the story calls for them.
- **Audio Craft**: Clear narration (`-16` to `-14 LUFS`), ducked music, purposeful SFX (never a whoosh on every move), intentional silence, and zero clipping.
- **Intelligent Toolkit Use**: Use `CinematicScene`, `CinematicMapV2`, `EarthGlobe`, `CartoonScene`, `ArchivalScene`, or custom React/SVG/Three.js components when the beat demands it. Never force non-geopolitical topics into geopolitical templates. Preserve `heroAssetPath` / `assetOverrides` compatibility for external ChatGPT Work PNG/SVG artwork.

---

## 7. Approved Reference Style Board (`docs/references/style-board/`)

Blog-style side-text slides (headline + multi-line paragraph + stat card + flat vector clipart) are **explicitly banned**. Visual scenes must use the 5 reference-matched languages archived in `docs/references/style-board/` (`ref-01.jpg`–`ref-13.jpg`):

1. **Sepia / Parchment Relief Map (`sepia-territory-map`)** — Warm sepia relief land, deep charcoal ocean, heavy edge vignette, soft outer border glow on the focal territory, and a single embedded glowing serif territory name (no side boxes).
2. **Historical Empires Halftone Map (`empires-halftone-map`)** — Top-center dark pill (`1800 · BETWEEN TWO EMPIRES`), halftone-shaded empire overlays, tilted translucent serif water labels, and octagonal flag emblems with condensed uppercase labels.
3. **High-Contrast Matte Political Glow Map (`political-glow-map`)** — Matte dark-charcoal landmasses over cool gray seas, vivid glowing coral/yellow/blue territory fills, and bold `#111`/`#FACC15` geometric sans pill badges (zero paragraphs).
4. **Shallow-DOF Printed Article Highlight (`article-dof-highlight`)** — Textured paper macro shot with top/bottom shallow depth-of-field tilt blur, animated hand-drawn yellow highlighter strokes, and an animated hand-drawn red ink circle.
5. **Investigative 3-Plate Diagram (`investigative-three-plates`)** — Dark micro-grid canvas with subtle `+` crosshairs, overhead soft spotlight, 3 frosted translucent vertical plates numbered `1.`, `2.`, `3.`, and minimal glowing diagrams with crisp light sans labels.
