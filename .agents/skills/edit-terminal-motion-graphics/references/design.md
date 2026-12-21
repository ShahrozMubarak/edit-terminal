# Documentary Design & Art Direction

Use this guide to maintain consistent editorial documentary craft across every GeoStudio composition.

## Authoritative Brand Palette (`src/theme/brand.ts`)

Always import colors and typography from `src/theme/brand.ts` — never hardcode scattered hex values:

- **Background (Deep Ocean / Night Slate)**: `#081423`
- **Secondary Background (Panel / Card Surface)**: `#101F33`
- **Landmass Fill**: `#34495E`
- **Primary Text**: `#F1F5F9`
- **Gold Accent (Routes, Key Metrics, Primary Highlights)**: `#E5B75B`
- **Conflict Accent (Chokepoints, Alerts, Contested Zones)**: `#C85C5C`

## Typography & Layout Standards (1920x1080 / 1080x1920)

1. **Title-Safe Margins**: Keep critical titles, lower thirds, and source footers inside `80 px` horizontal and `64 px` vertical margins (`1760x952` safe zone; generous vertical safe bands on `9:16` Shorts).
2. **Editorial Type Hierarchy**:
   - **Display / Hero Headings (`BRAND.fonts.displaySans`)**: Apple-clean grotesque (`'Inter Tight Variable', -apple-system, 'SF Pro Display', 'Inter Variable', sans-serif`), tight line-height `0.95–1.05`, tracking `-0.035em`. Keep focal headings strictly **max 2 words** with masked upward reveals.
   - **Editorial Water / Archival Accent (`BRAND.fonts.displaySerif`)**: Restrained italic serif (`Georgia, 'Times New Roman', serif`) only for etched sea names, chapters, or archival headlines.
   - **Hero Statistics**: `110–176 px` bold tabular numerals (`tabular-nums`), unboxed over directional scrims.
   - **Supporting / Geographic Labels**: `28–42 px` crisp sans (`>= 4.5:1` contrast via soft directional scrim or optical drop shadow—avoid thick black comic strokes and pill boxes on cinematic shorts).
   - **Telemetry / Citations**: `18–20 px` clean muted sans/mono with `tabular-nums`.
3. **Contrast & Unboxed Staging**: For cinematic shorts and documentaries, float typography directly over darkened negative space or subtle directional gradient scrims rather than heavy card boxes or red sticker pills. Use `#101F33` panels only for dedicated briefing/data layouts.
4. **Architectural SVG Explanations**: Build mechanisms (locks, cutaways, flows) with layered frosted glass, brushed steel, volumetric gradients, reflections, and calibration calipers—never flat rectangular blocks.
5. **Source Attribution**: Include a quiet bottom citation (`18–20 px`, muted `#9EB3C2`) crediting verified sources on every data or map scene.

## Validation

- Inspect rendered `1920x1080` stills at 100% scale to confirm zero text clipping, >=4.5:1 readability over land/ocean, and balanced whitespace.
