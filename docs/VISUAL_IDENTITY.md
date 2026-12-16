# GeoStudio — Channel Visual Identity Specification (Phase 7A)

**Status**: Provisional & reversible creative direction (owner review pending; prior `dark-documentary`, `historical-paper`, and `cartoon-editorial` presets remain preserved).  
**Reference Images Reviewed**: None on disk (`docs/references/characters/` is currently empty; specification follows Section 3.4 written caricature direction).

## 1. Unified Channel Aesthetic
GeoStudio blends four documentary mediums into one coherent editorial grammar:
1. **Cinematic Geography**: High-contrast dark navy oceans (`#081423`) or aged ivory parchment (`#EFE6D5`), subtle terrain relief, crisp stroke-halo labels, and verified Natural Earth / NASA Blue Marble coastlines.
2. **Hand-Drawn Editorial Caricatures**: Warm, expressive ink-contour characters with controlled line-weight variation, restrained paper/hatching shading, broad readable color blocks, and strong silhouettes (replacing flat geometric placeholders).
3. **Archival Collage**: Crisp RGBA cutouts with subtle paper borders and grounded drop shadows over maps and photographic plates, explicitly badged (`ARCHIVAL SOURCE` vs `DEMONSTRATION LAYOUT`).
4. **Analytical Data Graphics**: Zero-baseline bar charts, square-root area comparisons, and clean timelines with tabular numerals, explicit units, and source footers.

## 2. Semantic Color System (`assets/themes/geostudio-editorial-v2.json`)
| Semantic Role | Dark Documentary | Historical Paper | Usage |
| --- | --- | --- | --- |
| Ocean / Canvas | `#081423` | `#C2CFD6` | Global & regional water, stage backdrop |
| Surface / Card | `#101F33` | `#F7F1E3` | Panels, lower thirds, chart containers |
| Landmass | `#34495E` | `#D6C7AA` | Neutral territory fill |
| Selected / Highlight | `#E5B75B` | `#9E6E1E` | Primary routes, active countries, key metrics |
| Conflict / Alert | `#C85C5C` | `#A63A3A` | Chokepoints, contested zones, warnings |
| Primary Ink | `#F1F5F9` | `#1A232E` | Headlines, body copy, ink contours |
| Muted Ink | `#94A3B8` | `#4F5B66` | Captions, citations, secondary labels |

## 3. Typography & Licensing
- **Display Serif**: `Georgia, 'Times New Roman', serif` (system safe; optional local replacement: *Newsreader* or *Playfair Display*, SIL Open Font License 1.1).
- **Editorial UI Sans**: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif` (optional local `.woff2`: *Inter*, SIL OFL 1.1).
- **Telemetry & Citations Mono**: `'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace` (optional local `.woff2`: *JetBrains Mono*, SIL OFL 1.1).
- **Readability Floor**: Minimum `20px` captions and `18px` body text on `1920×1080` so text stays legible on `390px`-wide mobile previews.

## 4. Hand-Drawn Character Direction (Section 3.4 Compliance)
- Organic tapered ink outlines (`#141E2B`), spatially stable across frames (zero random per-frame line jitter).
- Distinct facial proportions (brows, nose bridge, jaw, hair silhouette) rather than identical heads with swapped hair.
- Simplify tiny facial wrinkles and dense textures in medium/wide shots; reserve finer ink hatching for close-ups.
- 15–20% rounded overlap behind rotating FK joints (`RIG_PART_IDS`) so animation never opens seam gaps.
- True alpha transparency (RGBA PNG or clean editable SVG); never bake checkerboards or wrap rasters inside SVGs.

