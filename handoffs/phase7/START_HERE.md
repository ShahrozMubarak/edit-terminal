# GeoStudio Phase 7 — External Artwork Handoff (`handoffs/phase7/`)

Use this folder to generate optional high-craft external illustrations (e.g., in ChatGPT Work) and import them straight into GeoStudio without modifying engine code.

## Contents
1. `STYLE_DIRECTION.md` — Hand-drawn editorial caricature style, palette, and joint-overlap rules.
2. `ASSET_REQUESTS.json` — Exact `RIG_PART_IDS`, dimensions, alpha requirements, expressions, and priority order.
3. `PROMPTS.md` — Copy-paste single-asset prompts with consistency and negative constraints.
4. `IMPORT_AND_TEST.md` — Exact destination paths, `POST /api/assets/import-pack` command, and verification test.

## Current Status
- **Built-in Phase 7B/7C Local Pack**: Genuine hand-drawn vector SVG narrator rig parts, props, and layered editorial backgrounds are being generated locally under `public/packs/` so all software and visual integration gates work offline.
- **External Dependency (Optional / Owner-Supplied)**: Reference caricatures (`image.webp`, `image(1).webp`, `image(3).webp`–`image(8).webp`) and any ChatGPT Work raster leader caricatures remain pending owner upload to `docs/references/characters/`.

