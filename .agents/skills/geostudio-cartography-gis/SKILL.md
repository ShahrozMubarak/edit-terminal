---
name: geostudio-cartography-gis
description: >-
  Guides offline D3-Geo + TopoJSON + World Atlas cartography, country
  highlighting by ISO 3166-1 numeric code, geodesic animated trade routes,
  disputed border styling, and collision-free geographic labels inside Remotion.
  Activate when building maps, borders, routes, or geographic explainers.
---

# GeoStudio Cartography & GIS Visualization

Use this skill for accurate, offline, deterministic 2D/projected maps in Remotion using `d3-geo`, `topojson-client`, and `world-atlas`.

## Non-Negotiable Data Integrity Rules

1. **Never Fabricate Geographic Data**: Always load boundaries from verified datasets (`world-atlas/countries-110m.json` or `50m`, Natural Earth, OpenStreetMap). Never hand-draw country polygons or invent coordinates.
2. **Verify ISO Numeric IDs**: `world-atlas` keys features by ISO 3166-1 numeric string IDs (e.g., `"818"` Egypt, `"887"` Yemen, `"356"` India). Assert every highlighted ID exists in unit tests.
3. **Offline First**: Do not rely on live tile APIs (Mapbox/Google Maps) during render so renders stay deterministic and work without API keys or rate limits.

## Standard Pipeline (`d3-geo` + `topojson-client`)

1. Convert TopoJSON to GeoJSON once (module scope or `useMemo`):
   ```ts
   import { feature } from 'topojson-client';
   import { geoNaturalEarth1, geoPath, geoGraticule10, geoInterpolate, geoLength } from 'd3-geo';
   import countries110m from 'world-atlas/countries-110m.json';
   ```
2. Project to the `1920x1080` canvas using `projection.fitExtent([[padX, padY], [1920 - padX, 1080 - padY]], geojson)`.
3. **Country Highlighting**: Color base land `#34495E` (`brand.colors.land`), focus hubs `#E5B75B` (`brand.colors.gold`), and conflict/chokepoint littorals `#C85C5C` (`brand.colors.conflict`) with subtle fill opacity + crisp stroke.
4. **Geodesic Trade Routes**:
   - Sample waypoints with `geoInterpolate(a, b)(t)` so routes curve along great circles (or follow verified maritime waypoints around peninsulas/canals).
   - Animate route drawing deterministically using `useCurrentFrame()`, `strokeDasharray={totalLength}`, and `strokeDashoffset={totalLength * (1 - progress)}`.
   - Compute real geodesic distance via `geoLength(lineFeature) * 6371` km.
5. **Disputed Territories**: Render de jure / de facto or contested boundaries with dashed strokes (`strokeDasharray="6 4"`) and neutral annotation rather than taking an unstated editorial stance.
6. **Geographic Labels**: Render dark translucent pills (`#081423` at ~88% opacity, `#E5B75B` or `#F1F5F9` border/text) with clean leader offsets so labels never collide with pins or coasts.

## Cinematic Map Animation & Overlay Choreography

When animating geopolitical maps (learned from high-retention documentary pacing):

1. **3-Tier Territory State Choreography**:
   - Keep inactive base landmasses neutral/desaturated (`#4A4A4A`–`#5A5A5A`) over muted slate seas (`#8E9296`–`#A0A4A8`) so active territories read instantly.
   - **Pop-Out Lift**: Briefly flash a newly named country bright white (`#FFFFFF`) with an elevated drop shadow so it lifts off the map plane before settling into its solid faction color.
   - **State-Flip Transitions**: Smoothly interpolate a territory's fill/border color when control or alliances shift rather than hard-cutting the map.
2. **Standalone Country Cutouts**:
   - Lift verified `world-atlas` polygons onto dark radial/grid backdrops as floating 2.5D stickers with a heavy drop shadow, thick white border, or flag/pattern mask for isolated national focus.
3. **2.5D Tilted Map Plane & Pre-Overlay Framing**:
   - Apply an optional `15°–22°` backward 3D perspective tilt with subtle top/bottom edge DOF blur to add depth without distorting regional recognition.
   - Always zoom/pan to frame the target theater *before* or *as* overlays land; use continuous camera travel across adjacent theaters and cutaway resets (presenter or archival clip) before jumping to distant continents.
4. **Layered Overlays & Tactical Sequencing**:
   - **Callout Pins**: Solid `#111` rectangular pills with white bold uppercase sans text and a small directional pointer stem anchored directly to the territory or city.
   - **Portrait & Icon Badges**: Circular B&W leader bust cutouts with soft drop shadows seated atop their capital/territory, plus compact circular unit/sector icon badges along seas or borders.
   - **Sequential Tactical Prongs**: Numbered square origin badges (`1`, `2`, `3`) driving stroke-outlined draw-on curved/straight arrows sequentially toward labeled targets, plus animated dotted frontier traces (`EASTERN BORDER`).
5. **Motivated Map Transitions & Rhythm**:
   - Bridge into maps via spotlight/sight-cone matte reveals or clean cuts; hold continuous map stages for `15–40s` while layering a new visual beat every `3–6s`, punctuated by archival newsreel breathers (`COURTESY:` credit).
6. **Solid-Color Discipline**:
   - Prefer clean solid faction fills over cheap neon bloom; reserve subtle outer glow strictly for rare focal borders.

## References

- See [ISO Codes & Projections Reference](./references/iso-and-projections.md) for projection choices and verified corridor waypoints.
- D3 Geo docs: https://d3js.org/d3-geo
- World Atlas: https://github.com/topojson/world-atlas

## Validation

- Write Vitest assertions verifying all referenced ISO numeric IDs exist in `world-atlas` and computed route distances fall within real-world bounds.
- Render keyframe stills to inspect label legibility and border alignment at 1080p.
