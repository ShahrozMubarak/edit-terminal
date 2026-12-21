---
name: edit-terminal-maps
description: Direct luminous, continuous map animation as a Creative Director using one unified world projection, bright satellite/bathymetry and 2.5D parchment relief modes, smooth full-to-country zooms, multiply-blended territory highlights, thick tactile SVG layers, and Apple-clean typography.
---

# Direct living map animation

Think like a documentary Creative Director before writing a single line of React or SVG. Consult the **approved original Edit Terminal plates** at [map-overlays-standard](../../../docs/references/map-overlays-standard/README.md) (MIT, reusable primitives), the **15-frame Shorts/Long-Form storytelling study** at [map-study-storytelling-15](../../../docs/references/map-study-storytelling-15/README.md), the **14-frame hybrid map + 2D animation study** at [map-study-hybrid-2d-14](../../../docs/references/map-study-hybrid-2d-14/README.md), the **15-frame widescreen `16:9` documentary study** at [map-study-16x9-doc-15](../../../docs/references/map-study-16x9-doc-15/README.md), and the luminous dual-world analysis at [map-study-oTTBp0g4eXw](../../../docs/references/map-study-oTTBp0g4eXw/README.md). Always render final videos through Edit Terminal (`scripts/render-video.mjs` / Remotion).

## Core Creative Director Principles

1. **Bright, Luminous Palettes (Never Dark or Murky)**
   - **Luminous Satellite World** (hooks, modern geography): vibrant rich teal ocean (`#083C52 → #105F78 → #1D839A`) with visible bathymetric ridges + full-brightness sunlit natural satellite land (`luma ~1.08`, crisp snow-white ice caps, lush olive Europe, warm golden deserts). **Ban heavy black gradient scrims** smothering the map.
   - **Luminous 2.5D Tactile Relief World** (history, unions, territory changes): airy bright slate-cerulean ocean (`#4A869D → #5E9DB2`) with faint lat/lon graticule grid, warm sunlit parchment terrain (`#D6CCA9 → #E2D9BA`) with sculpted NW hillshade and a **3D coastal drop shadow (`dx=+4, dy=+6, blur=5`) lifting all land off the sea**.

2. **One Continuous Unified Map World & Full-to-Country Zoom**
   - Build **one high-resolution full-region projection** (`z5`, e.g., `2304×2560`) covering every country in the story so wide establishing shots (`1.0×`), tight country zooms (`2.4×–4.0×`), and loop-back pulls (`1.0×`) all inhabit the exact same living world—never jumping between disconnected map styles or mismatched rasters.
   - Use directional motion-blur whip transitions when shifting between Satellite and Relief modes or snapping across distant theaters.

3. **Thick, Tactile Layered SVGs & Multiply Relief Fills**
   - **Multiply-blended territory fills**: fill active countries (`#164AA8` royal cobalt, `#D62828` crimson, `#DFB6A8` subordinate peach, `#DC4646` modern coral) using `mix-blend-mode: multiply` (or translucent tinted layer over relief) so real mountain shading remains visible beneath bold color.
   - **Screen-constant crisp borders**: divide every SVG `strokeWidth` by `zoom` (`2.8 / zoom`) inside the camera group—pure white (`#FFFFFF`) on Satellite, crisp dark ink (`#111820`) on Relief—so strokes stay sharp at every zoom level.
   - **Thick routes & beacons**: multi-pass glowing coral/gold corridors with traveling pulse dots and concentric pulsing hub beacons anchored to exact `[lon, lat]`.

4. **Consistent Grounded Shadows & Clean Typography**
   - Every coastline lifts slightly off the ocean with a unified drop shadow; every anchored prop, signpost, or cutout casts a soft diagonal shadow down-right across terrain.
   - Pair classic serif (`BRAND.fonts.displaySerif`) for in-map dates/country names (`985 AD`, `1261`, `Greenland`) with unboxed Apple-clean `BRAND.fonts.displaySans` (`Inter Tight Variable`) for crisp focal headings and concise 2–4 word captions. Reject neon text glows, sticker clutter, and tiny unreadable text.

5. **Narrative Overlay Mechanics (Original Adaptations Only)**
   - **Macro-to-micro satellite dives**: push straight from continental context into real high-res harbor/canal/city imagery for dramatic climaxes with zero extra clutter.
   - **Traveling vehicles with attached icon pins**: pair moving ships/trains with 1–2 crisp cargo or purpose icons so viewers read the beat on mute.
   - **Physical metaphor props**: anchor period price tags, coins, wax seals, gift objects, or angled ink stamps directly to `[lon, lat]` with grounded down-right shadows.
   - **Ownership tint hierarchy**: multiply-blend a saturated parent fill with a lighter tint of the same hue for autonomous/subordinate territories.
   - **Detached silhouettes & map-to-scene cutaways**: isolate a country silhouette over open sea for comedic/deal beats (clean strike-throughs, no neon glow), or cut cleanly from map actors into a grounded shallow-DOF field scene.

