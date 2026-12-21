---
name: edit-terminal-maps
description: Direct map animation, geographic zooms, camera keyframes, narration pacing, transparent PNG overlays, real photos, territory masks, routes, borders, satellite terrain, historical changes and globes.
---

# Animate geography

For every animated map, use [shot timing and camera keyframes](references/map-direction.md). Plan a relevant photographic or transparent cutout layer when it helps the brief. Use [the overlay recipes](references/map-overlays.md) for masks, anchors and portrait framing. Consult [the reference studies](references/map-studies.md) for inspiration. Always create original compositions.

1. State the geographic question, date, region, projection and source. Check coordinates in longitude, latitude order. Verify IDs against the local atlas using [ISO and projection notes](references/iso-and-projections.md).
2. Start with the [map engine](../../../docs/MAP_ENGINE_V2.md) and [CinematicMapV2](../../../src/components/map/v2/CinematicMapV2.tsx). Follow [cartography and camera choreography](references/cartography.md) for highlights, disputed lines, geodesics, tilt, labels and timed arrows.
3. Establish orientation, move toward the named location, then reveal one change. Keep the target visible through the pan. Draw the route through verified waypoints and hold the destination long enough to read. Use color with a label or pattern and reserve brightness for the active edge.
4. For a dated border, relief layer or orbital shot, consult [terrain and globes](references/terrain-and-globes.md) and the [Earth engine](../../../docs/EARTH_ENGINE.md). Match vector and raster projections. Use [3D setup](../edit-terminal-motion-graphics/references/3d.md) only for WebGL work.
5. Apply the production rules in [editorial overlay patterns](references/map-overlays.md#editorial-overlay-patterns). Make the map the dominant visual: one focal point, minimal large labels, restrained textured terrain, relevant transparent cutouts or real footage rather than generic icons. Introduce overlays on their narration cue and remove them before a competing focus arrives. Never confuse routes, area fills and population-density evidence.
6. Inspect start, midpoint and destination. Test route length, coastline crossings, date and source, occluded globe paths and label collisions at the closest zoom. Watch at normal speed and at phone size; reject small text, unnecessary headings, visual clutter, misplaced imagery and jitter. Verify data-backed overlays separately from illustrative artwork.
