---
name: edit-terminal-director
description: >-
  Permanent Edit Terminal creative direction, visual routing, 2D hand-inked
  caricature characters, fast 2–3 second pacing, zoom-to-overlay choreography,
  and hybrid code/photo/AI motion graphics skill. Activate before designing,
  storyboarding, or editing any Edit Terminal video.
---

# Edit Terminal Director — Living Visual Storytelling & Motion Skill

This skill encodes the owner's direct visual standards and reference library (`docs/references/style-board/ref-01.jpg`–`ref-36.png`, `docs/references/characters/`). It is a living skill designed to be enhanced as additional reference frames and direction notes are added.

---

## 1. Visual Routing Matrix (Decide Which Style to Use Where)

Choose the visual grammar that best matches the beat—never force unrelated topics into a single template or dump blog-style paragraphs beside clipart.

| Story Domain / Beat | Approved Visual Style | Style Board Refs | Edit Terminal Engine / Pattern |
| --- | --- | --- | --- |
| **Territory Spotlight** | Sepia parchment relief land, deep ocean, glowing border, single embedded serif name | `ref-01.jpg` | `CinematicScene` (`sepia-territory-map`) |
| **Historical Rivalries / Empires** | Top-center dark date pill (`1800 • ...`), halftone territory shading, tilted water labels, octagonal flag badges | `ref-02.jpg`, `ref-03.jpg` | `CinematicScene` (`empires-halftone-map`) |
| **Modern Geopolitics / Chokepoints** | Matte dark-charcoal land, cool gray sea, vivid glowing territories, bold `#111`/`#FACC15` pill badges, optional B&W archival cutouts | `ref-07.jpg`–`ref-11.jpg` | `CinematicScene` (`political-glow-map`) / `CinematicMapV2` |
| **Archival Leader / Crowd Collages** | High-contrast B&W cutout + bold crimson/geometric backdrop + double-exposure ghost + crowd foreground | `ref-06.jpg` | `ArchivalScene` (`CutoutLayerStack`) |
| **Document / Treaty Evidence** | Macro printed paper with top/bottom shallow depth-of-field tilt blur, animated yellow marker strokes, animated red ink circle | `ref-12.jpg`, `ref-13.jpg` | `CinematicScene` (`article-dof-highlight`) |
| **Press / News Proof** | Authentic article masthead, dateline, clean two-column body + embedded photo | `ref-23.jpg` | `ArchivalScene` / custom article plate |
| **Digital / Message Evidence** | Dark textured canvas, 3D-tilted UI window with animated cursor click | `ref-04.jpg` | Custom React/Remotion UI beat |
| **System Breakdown (3 Steps)** | Dark micro-grid canvas, overhead spotlight, 3 vertical frosted numbered plates (`1. 2. 3.`) with minimal glowing vectors | `ref-05.jpg` | `CinematicScene` (`investigative-three-plates`) |
| **Space, Physics & Scale** | 3D/photographic planets or hardware layered with animated SVG field lines, curved trajectory arrows, and massive extruded impact numbers (`100X`, `107,826 KPH`, `1 MILLION DEGREES`) | `ref-17.jpg`–`ref-20.jpg` | Three.js + SVG vector overlay |
| **Live Data & Zoom Insets** | Synchronized curve draw-on + glowing tracking dot + circular zoom inset + bold `~11 YR` callout pills | `ref-21.jpg` | Custom animated SVG chart + inset |
| **Hardware Cutaways & Grids** | 3D cutaway model with side callout panel (`3000 BUNCHES`) or color-coded grid cards with mystery `?` hook | `ref-22.jpg`, `ref-24.jpg` | Three.js / R3F + clean side overlay |
| **Satire, Diplomacy & Dialogue** | 2D hand-inked editorial caricature characters moving & posing in 2D space | `ref-14.jpg`–`ref-16.jpg`, `ref-25.jpg`–`ref-28.jpg` | `CartoonScene` + custom pose sheets |
| **UI-to-Map Morph** | Minimalist search/prompt pill morphing directly into a flat vector map with location ring and popping pin badges | Pinterest `Search Bar -> Map` | Custom React/Remotion UI + Map morph |
| **Systems & Automation Flows** | Modular nodes linked by curved bezier splines with fast moving signal pulses (restyled in solid colors, no neon) | `ref-30.jpg` | Custom SVG spline & node flow |
| **Causal Stacks & Branching** | Vertical flow: bold statement/stage (`RISK`) → minimalist UI/progress or live line chart (`RESULT`) → branching icons or `?` hook | `ref-31.jpg`, `ref-32.jpg` | Custom vertical flow component |
| **3D Realism & Screen Depth** | Detailed 3D focal subject with internal light (`ref-29`) or focal chart screen with foreground silhouettes (`ref-33`) | `ref-29.jpg`, `ref-33.jpg` | Three.js / R3F + foreground depth layer |
| **Comedic History / Satire (On-Demand Comedy Mode)** | Handmade PNG reaction gags (googly eyes, blush, sweat drops) on B&W archival photos, satirical newspaper front pages, and personified country shapes with hand-drawn stick arms & legs | `ref-34.png`–`ref-36.png`, OverSimplified study | `ArchivalScene` / `CartoonScene` + handmade PNG gag overlays |
| **2.5D Parallax Documentary Collage** | 3-plane Z-depth compositing (outward-drifting dark foreground silhouettes + midground focal portrait/3D map bars + atmospheric background) and tilted 3D map planes with edge DOF blur | MagnatesMedia study | Multi-plane parallax stage + 3D map bars |
| **Simple Off-White Explainer & Kinetic Metaphors** | Matte off-white canvas (`#E3E5E4`), semantic solid colors (emerald/coral/yellow/sky-blue/charcoal), thin `1px` orthogonal connectors, `10x10` dot-matrix visual math, physical metaphors (hinging lids, coins sliding on paths), and wide-canvas horizontal pans | Think School (`4:00–6:00`) study | Custom off-white explainer + dot-matrix / panning canvas |
| **Counterfactual Split-Timeline** | Multi-globe comparison (`1990s` / `TODAY` / `2040`) above parallel `ALT TIMELINE` vs. `OUR TIMELINE` tracks | Cleo Abram study | Multi-globe counterfactual stage |
| **3D Perspective Branching Timeline** | Perspective grid with Z-axis camera push and shallow DOF rack focus across milestone forks (`1959 -> 1970 -> 1987`) | Cleo Abram study | Three.js / CSS-3D perspective timeline |
| **Live Dataset Globe + Vertical Slider & Trust Clips** | Polar/regional data globe paired with vertical time scrubber/playhead + corner disclaimers (`*DATA SOURCE: ...`), plus `5–7s` real leader/news-anchor clips to build viewer trust | Cleo Abram & Think School studies | Data globe + vertical slider + `<OffthreadVideo>` trust clip |

