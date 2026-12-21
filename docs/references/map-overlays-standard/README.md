# Edit Terminal — Approved Map Overlays Visual Standard

> **Original Edit Terminal production standard (MIT)** — unlike third-party study-only frames in [map-study-oTTBp0g4eXw](../map-study-oTTBp0g4eXw/README.md), these four `1080×1920` plates are original Edit Terminal artwork and engineering proofs. Their visual grammar, palettes, shadows, typography, and SVG primitives may be reused directly in future productions.

## Archived Standard Plates

| File | Mode & Focus | What It Establishes |
| --- | --- | --- |
| `01-satellite-route-vessel.png` | Luminous Satellite (Wide North Atlantic) | Bright teal bathymetry (`#083C52 → #105F78 → #1D839A`) + sunlit Sentinel-2 land, north-of-Scotland cubic shipping corridor with chevrons, `ModernVesselSvg` cargo ship with V-wake, `FlagMedallion` badges (`Denmark`, `Nuuk` with leader), curved `3,530 km` distance arc, and clean unboxed bottom-left header over dark ocean. |
| `02-relief-illustrated-overlays.png` | 2.5D Sunlit Parchment Relief (Greenland / Iceland) | Airy cerulean ocean (`#4A869D → #5E9DB2`) + `10°` graticule, warm parchment hillshade with 3D coastal drop shadow, `VikingLongshipSvg` along the Norse voyage dashed trail, `WoodenSignpostSvg` casting a long diagonal shadow, embedded sepia serif `985 AD`, `Iceland` / `Brattahlíð` beacons, and dark atlas ink header (`#182C38`). |
| `03-relief-scandinavia-tactical.png` | 2.5D Relief Tight Zoom (Scandinavia / Kalmar Union) | Multiply-blended vivid crimson (`#D62828`) preserving mountain relief beneath bold `#111820` perimeter ink, 3 separated tapered golden maritime trade arrows (`buildTaperedArrow`) from Copenhagen to Bergen, Stockholm, and Turku, `ConcentricBeacon` city hubs, `RoyalCrownBadge`, and embedded `1397` serif typography. |
| `04-satellite-tilted-lifted-3d.png` | Perspective-Tilted Satellite + 3D Extrusion | Centered perspective tilt (`rotateX(12°) rotateZ(-2.5°)`) with seamless full-bleed ocean edges, physically lifted 3D extruded Greenland (recessed water socket, 10-step coral wall, relief-textured coral top, crisp white rim), upper-right atmospheric mist veil, and open-ocean architectural hair-leader callout (`2.16M km²` / `80% ICE COVER` + gold proportion bar + `FlagMedallion`). |

## Source Implementations

- **Stills composition**: `src/components/cinematic/MapOverlaysShowcase.tsx` (exports reusable `CleanSmallHeader`, `FlagMedallion`, `ConcentricBeacon`, `ModernVesselSvg`, `VikingLongshipSvg`, `WoodenSignpostSvg`, `RoyalCrownBadge`, and `buildTaperedArrow` with `progress = 1` animation support).
- **10s continuous animation**: `src/components/cinematic/NorthAtlanticMap10s.tsx` (300 frames, 30 fps, 3 directional motion-blur whips, animated route/vessel/arrow/3D-lift choreography; rendered proof at `out/north-atlantic-map-10s.mp4`).
- **Projection & geometry**: `src/geo/livingMapProof.ts` (full-bleed `2816×3328` `z5` Web Mercator grid `x=9..19, y=2..14`, cubic/quad route & tangent helpers, `COUNTRIES_Z5_VISIBLE`).
- **Asset scripts**: `scripts/prepare-living-map-proof.mjs` (EOX Sentinel-2 + Mapzen Terrarium separated `ocean`, `sat`, and `relief` PNGs) and `scripts/build-north-atlantic-audio.mjs` (synced `-14 LUFS` stereo pad + whip/cue SFX).

## Key Technical & Production Rules Proven Here

- **Mount hidden Remotion `<Img>` preloaders** for large raster PNGs referenced inside SVG `<image>` tags so `remotion still` / `render --sequence` never captures a mid-decode horizontal cutoff.
- **Exclude Antarctica (`id === '010'`)** from Web Mercator SVG `<clipPath>` geometry to prevent polar infinity paths.
- **Cull off-screen polygons (`COUNTRIES_Z5_VISIBLE`)** using `pathGen.bounds(f)` overlapping the raster margin so 300-frame renders stay fast and light on 16 GB RAM machines.
- **Scale strokes inversely by zoom (`strokeWidth / zoom`)** inside the single camera transform so coastlines and borders stay razor-sharp at every scale.
- **Bridge Satellite ↔ Relief modes and distant regions with directional motion-blur whips** (`feGaussianBlur` active only while blur > `0.2`) so hold frames stay sharp and transitions feel continuous.
- **Keep `public/map-proof/` rasters separated** (pure ocean bathymetry underneath + unmasked sunlit Sentinel-2 / parchment relief clipped to `world-atlas 50m` country polygons) so sub-glacial bedrock basins like Greenland's interior never flood blue.
