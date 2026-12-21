# ISO 3166-1 Numeric IDs & Projections Reference

## Projection Selection Guide

| Shot Type | `d3-geo` Projection | Best For |
| --- | --- | --- |
| Global Geopolitical Overview | `geoNaturalEarth1()` | Balanced global continents without severe polar distortion |
| Regional / Continental Zoom | `geoMercator()` or `geoAzimuthalEqualArea()` | Accurate local angles/areas around a centered `rotate([-lon, -lat])` |
| Strategic 2D Globe | `geoOrthographic()` | Hemisphere views, polar routes, missile/flight arcs |

## Common ISO 3166-1 Numeric Codes in `world-atlas`

- `"840"` United States | `"156"` China | `"643"` Russia | `"276"` Germany | `"250"` France | `"826"` United Kingdom
- `"528"` Netherlands | `"818"` Egypt | `"887"` Yemen | `"682"` Saudi Arabia | `"364"` Iran | `"792"` Turkey
- `"356"` India | `"360"` Indonesia | `"702"` Singapore (present in `50m`, tiny island — represent via `[103.82, 1.35]` marker in `110m`) | `"392"` Japan | `"804"` Ukraine

## Verified Maritime Waypoints (WGS84 `[lon, lat]`)

- Rotterdam: `[4.48, 51.92]`
- Strait of Gibraltar: `[-5.35, 36.14]`
- Port Said / Suez Canal: `[32.30, 31.27]`
- Bab el-Mandeb Strait: `[43.33, 12.58]`
- Mumbai: `[72.88, 19.08]`
- Strait of Malacca / Singapore: `[103.82, 1.35]`