---

## 2. 2D Editorial Caricature Character Rules (`docs/references/characters/`)

When scenes feature political leaders or human actors (`ref-14`–`ref-16`, `ref-25`–`ref-28`):

1. **Handmade Editorial Feel (Not Too Rough, Never Flat Geometric)**:
   - Expressive oversized heads (~`1:3.5` head-to-body ratio), crisp ink-style black outlines, subtle warm skin shading/blush, tailored dark suits, and recognizable facial likenesses.
2. **Multi-Pose & Multi-Angle Acting**:
   - Use dedicated pose variants rather than one frozen front rig: front idle, explaining/open-palm gesture, laughing/smiling, angry pointing, side-profile talking, and side-profile pointing.
3. **Always Moving in 2D**:
   - Drive characters in 2D with pose swaps, arm gestures, subtle breathing/head nods, lean-ins, and smooth horizontal staging—never leave a character frozen on screen while narration plays.
   - Maintain consistent visual styling across characters in the same scene.

### On-Demand Comedy Mode (OverSimplified Craft)
When the user asks to make a video funny (even alongside standard/average-quality or full-quality animations), **keep all core animations, maps, and motion intact** while layering comedic timing and handmade gags:
- **Handmade PNG Reaction Overlays**: Paste deliberate MS Paint-style googly eyes, pink blush marks, sweat drops, or absurd hats/props onto serious B&W archival portraits (`ref-34.png`).
- **Personified Country Silhouettes**: Add simple hand-drawn black stick arms and legs + flag badges to territory polygons (`ref-36.png`) for physical comedy (running, backing away, flexing).
- **Satirical Props & Deadpan Literalism**: Drop B&W archival cutouts directly into simple 2D cartoon settings, or flash satirical newspaper headlines (`ref-35.png`) paired with deadpan narration and snappy hard cuts.