6. **Format Rules: Shorts (`9:16`) vs. Long-Form (`16:9`)**
   - **Shorts (`1080×1920`)**: keep hero map, props, and labels inside `y = 260..1460` (`x = 72..1008`). Skip permanent bulky top banners on fast stories; place single-line kinetic captions with 1 highlighted gold word at `y = 1480..1640`. Change visual beat every `1.5–2.5s`.
   - **Long-Form (`1920×1080`)**: use wider panoramic multi-theater framing (`160 px` horizontal / `96 px` vertical safe margins), subtle chapter eyebrows, and calm `3–6s` holds with progressive layered reveals.

7. **Hybrid 2D Cutaways & Comparisons (2D Animation + Maps)**
   - **Cobalt blueprint infographic cutaways**: reuse map photo/vector cutouts on a `#0753A4` engineering-grid canvas with white bracket trees, animating pictogram counts, and continuous vertical camera pans for numbers/institutions.
   - **Split-screen scale comparisons**: crisp white diagonal or vertical dividers pairing sub-region breakdowns or matching real-world distances side-by-side.
   - **Magnifying-glass character zoom**: clip zoomed satellite ground + original 2D animated actors inside a circular lens held over the parent map.
   - **Multi-band choropleths & color-matched legend bars**: preserve relief beneath time-zone/region color bands; push legend bars out into open water with thin diagonal hair-leaders.
   - **Stylized top-down town/pawn diagrams**: flat-vector rivers, roads, miniature buildings/cars, and flag-topped pawns for tiny border quirks.
   - **No live-action host**: When combining maps with 2D cutouts, keep 100% pure animated world/actors/props (ignore any real-life narrator cutouts from third-party study frames).

8. **`16:9` Long-Form Documentary Modes (See [map-study-16x9-doc-15](../../../docs/references/map-study-16x9-doc-15/README.md))**
   - **Archival Parchment + Octagon System**: warm pale parchment (`#EADFC8`), muted sage seas, uniform chamfered octagonal leader/faction badges, dashed autonomous borders, and crisp left-margin hair-leader legends for multi-faction conflicts.
   - **Tactical Naval / Urban Intel Mode** *(strictly for modern military, radar, blockade, or intel beats — Luminous Satellite & 2.5D Relief stay default for general geography)*: desaturated slate-teal grid/satellite, green vs. red unit formations, expanding sonar arcs, corner-bracket targeting reticles, drifting smoke/cloud wisps, and thin angular polyline trajectories with short bright leading pulses.
   - **Scale & Source Honesty**: add a quiet `Icons not to scale` corner disclaimer whenever ships, jets, or troops appear oversized over satellite terrain, and compact source credits inside PiP B-roll callouts.

## Reference Guides
- [15-frame `16:9` documentary map study](../../../docs/references/map-study-16x9-doc-15/README.md) — parchment octagons, highlighter corridors, tactical naval/urban intel, PiP B-roll callouts, and policy/archival cutaways.
- [14-frame hybrid map + 2D animation study](../../../docs/references/map-study-hybrid-2d-14/README.md) — blueprint cutaways, split-screens, magnifying-glass zooms, choropleth legends, sticker cutouts, and town/pawn diagrams.
- [15-frame storytelling study (Shorts & Long-Form)](../../../docs/references/map-study-storytelling-15/README.md) — frame-by-frame overlay mechanics, text hierarchy, adopt/reject guardrails, and format matrix.
- [Approved map-overlay plates](../../../docs/references/map-overlays-standard/README.md) — 4 original `1080×1920` MIT reference stills & reusable SVG primitive sources.
- [Cartography & tactile map craft](references/cartography.md) — GIS accuracy, ISO numeric IDs, luminous hex palettes, multiply fills, screen-constant strokes.
- [Shot timing & camera keyframes](references/map-direction.md) — full-to-country zoom choreography and whip-blur handoffs.
- [Overlays, anchoring & shadows](references/map-overlays.md) — single-coordinate binding, directional shadows, and editorial standards.
- [Terrain & globes](references/terrain-and-globes.md), [ISO & projections](references/iso-and-projections.md), and the [map engine](../../../docs/MAP_ENGINE_V2.md).
