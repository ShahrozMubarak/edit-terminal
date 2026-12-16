---
name: geostudio-assets-licensing
description: >-
  Guides open-source and public-domain asset discovery, license and
  commercial-use verification, SVG/PNG optimization, offline caching, and
  assets/registry.json maintenance. Activate when sourcing maps, icons, fonts,
  imagery, or updating the asset registry.
---

# GeoStudio Asset Discovery, Optimization & Licensing

Use this skill whenever adding external imagery, GIS files, icons, fonts, or audio to the workspace.

## Approved Primary Asset Sources

| Category | Source | Typical License | Commercial Use |
| --- | --- | --- | --- |
| Vector Boundaries | Natural Earth (`world-atlas`), OpenStreetMap | Public Domain / ODbL | Yes (ODbL requires share-alike/attribution for OSM extracts) |
| Satellite & Elevation | NASA Earth Observatory, USGS | Public Domain (US Govt) | Yes (credit NASA/USGS) |
| Icons & Emoji | Lucide (`ISC`), OpenMoji (`CC BY-SA 4.0`), Font Awesome Free (`CC BY 4.0` / `MIT`) | Permissive / Attribution | Yes (attribution for CC BY / CC BY-SA) |
| Typography | Google Fonts (`@remotion/google-fonts` / local WOFF2) | SIL Open Font License (`OFL-1.1`) | Yes |
| Historical Archives | Wikimedia Commons (verify per-file tag: PD / CC0 / CC BY) | Per-file | Verify individual file page before downloading |

## Mandatory Intake Checklist

1. **Verify Individual License**: Never assume a whole site is public domain. Inspect the exact file's license tag, commercial permission, and attribution wording before saving locally.
2. **Offline Local Storage**: Store approved assets under `assets/` (or `public/`) — never hotlink remote URLs inside compositions.
3. **16 GB RAM Optimization**:
   - Keep raster textures <= `2048px` wide (`WebP`/`PNG`/`JPEG`) unless zooming tightly into a regional satellite tile.
   - Strip editor metadata/comments from SVGs; prefer `world-atlas/countries-110m.json` (~110 KB) for global views and `50m` only for regional closeups.
4. **Register Every Asset**: Add an entry to `assets/registry.json` with `id`, `localPath`, `sourceUrl`, `license`, `commercialUse: true`, `attribution`, and `verifiedDate`.

## Validation

- Parse `assets/registry.json` as valid JSON and confirm every `localPath` exists in the repo or `node_modules`.
