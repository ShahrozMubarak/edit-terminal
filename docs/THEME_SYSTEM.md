# GeoStudio — Unified Theme System (Phase 4E)

GeoStudio separates visual aesthetics from scene timing, data, and animation via Zod-validated theme tokens in [`src/theme/themes.ts`](../src/theme/themes.ts) and [`src/theme/ThemeProvider.tsx`](../src/theme/ThemeProvider.tsx).

## Built-In Presets
1. `dark-documentary` — Deep navy (`#081423`), slate panels (`#101F33`), editorial ivory text (`#F1F5F9`), gold (`#E5B75B`) and conflict red (`#C85C5C`). Preserves the original `src/theme/brand.ts` identity.
2. `historical-paper` — Warm ivory (`#EFE6D5`), parchment surface (`#F7F1E3`), sepia ink (`#1A232E`), antique gold (`#9E6E1E`), and crimson (`#A63A3A`).
3. `cartoon-editorial` — Warm slate (`#162436`), cream ink (`#FFF9ED`), bold ochre (`#F0B43A`), coral (`#D95B5B`), and heavier ink panel strokes.

## Switching Themes
Set `themeId` (and optional `themeOverrides`) on any `EpisodeManifest`, or use `applyEpisodeTheme(manifest, 'historical-paper')`:
- Colors, fonts, strokes, and spacing switch automatically via `ThemeProvider`.
- Scene durations, frame counts, transition overlaps, data values, and animation curves remain strictly identical.

## Local Font Loading
`GeoStudioTheme.fonts.localFaces` accepts project-relative local font files under `public/` with required `license` and `source` provenance fields, injected as `@font-face` rules with `font-display: block` by `ThemeProvider`.