---

## 3. Fast Pacing & Motivated Camera Choreography

1. **3-Second Visual Rule**:
   - Introduce a meaningful visual development **every ~2–3 seconds** (or earlier on fast beats): a new map highlight, pill badge, zoom move, character pose swap, chart pulse, overlay, or hard cut. Never hold a static shot.
2. **Zoom-to-Overlay Choreography**:
   - Whenever adding a map highlight, marker, or overlay onto a target country or region, **zoom and pan the camera smoothly into that target area** as the overlay lands—do not leave the camera static while overlays pop in.
3. **Snappy Transitions & Overlays**:
   - Keep transitions and overlay entrances crisp (`8–12` frames with `Easing.bezier(0.22, 1, 0.36, 1)`) so edits feel fast, intentional, and energetic rather than sluggish.
4. **High-Speed Micro-Motion**:
   - Keep UI morphs, pin pops, and spline pulses snappy (`6–10` frames) so edits feel fast, kinetic, and alive.
5. **2-Second Opening & 3-Plane Parallax Pacing (MagnatesMedia Craft)**:
   - Open with an establishing hook beat that transitions within ~2 seconds (`0:02 -> 0:04 -> 0:06`), driving continuous 2.5D depth where dark foreground silhouettes drift outward as midground focal portraits/3D map bars scale inward.
6. **Delayed Cold-Open Title Sting (Cleo Abram Craft)**:
   - Hold full-screen solid-extrusion title cards until *after* a high-stakes cold open so the title acts as hard narrative punctuation right before the data deep dive.

### Solid Color Discipline & Selective Restraint
- **Solid Colors First (No Cheap Neon)**: Never copy dark neon corner glows from SaaS/fintech templates. Restyle node graphs, causal cards, and UI morphs in **clean solid colors** (matte slate, warm ivory, solid crimson/gold/cobalt/emerald); reserve subtle glow strictly for rare focal highlights or map borders.
- **Selective Arrangement ("Don't Use All in All Places")**: Never cram every visual style into one video. Treat the style board (`ref-01`–`ref-36`) as a curated menu and select only the 2–3 complementary styles that best serve a given story.

---

## 4. Concise, Pointed Typography

- **Zero Small Text or Blog Paragraphs**: Never clutter frames with small explanatory paragraphs or multi-card dashboards.
- **At-the-Point Copy**: Use either:
  - Bold geometric sans pill badges (`IRAN`, `U.A.E.`, `8 SEPT 1939`, `3000 BUNCHES`),
  - Massive extruded-shadow impact numbers (`100X`, `107,826 KPH`, `1 MILLION DEGREES`), or
  - Clean minimal labels (`Fiber Bending`, `Optical Splitting`, `~11 YR`).
- **Mobile Legibility**: Every label and focal subject must read immediately on a phone screen.

---

## 5. Hybrid Asset Pipeline (Code + Internet/Verified Photos + AI Artwork)

