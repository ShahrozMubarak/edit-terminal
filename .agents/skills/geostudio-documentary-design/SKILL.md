---
name: geostudio-documentary-design
description: >-
  Enforces GeoStudio visual identity, centralized brand tokens, documentary
  typography, color contrast, 16:9 title-safe layout grids, lower thirds, and
  editorial compositing. Activate when styling compositions, titles, cards,
  maps, or UI overlays.
---

# GeoStudio Documentary Design & Art Direction

Use this skill to maintain consistent editorial documentary craft across every GeoStudio composition.

## Authoritative Brand Palette (`src/theme/brand.ts`)

Always import colors and typography from `src/theme/brand.ts` — never hardcode scattered hex values:

- **Background (Deep Ocean / Night Slate)**: `#081423`
- **Secondary Background (Panel / Card Surface)**: `#101F33`
- **Landmass Fill**: `#34495E`
- **Primary Text**: `#F1F5F9`
- **Gold Accent (Routes, Key Metrics, Primary Highlights)**: `#E5B75B`
- **Conflict Accent (Chokepoints, Alerts, Contested Zones)**: `#C85C5C`

## Typography & Layout Standards (1920x1080)

1. **Title-Safe Margins**: Keep critical titles, lower thirds, and source footers inside `80 px` horizontal and `64 px` vertical margins (`1760x952` safe zone).
2. **Editorial Type Hierarchy**:
   - **Display / Scene Headline**: `64–76 px`, bold editorial serif (`Georgia, 'Times New Roman', serif` or bundled Google Font), tight line-height `1.05`, tracking `-0.02em`.
   - **Section / Lower Third Title**: `32–40 px`, clean geometric sans (`'Inter', 'Helvetica Neue', Arial, sans-serif`), crisp weight `700`.
   - **Body / Explanatory Callout**: `22–26 px`, line-height `1.45`, max width `58ch`.
   - **Telemetry / Coordinates / Citations**: `16–18 px` monospace (`'JetBrains Mono', ui-monospace, monospace`) with `tabular-nums`.
3. **Contrast & Legibility**: Maintain >= `4.5:1` contrast on text over map backgrounds by placing copy inside `#101F33` panels at `0.88–0.94` opacity with a subtle `1px solid rgba(241, 245, 249, 0.14)` border.
4. **Source Attribution**: Include a quiet bottom-left or bottom-right citation pill (`14–16 px`, muted `#94A3B8`) crediting data sources on every data or map scene.

## Validation

- Inspect rendered `1920x1080` stills at 100% scale to confirm zero text clipping, >=4.5:1 readability over land/ocean, and balanced whitespace.
