# GeoStudio — Contextual Visual Editors (Phase 6C)

All visual controls in the GeoStudio Local App edit the exact underlying `storyboard.json` and `EpisodeManifestSchema` fields—unsupported properties are never exposed.

## Supported Contextual Controls (`app/components/VisualEditors.tsx`)
- **Shared Stage Controls**: Safe-margin overlay toggle (`80px` horizontal, `64px` vertical title-safe zone), transition type (`cut`, `fade`, `slateWipe`, `wipeLeft`, `slideRight`, `matchZoom`, `paperReveal`) + duration frames, and **Save Template** (persists data-only reusable scene templates in `assets/scene-templates.json`).
- **Map (`cinematic-map-v2`)**: Region preset (`hormuz`, `taiwan-strait`, `eastern-europe`, `mediterranean`), map style (`satellite`, `strategic-dark`, `historical-paper`), camera start/end zoom.
- **Earth (`earth-globe`)**: Earth theme (`satellite`, `strategic-dark`, `historical-paper`), render mode (`webgl` | `2d-fallback`).
- **Cartoon (`cartoon-scene`)**: Environment preset, time of day (`day`, `dusk`, `night`), lead actor expression & animation preset (from `CARTOON_EXPRESSIONS` / `CARTOON_ANIMATION_IDS`), and 21-slot `RIG_PART_IDS` reference.
- **Archival (`archival-scene`)**: Camera parallax pan X/Y and provenance authenticity badge visibility.
- **Graphics (`graphics-scene`)**: Graphics headline, stat value, and unit.

