# GeoStudio — Asset Pack Import & Rollback Rules (Phase 6C)

## Supported Formats & Security Validation (`server/geostudio-server.mjs`)
- **Allowed extensions**: `.png`, `.jpg`, `.jpeg`, `.webp`, `.svg`, `.woff2`.
- **Bounded paths**: `packId` must match `^[a-z0-9][a-z0-9-]{1,62}$`; `filename` cannot contain `/`, `\`, or `..`. Every write is verified via `resolveSafeSubpath()` inside `public/packs/<packId>/`.
- **SVG safety check**: Any SVG containing `<script`, `javascript:`, or inline `on*=` event handlers is rejected with HTTP `400`.
- **Provenance & Font licensing**: Every imported asset requires `id`, `source`, and `license` (fonts `.woff2` enforce license + source metadata). Entries are registered atomically in `assets/registry.json`.

## Replacement & Rollback
- `POST /api/assets/replace`: Copies the existing registered asset file into `assets/.backups/<assetId>.bak` before writing the replacement bytes.
- `POST /api/assets/rollback`: Restores the exact backed-up bytes for `assetId` without modifying scene timelines, rigs, or IDs.

