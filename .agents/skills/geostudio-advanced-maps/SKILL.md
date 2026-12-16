---
name: geostudio-advanced-maps
description: >-
  Guides satellite raster compositing, terrain elevation hillshades, verified
  historical border datasets (CShapes, OpenHistoricalMap), and 2D/3D rotating
  globe animations in Remotion. Activate when building terrain reliefs,
  historical territorial evolutions, or orbital globe shots.
---

# GeoStudio Advanced Maps: Satellite, Terrain, Historical Borders & Globes

Use this skill for advanced cartography beyond standard 2D vector borders.

## Capabilities & Data Rules

1. **2D Orthographic Rotating Globe (`d3-geo`)**:
   - Use `geoOrthographic().rotate([-lon, -lat, roll])` with `clipAngle(90)` inside SVG for zero-WebGL, 16 GB RAM-friendly globe shots.
   - Drive rotation angles smoothly with `interpolate()` or `spring()`.
2. **Satellite Imagery & Terrain Elevation**:
   - Use verified offline NASA Blue Marble / Earth Observatory / USGS SRTM hillshade tiles stored in `assets/` and logged in `assets/registry.json`.
   - Keep raster overlays <= `2048px` wide for smooth Chromium frame decoding on 16 GB RAM systems; composite vector borders/routes on top using matching projection bounds.
3. **Historical Borders (Zero Fabrication)**:
   - Never guess or hand-draw historical empires or shifting borders. Load verified historical boundary GeoJSON/TopoJSON datasets (e.g., CShapes 2.0 for 1886–present state boundaries, or OpenHistoricalMap exports) and cite the exact dataset year and source on-screen.
4. **Regional Map Engines**:
   - Only introduce MapLibre/MapTiler/CesiumJS (documented in `.agents/skills/remotion-best-practices/remotion-maps/`) when a shot strictly requires vector tile zooming or 3D flight-simulator terrain.

## References

- D3 Geo projections: https://d3js.org/d3-geo/azimuthal#geoOrthographic
- Natural Earth / NASA Visible Earth / CShapes 2.0

## Validation

- Verify globe `clipAngle(90)` hides antipodal paths cleanly and historical border snapshots display dataset source + year on screen.
