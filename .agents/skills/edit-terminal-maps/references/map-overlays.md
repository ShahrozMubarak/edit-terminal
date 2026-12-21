# Map Overlays, Shadows & Luminous Anchoring

## One Coordinate System, Zero Drift

Paint layers in strict depth order: luminous ocean/bathymetry base (+ subtle graticule on Relief mode), 3D coastal drop shadow, unified land raster clipped to verified `world-atlas` polygons, multiply-blended territory fills, screen-constant crisp borders, thick glowing route ribbons, concentric hub beacons, props/cutouts with down-right contact shadows, clean unboxed typography, and quiet attribution.

1. **Ground layer**: Draw land relief clips, multiply fills, and borders inside the single camera transform using the exact projection matching the raster tiles. Never double-transform.
2. **Point layer**: Project every verified `[lon, lat]` beacon, prop, or cutout through the same camera math so anchors stay locked across `1.0× → 4.0×` zooms.
3. **Screen layer**: Keep focal headings, captions, and source credits outside the camera transform. Recompute leader endpoints every frame using:

```ts
function screenAnchor(
  point: readonly [number, number],
  cam: { focusX: number; focusY: number; zoom: number; rotationDeg: number },
  cx = 540,
  cy = 960
) {
  const a = (cam.rotationDeg * Math.PI) / 180;
  const dx = (point[0] - cam.focusX) * cam.zoom;
  const dy = (point[1] - cam.focusY) * cam.zoom;
  return {
    x: cx + dx * Math.cos(a) - dy * Math.sin(a),
    y: cy + dx * Math.sin(a) + dy * Math.cos(a),
  };
}
```

## Luminous Depth, Shadows & Typography Rules

- **3D Coastal Drop Shadow (Relief Mode)**: Duplicate the land silhouette offset by `dx=+4, dy=+6` (screen-adjusted or soft SVG `feDropShadow`) in deep teal-slate (`rgba(10, 34, 46, 0.36)`) so continents visibly sit *above* the cerulean sea.
- **Consistent Prop Contact Shadows**: Anchor every ship, character, or signpost with a soft diagonal shadow cast down-right matching the NW hillshade light source.
- **Bright Sunlit Discipline**: Never hide a beautiful satellite or parchment map behind heavy dark scrims (`rgba(4,15,24,0.8)`). Use gentle text drop shadows or minimal localized contrast instead.
- **Typography (3-Tier Hierarchy)**:
  - **Tier 1 — Region / Country / Date (`42–64 px` unboxed)**: bold `BRAND.fonts.displaySerif` or `displaySans` centered across land — sepia on sunlit parchment (`985 AD`) or bold ivory with soft optical drop shadow over saturated fills (`Canada`, `1397`, `Greenland`).
  - **Tier 2 — Key City / Strategic Port (`26–34 px` crisp)**: clean white dot + bold label, or a **two-tier hair-leader** (`Region` in light serif above bold amber `City`) when spotlighting a small harbor inside a wide frame.
  - **Tier 3 — Dense Multi-Capital Micro-Tag (`22–26 px` Shorts / `18–22 px` Long-Form)**: compact dark translucent pill (`rgba(16, 24, 32, 0.78)`) reserved **strictly** for dense clusters (e.g., Edinburgh / Belfast / Cardiff / London) where unboxed text would collide.
  - Keep concise `2–4` word headings, **no neon outer glows**, and readable phone-scale contrast.
- **Narrative Prop & Metaphor Patterns**:
  - **Physical deal props**: hanging price tags tied to border polygons, gold coins, wax-sealed scrolls, or angled rubber ink stamps (`opacity ~0.85`, distressed edges) explain bargains, bribes, and treaties on mute.
  - **Traveling vehicle pins**: attach 1–2 bold icon pins directly above moving ships/trains so cargo or mission reads immediately without extra copy.
  - **Detached silhouettes & ownership tints**: slide a country silhouette into open sea for comedic/comparison beats with a clean solid strike-through (never glowing green/red text), or step down tint lightness inside the same hue to show autonomous/subordinate territories.
  - **Light consistency**: cast every prop shadow down-right matching the NW hillshade light source (`dx > 0, dy > 0`).
- **Rights & Provenance**: Record every offline raster, cutout, and photograph in [the asset registry](../../../../assets/registry.json) before rendering.

## Approved Original Plates & Reusable SVG Primitives

See [map-overlays-standard](../../../../docs/references/map-overlays-standard/README.md) for the four verified `1080×1920` reference plates and [map-study-storytelling-15](../../../../docs/references/map-study-storytelling-15/README.md) for the 15-frame storytelling study. Reuse the tested primitives exported from `src/components/cinematic/MapOverlaysShowcase.tsx`:

