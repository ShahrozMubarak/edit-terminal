# Visual direction and study history

The visual standards draw on the active reference library (`docs/references/style-board/ref-04.jpg`–`ref-06.jpg`, `ref-12.jpg`–`ref-36.png`, `docs/references/characters/`) and [edit-terminal-maps](../../edit-terminal-maps/SKILL.md).

---

## Visual Routing Matrix (Decide Which Style to Use Where)

Choose the visual grammar that best matches the beat—never force unrelated topics into a single template or dump blog-style paragraphs beside clipart.

| Story Domain / Beat | Approved Visual Style | Style Board Refs | Edit Terminal Engine / Pattern |
| --- | --- | --- | --- |
| **Living Map World & Geography** | Bright luminous satellite + 2.5D parchment relief default, plus `16:9` archival parchment octagon maps and scoped tactical naval/urban intel; thick tactile SVG overlays, Apple-clean typography | `map-overlays-standard`, `map-study-16x9-doc-15`, `edit-terminal-maps` | `edit-terminal-maps` / `CinematicMapV2` |
| **Archival Leader / Crowd Collages** | High-contrast B&W cutout + bold crimson/geometric backdrop + double-exposure ghost + crowd foreground | `ref-06.jpg` | `ArchivalScene` (`CutoutLayerStack`) |
| **Document / Treaty Evidence** | Macro printed paper with top/bottom shallow depth-of-field tilt blur, animated yellow marker strokes, animated red ink circle | `ref-12.jpg`, `ref-13.jpg` | `CinematicScene` (`article-dof-highlight`) |
| **Press / News Proof** | Authentic article masthead, dateline, clean two-column body + embedded photo | `ref-23.jpg` | `ArchivalScene` / custom article plate |
| **Digital / Message Evidence** | Dark textured canvas, 3D-tilted UI window with animated cursor click | `ref-04.jpg` | Custom React/Remotion UI beat |
| **System Breakdown (3 Steps)** | Dark micro-grid canvas, overhead spotlight, 3 vertical frosted numbered plates (`1. 2. 3.`) with minimal glowing vectors | `ref-05.jpg` | `CinematicScene` (`investigative-three-plates`) |
| **Space, Physics & Scale** | 3D/photographic planets or hardware layered with animated SVG field lines, curved trajectory arrows, and massive extruded impact numbers (`100X`, `107,826 KPH`, `1 MILLION DEGREES`) | `ref-17.jpg`–`ref-20.jpg` | Three.js + SVG vector overlay |
| **Live Data & Zoom Insets** | Synchronized curve draw-on + glowing tracking dot + circular zoom inset + bold `~11 YR` callout pills | `ref-21.jpg` | Custom animated SVG chart + inset |
| **Hardware Cutaways & Grids** | 3D cutaway model with side callout panel (`3000 BUNCHES`) or color-coded grid cards with mystery `?` hook | `ref-22.jpg`, `ref-24.jpg` | Three.js / R3F + clean side overlay |
| **Satire, Diplomacy & Dialogue** | 2D hand-inked editorial caricature characters moving & posing in 2D space | `ref-14.jpg`–`ref-16.jpg`, `ref-25.jpg`–`ref-28.jpg` | `CartoonScene` + custom pose sheets |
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

## Study history

