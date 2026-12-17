---
name: edit-terminal-director
description: >-
  Permanent Edit Terminal creative direction, visual routing, 2D hand-inked
  caricature characters, fast 2–3 second pacing, zoom-to-overlay choreography,
  and hybrid code/photo/AI motion graphics skill. Activate before designing,
  storyboarding, or editing any Edit Terminal video.
---

# Edit Terminal Director — Living Visual Storytelling & Motion Skill

This skill encodes the owner's direct visual standards and reference library (`docs/references/style-board/ref-01.jpg`–`ref-33.jpg`, `docs/references/characters/`). It is a living skill designed to be enhanced as additional reference frames and direction notes are added.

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

### Solid Color Discipline & Selective Restraint
- **Solid Colors First (No Cheap Neon)**: Never copy dark neon corner glows from SaaS/fintech templates. Restyle node graphs, causal cards, and UI morphs in **clean solid colors** (matte slate, warm ivory, solid crimson/gold/cobalt/emerald); reserve subtle glow strictly for rare focal highlights or map borders.
- **Selective Arrangement ("Don't Use All in All Places")**: Never cram every visual style into one video. Treat the style board (`ref-01`–`ref-33`) as a curated menu and select only the 2–3 complementary styles that best serve a given story.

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

---

## 6. Living Skill Changelog

- **v1.0 (2026-12-17)**: Initialized from 28 owner reference frames (`docs/references/style-board/ref-01.jpg`–`ref-28.jpg`) and 7 leader pose sheets (`docs/references/characters/`), codifying the 5 geopolitical/investigative styles, science/3D/data motion graphics patterns, 2D editorial caricature rules, 3-second pacing rule, and zoom-to-overlay choreography.
- **v1.1 (2026-12-17)**: Added 5 reference frames (`ref-29.jpg`–`ref-33.jpg`) and Pinterest `Search Bar -> Map` motion-UI study; added UI-to-map morph, node-and-spline flow, vertical causal stack, and 3D/screen-depth patterns; codified **solid colors over cheap neon**, high-speed `6–10` frame micro-motion, and selective style arrangement.