- `CleanSmallHeader` — unboxed eyebrow + tight headline (`light`, `relief`, and `parchment-ink` tones; `top-center` or `bottom-left`).
- `FlagMedallion` — circular beveled clipped vector flags (`denmark`, `greenland`) with drop shadow.
- `ConcentricBeacon` — pulsing hub dot with outer ring, soft halo, and ivory core.
- `ModernVesselSvg` — three-quarter Nordic cargo vessel with containers, bridge, V-wake, and ocean shadow.
- `VikingLongshipSvg` — clinker oak longship with striped square sail, painted shields, oars, and ripples.
- `WoodenSignpostSvg` — 2.5D angled oak signpost casting a long diagonal shadow across sunlit terrain.
- `RoyalCrownBadge` — minimalist gold crown in deep crimson/brass medallion.
- `buildTaperedArrow(route, wStart, wEnd, headLen, headHalfW, progress)` — growing tapered maritime arrow with crisp outline and leading arrowhead.

**Performance & decode rules**: mount hidden Remotion `<Img>` preloaders for large raster PNGs referenced inside SVG `<image>` tags (prevents mid-decode cutoffs), exclude Antarctica (`id === '010'`) from Web Mercator `<clipPath>` geometry, and use bounding-box culled polygon sets like `COUNTRIES_Z5_VISIBLE` from `src/geo/livingMapProof.ts`.

## Hybrid 2D Graphics, Split-Screens & Cutaway Recipes

See [map-study-hybrid-2d-14](../../../../docs/references/map-study-hybrid-2d-14/README.md) for all 14 visual proofs:

- **Urban institutional cutouts**: crisp white-rimmed photo/vector cutouts anchored over high-res city satellite imagery with a bold solid white arrow connecting focal landmarks.
- **Cobalt blueprint pictogram cutaways**: transition seamlessly to `#0753A4` + subtle engineering grid reusing the same cutouts, white bracket trees, animating human pictogram counts, and diagonal/curved annotation arrows (pan vertically instead of hard-cutting).
- **Diagonal / vertical split-screen comparisons**: crisp white divider lines comparing sub-region districts or real-world distance benchmarks side-by-side at matched ocean brightness.
- **Multi-band choropleths & color-matched legend bars**: preserve relief under distinct color bands; use rounded dark micro-tags inside parallel bands (e.g., time zones) or color-matched legend bars floating in open water linked by thin diagonal hair-leaders.
- **Magnifying-glass character lens**: clip zoomed terrain texture + original 2D animated characters inside a circular matte-black lens frame held over the parent map.
- **White-sticker photo cutouts + expressive 2D layers**: crisp white sticker outline + soft drop shadow over satellite or blueprint grids, optionally paired with lightweight 2D animated eyes/expressions or grounded on textured terrain with down-right shadows.
- **Stylized top-down pawn/town diagrams**: clean flat-vector river, roads, miniature buildings/cars, flag-topped board-game pawns, and lifted comparison silhouettes (`SAME SIZE`) for micro border quirks.

## Widescreen `16:9` Documentary Overlay Recipes

See [map-study-16x9-doc-15](../../../../docs/references/map-study-16x9-doc-15/README.md) for all 15 widescreen study frames:

- **Highlighter corridors & multi-leader italic callouts**: trace decisive routes in vibrant marker yellow (`#F6F028`) paired with solid black trunk roads, city marker strips, and thin multi-pointer italic serif labels (e.g., `Murmansk Corridor 700km`).
- **Chamfered octagonal faction/leader badges**: keep identical octagonal geometry across portraits, flags, and rebel emblems with a compact dark caption strip beneath.
- **Minimal faction legend hair-leaders**: small colored square swatches + crisp uppercase labels tucked into open margin/sea with thin horizontal hairlines.
- **Sonar/radar arcs & corner-bracket targeting reticles**: emit concentric cyan fading rings from friendly vessels toward hostile contacts, and frame supply/target icons with 4-corner L-brackets instead of heavy boxes.
- **Chamfered PiP B-roll callout frames**: connect a map vehicle icon via a dashed horizontal leader to a crisp chamfered real-footage clip carrying tiny bottom-left source attribution and a corner `Icons not to scale` disclaimer.
- **Volumetric smoke/cloud drift & angular trajectory pulses**: float slow low-opacity smoke/cloud plumes over active theaters, and animate bright short gradient pulses traveling along thin segmented polylines.

See [doc-mixed-media-scenarios-15](../../../../docs/references/doc-mixed-media-scenarios-15/README.md) for three additional mixed-media `16:9` recipes:

- **Dual simultaneous PiP B-roll callouts**: anchor two chamfered real-photo/video callouts simultaneously over dark desaturated satellite imagery via dashed leaders to L-bracket infrastructure icons, keeping tiny top-right `Representative Footage` and bottom-left source attribution tags (`02`, `03`).
- **Docked archival primary-source split-map**: lock a verified book cover or treaty/title page into the left third beside a dimmed live satellite map spotlighting the relevant highlighted territory (`08`).
- **Top-left chronological year progress bar**: pair a compact subtle timeline bar with a crisp serif year readout (`1914`, `1929`, `1957`) to anchor historical jumps across cuts (`13`–`15`).