- **v1.0 (2026-12-17)**: Initialized from archived style-board frames and 7 leader pose sheets (`docs/references/characters/`), codifying science/3D/data motion graphics patterns, 2D editorial caricature rules, and pacing.
- **v1.1 (2026-12-17)**: Added 5 reference frames (`ref-29.jpg`–`ref-33.jpg`); added node-and-spline flow, vertical causal stack, and 3D/screen-depth patterns; codified **solid colors over cheap neon**, high-speed `6–10` frame micro-motion, and selective style arrangement.
- **v1.2 (2026-12-17)**: Added 3 OverSimplified comedy screenshots (`ref-34.png`–`ref-36.png`) plus YouTube studies of OverSimplified (`WW1`) and MagnatesMedia (`Rockefeller`); added **On-Demand Comedy Mode** (handmade PNG eyes/legs/blush/sweat-drop gags and satirical newspapers while keeping core animations intact) and **2.5D 3-plane parallax collage & 2-second opening pacing**.
- **v1.3 (2026-12-17)**: Added Cleo Abram (`Something's Happening to the Ozone Hole`, `0:00–2:00`) and Think School (`America's Biggest Banking Crisis`, `4:00–6:00`) studies; added **Simple Off-White Explainer & Kinetic Metaphors** (`10x10` dot-matrix math, wide-canvas pans), **Counterfactual Split-Timeline**, **3D Perspective Branching Timeline**, **Live Dataset Globe + Vertical Slider**, **Delayed Cold-Open Title Sting**, and **`5–7s` Real Leader / News Anchor Trust Clips** with `*ARTISTIC RENDERING` vs. `*DATA SOURCE` micro-disclaimers.
- **v1.4 (2026-12-17)**: Cross-referenced companion skill `edit-terminal-broll-and-clips` (Ashutosh Pratihast study: `2–4s` emotion/objection movie cutaways, color-graded macro B-roll, tactile mixed-media collages, black-screen resets, and spoken bridges).
- **v1.6 (2026-12-17)**: Added deterministic motion physics (`src/cinematic/motionPhysics.ts`: weighted inertia by mass, maritime bob, stamp settle, 2D character acting), Three.js `Tactical3DScene.tsx` (`tactical-xray-3d` & `tactical-strait-3d` with `CatmullRomCurve3` & `FogExp2`), and `EditorialCharacterStage.tsx` from the AiTELLY Hormuz 3D study; updated `geostudio-motion-cinema` & `geostudio-3d-graphics`.
- **v2.0 (2026-12-21)**: Removed obsolete map style-board references and conflicting map rules; unified all map animation direction under `edit-terminal-maps` (one continuous living map world, thick tactile SVGs, Apple-clean minimal typography).
- **v2.1 (2026-12-22)**: Added 15 widescreen `16:9` documentary map & cutaway study frames (`docs/references/map-study-16x9-doc-15/`), establishing four reusable `16:9` archival/policy cutaway plates:
  1. **Folded newspaper on wood desk** (`06`) — warm wood surface, aged paper grain, subtle overhead vignette, animated amber marker swipe across the pull-quote.
  2. **Side-by-side currency proof over blurred map** (`07`) — dark-tinted blurred territory retains geographic context behind sharp banknotes (`$1 = 17,000 MARKS`).
  3. **Dark-grid policy quote plate** (`13`) — publication masthead, date, author, serif headline, and animated cyan highlight bar across the decisive sentence.
  4. **Curled-corner redacted memo graphic** (`15`) — crisp white document with curled top-right corner, minimalist line-icon crest, flat country flag, and animated black redaction bars.
- **v2.2 (2026-12-22)**: Added 15 mixed-media documentary, dialogue, and personified-country scenario study frames (`docs/references/doc-mixed-media-scenarios-15/`, study-only). Codified the **Serious Mixed-Media Documentary Asset Stack** — uniting verified maps (`edit-terminal-maps`), cleared stock B-roll clips (chamfered PiP + `Representative Footage` + source credit), internet photos & transparent PNG cutouts, original AI-generated PNG props/plates, documentary report highlight quotes, and 2D character/country-talking scenarios (all assets logged in `assets/registry.json`). Added two reusable `16:9` cutaway plates:
  1. **Dark economic report quote plate** (`01`) — textured dark grid, date left, framed publication badge center, author right, bold headline, and concise 4-line statistic summary (`2.8%`, `7%`, `40%`).
  2. **Docked archival book / primary-source split-map** (`08`) — full-height book cover or title page occupying the left third alongside a dimmed live satellite map spotlighting the highlighted territory.
