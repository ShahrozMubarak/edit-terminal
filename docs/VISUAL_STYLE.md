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