Combine three consistent asset sources inside Edit Terminal:
1. **Code Graphics**: Remotion React/SVG vector overlays, `d3-geo` TopoJSON maps, animated charts, and Three.js 3D models.
2. **Verified Internet / Public-Domain Media**: Real archival photos, authentic newspaper/journal plates, NASA/NOAA space imagery (logged in `assets/registry.json`).
3. **AI-Generated Artwork**: Transparent PNG character pose sheets, bespoke editorial illustrations, and layered backgrounds generated via ChatGPT Work / `image-generator` and plugged into `heroAssetPath` or `partAssetOverrides`.
4. **Real Leader & News Anchor Trust Clips (`5–7s`)**: Intercut short `5–7` second verified clips of real political/business leaders or broadcast news anchors (rendered via `<OffthreadVideo>` with clean source attribution) during opening hooks, credibility proof beats, or post-diagram payoffs to anchor abstract motion graphics in real-world trust. Always label illustrative vs. real data clearly with quiet corner micro-disclaimers (`*ARTISTIC RENDERING` vs. `*DATA SOURCE: ...`). For full cutaway, B-roll color-grading, and anti-AI-slop pacing rules, also activate `edit-terminal-broll-and-clips`.

---

## 6. Living Skill Changelog

- **v1.0 (2026-12-17)**: Initialized from 28 owner reference frames (`docs/references/style-board/ref-01.jpg`–`ref-28.jpg`) and 7 leader pose sheets (`docs/references/characters/`), codifying the 5 geopolitical/investigative styles, science/3D/data motion graphics patterns, 2D editorial caricature rules, 3-second pacing rule, and zoom-to-overlay choreography.
- **v1.1 (2026-12-17)**: Added 5 reference frames (`ref-29.jpg`–`ref-33.jpg`) and Pinterest `Search Bar -> Map` motion-UI study; added UI-to-map morph, node-and-spline flow, vertical causal stack, and 3D/screen-depth patterns; codified **solid colors over cheap neon**, high-speed `6–10` frame micro-motion, and selective style arrangement.
- **v1.2 (2026-12-17)**: Added 3 OverSimplified comedy screenshots (`ref-34.png`–`ref-36.png`) plus YouTube studies of OverSimplified (`WW1`) and MagnatesMedia (`Rockefeller`); added **On-Demand Comedy Mode** (handmade PNG eyes/legs/blush/sweat-drop gags and satirical newspapers while keeping core animations intact) and **2.5D 3-plane parallax collage & 2-second opening pacing**.
- **v1.3 (2026-12-17)**: Added Cleo Abram (`Something's Happening to the Ozone Hole`, `0:00–2:00`) and Think School (`America's Biggest Banking Crisis`, `4:00–6:00`) studies; added **Simple Off-White Explainer & Kinetic Metaphors** (`10x10` dot-matrix math, wide-canvas pans), **Counterfactual Split-Timeline**, **3D Perspective Branching Timeline**, **Live Dataset Globe + Vertical Slider**, **Delayed Cold-Open Title Sting**, and **`5–7s` Real Leader / News Anchor Trust Clips** with `*ARTISTIC RENDERING` vs. `*DATA SOURCE` micro-disclaimers.
- **v1.4 (2026-12-17)**: Cross-referenced companion skill `edit-terminal-broll-and-clips` (Ashutosh Pratihast study: `2–4s` emotion/objection movie cutaways, color-graded macro B-roll, tactile mixed-media collages, black-screen resets, and spoken bridges).
- **v1.5 (2026-12-17)**: Enhanced `geostudio-cartography-gis` from the Dhruv Rathee WW2 (`6:00–11:00`) map-animation study: 3-tier territory pop-out/state-flip choreography, standalone 2.5D country cutouts, `15°–22°` tilted map planes with pre-overlay framing, numbered tactical arrows (`1`, `2`, `3`) & circular portrait/icon badges, and sight-cone matte map reveals.
- **v1.6 (2026-12-17)**: Added deterministic motion physics (`src/cinematic/motionPhysics.ts`: weighted inertia by mass, maritime bob, stamp settle, 2D character acting), Three.js `Tactical3DScene.tsx` (`tactical-xray-3d` & `tactical-strait-3d` with `CatmullRomCurve3` & `FogExp2`), and `EditorialCharacterStage.tsx` from the AiTELLY Hormuz 3D study; updated `geostudio-motion-cinema` & `geostudio-3d-graphics`.
