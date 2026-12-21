# Cartography & Luminous Map Craft

Use this guide for accurate, offline, deterministic projected maps in Remotion using `d3-geo`, `topojson-client`, and `world-atlas`.

## Non-Negotiable Data Integrity Rules

1. **Never Fabricate Geographic Data**: Always load boundaries from verified datasets (`world-atlas/countries-50m.json` or `110m`, Natural Earth, OpenStreetMap). Never hand-draw country polygons or invent coordinates.
2. **Verify ISO Numeric IDs**: `world-atlas` keys features by ISO 3166-1 numeric string IDs (e.g., `"304"` Greenland, `"352"` Iceland, `"578"` Norway, `"752"` Sweden, `"246"` Finland, `"208"` Denmark, `"818"` Egypt, `"591"` Panama). Assert every highlighted ID exists in unit tests.
3. **Offline First**: Cache every satellite/terrain raster locally before rendering so frames remain 100% deterministic with zero runtime network dependencies.

## Approved Luminous Dual-World Palettes

| Mode | Ocean Gradient | Land Base | Active Territory Fills | Borders |
| --- | --- | --- | --- | --- |
| **Luminous Satellite** | `#083C52` deep → `#105F78` mid → `#1D839A` bright shelf | Sunlit Sentinel-2 RGB (`luma 1.08`, `sat 1.12`) | Coral-red `#DC4646` (translucent/blended over relief) | Crisp `#FFFFFF` (`2.6–3.2 / zoom`) |
| **Luminous 2.5D Relief** | `#4A869D → #5E9DB2` + subtle lat/lon graticule | Sunlit parchment `#D6CCA9 → #E2D9BA` + NW hillshade + 3D coastal drop shadow | Multiply-blended cobalt `#164AA8`, crimson `#D62828`, subordinate peach `#DFB6A8` | Crisp `#111820` (`2.0–2.6 / zoom`) |

**Banned:** Gloomy black/near-black ocean mud, heavy dark vignette scrims smothering the map, pill-box label clutter, and tiny unreadable text.

## Unified World Zoom & Screen-Constant Strokes

1. Convert TopoJSON to GeoJSON once at module scope.
2. Use **one continuous projection world** per film (`z5`, e.g., `2304×2560` matching cached EOX Sentinel-2 + Mapzen Terrarium tiles sub-pixel) so full-map establishing frames (`1.0×`) and tight country zooms (`2.4×–4.0×`) share identical coastlines and lighting.
3. **Multiply-blended territory fills** preserve mountain ridges and fjords beneath bold faction colors instead of pasting flat opaque stickers.
4. **Screen-constant SVG strokes**: inside the scaled camera group, always divide stroke widths by `zoom` (e.g., `strokeWidth={2.8 / zoom}`) so borders stay crisp and never bloat on close zooms.
5. **Thick layered routes**: render corridors with a wide translucent glow ribbon + bold core stroke + crisp highlight center + animated traveling pulse dots along verified waypoints.
6. **Disputed territories**: render dashed strokes with neutral annotation.

## References
- Reverse-engineering study: [map-study-oTTBp0g4eXw](../../../../docs/references/map-study-oTTBp0g4eXw/README.md)
- [ISO Codes & Projections Reference](./iso-and-projections.md)
- D3 Geo docs: https://d3js.org/d3-geo
- World Atlas: https://github.com/topojson/world-atlas

## Validation
- Assert referenced ISO numeric IDs exist in `world-atlas` and computed route distances are plausible.
- Inspect **both wide full-map and tight country-zoom stills** to verify brightness, crisp borders, relief visibility through fills, and zero visual jumps.
