# GeoStudio Visual Style Guide

GeoStudio establishes an original geopolitical documentary visual identity inspired by editorial cartography, vector cutouts, and data journalism—without copying any creator's proprietary artwork or branding.

## Centralized Brand Palette (`src/theme/brand.ts`)

| Token | Hex | Role |
| --- | --- | --- |
| `background` | `#081423` | Deep ocean canvas & primary backdrop |
| `secondaryBackground` | `#101F33` | Elevated briefing cards, lower thirds, label pills |
| `land` | `#34495E` | Default landmass fill for neutral countries |
| `primaryText` | `#F1F5F9` | Headlines, body text, primary geographic labels |
| `goldAccent` | `#E5B75B` | Trade routes, strategic hub highlights, key metrics |
| `conflictAccent` | `#C85C5C` | Chokepoints, contested borders, risk callouts |

## Typography System (1920x1080)

- **Editorial Display (`Georgia, 'Times New Roman', serif`)**: `64–72 px`, line-height `1.06`, tracking `-0.02em`, `text-wrap: balance`.
- **UI & Lower Thirds (`'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif`)**: `28–38 px` headings, `20–24 px` body (`1.45` line-height).
- **Telemetry & Citations (`'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`)**: `14–18 px` with `tabular-nums`.

## Motion & Framing Rules

- **Safe Margins**: `80 px` horizontal, `64 px` vertical (`1760x952` safe frame).
- **Approved Curves**: `Easing.bezier(0.22, 1, 0.36, 1)` for UI/text settles; `Easing.inOut(Easing.cubic)` for map pan/zoom; `damping: 200` springs for crisp card entrances.
- **Disallowed**: Bounce/elastic easings, neon bloom glows, floating particle dust, and typewriter text reveals.

## Phase 4A Map Engine V2 Environments (`src/components/map/v2/`)

| Style ID | Visual Environment | Ocean & Relief Treatment | Typography & Chrome |
| --- | --- | --- | --- |
| `satellite` | Cinematic satellite documentary | NASA Blue Marble 4K + Natural Earth 1:50m shaded relief + radial edge-feathered `1:10m` Hormuz insert | Floating sans/serif titles over corner scrim + `paintOrder` stroke-halo labels (no pill boxes) |
| `strategic-dark` | Dark geopolitical briefing | Deep navy ocean (`#06101D`) + sculpted charcoal-slate mountain relief + subtle hatched/cyan/gold highlights | Floating editorial serif display, dual shipping lanes, minimal chokepoint width callout |
| `historical-paper` | Archival engraved parchment | Warm aged vellum land + sepia mountain relief + faded crimson/gold washes | Engraved double-ruled neatline, alternating degree bars, geometric Compass Rose, sepia italics |

- **Post-Processing Layer (`CinematicPostLayer`)**: Subtle atmospheric horizon rim haze, controlled peripheral vignette, deterministic `256x256` PNG grain tile offset per frame (`0.03–0.05` alpha, no heavy `<feTurbulence>`), and editorial floating titles.

## Phase 4B 3D Earth Environments (`src/components/earth/`)

| Theme ID | Visual Surface & Lighting | Atmosphere & Backdrop | Border & Route Policy |
| --- | --- | --- | --- |
| `satellite` | NASA Blue Marble day texture blended with Natural Earth bump hillshading, ocean specular glint, Fair Clouds & Black Marble city lights across the solar terminator | Blue Fresnel orbital rim (`#4EA8FF`) on `#030812` space backdrop | Modern `1:50m` borders, gold maritime lanes, light-blue great-circle/aviation arcs |
| `strategic-dark` | Sculpted slate relief sphere with elevated fill legibility & muted night accents | Cyan-navy atmospheric limb (`#38BDF8`) on `#050C17` backdrop | Modern `1:50m` borders + synchronized equirectangular `CanvasTexture` country fills |
| `historical-paper` | Warm parchment equirectangular surface shader with sunlit topographic relief | Muted sepia limb (`#D6AA72`) on `#19130D` archival backdrop | **`coastline-only` enforced** (`land-50m.json`), zero modern borders, crimson trade lanes |

- All textures are configurable via replaceable theme slots (`textureOverrides`) for future custom/GPT-designed artistic libraries.

## Phase 4C Asset-Independent Cartoon Engine (`src/cartoon/`, `src/components/cartoon/`)

- **Visual Direction**: Clean dark-outlined editorial cutout characters with expressive brows, articulated multi-joint limbs, layered 6-plane parallax backdrops (`historical-village`, `meeting-room`, `desert-landscape`, `medieval-castle`, `modern-city`, `maritime-port`), and high-contrast comic speech bubbles (`#F8FAFC` card / `#081423` ink border).
- **Editorial Chrome & Mobile Legibility**: Unboxed left-corner serif titles over a localized gradient scrim paired with crisp `19 px` UI dialogue bubbles and `tabular-nums` citations in the `80x64` safe margin.
- **Asset-Independence Contract**: All 21 anatomical bone slots (`RiggedCharacter`), 6 environment depth layers (`layerAssetOverrides`), and props (`assetSrc`) accept external transparent RGBA PNG or vector SVG files via `public/` + `staticFile()` without modifying bone kinematics, expressions, or lip-sync evaluators.
