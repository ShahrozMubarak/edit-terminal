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

## References

- See [ISO Codes & Projections Reference](./references/iso-and-projections.md) for projection choices and verified corridor waypoints.
- D3 Geo docs: https://d3js.org/d3-geo
- World Atlas: https://github.com/topojson/world-atlas

## Validation

- Write Vitest assertions verifying all referenced ISO numeric IDs exist in `world-atlas` and computed route distances fall within real-world bounds.
- Render keyframe stills to inspect label legibility and border alignment at 1080p.
