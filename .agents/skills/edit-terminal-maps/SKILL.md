---
name: edit-terminal-maps
description: Direct map animation, geographic zooms, camera keyframes, narration pacing, transparent PNG overlays, real photos, territory masks, routes, borders, satellite terrain, historical changes and globes.
---

# Animate geography

For every animated map, use [shot timing and camera keyframes](references/map-direction.md). Plan a relevant photographic or transparent cutout layer when it helps the brief. Use [the overlay recipes](references/map-overlays.md) for masks, anchors and portrait framing. Consult [the reference studies](references/map-studies.md) for inspiration. Always create original compositions. For vertical narratives involving object journeys, political transfers or an island economy, study the relevant [visual board](../../../docs/references/map-animation/README.md) before choosing a shot pattern. These original diagrams illustrate staging, not factual geography or observed reference footage.

1. State the geographic question, date, region, projection and source. Check coordinates in longitude, latitude order. Verify IDs against the local atlas using [ISO and projection notes](references/iso-and-projections.md).
2. Start with the [map engine](../../../docs/MAP_ENGINE_V2.md) and [CinematicMapV2](../../../src/components/map/v2/CinematicMapV2.tsx). Follow [cartography and camera choreography](references/cartography.md) for highlights, disputed lines, geodesics, tilt, labels and timed arrows.
3. Establish orientation, move toward the named location, then reveal one change. Keep the target visible through the pan. Draw the route through verified waypoints and hold the destination long enough to read. Use color with a label or pattern and reserve brightness for the active edge.
4. For a dated border, relief layer or orbital shot, consult [terrain and globes](references/terrain-and-globes.md) and the [Earth engine](../../../docs/EARTH_ENGINE.md). Match vector and raster projections. Use [3D setup](../edit-terminal-motion-graphics/references/3d.md) only for WebGL work.
5. Apply the production rules in [editorial overlay patterns](references/map-overlays.md#editorial-overlay-patterns). Make the map the dominant visual: one focal point, minimal large labels, restrained textured terrain, relevant transparent cutouts or real footage rather than generic icons. Introduce overlays on their narration cue and remove them before a competing focus arrives. Never confuse routes, area fills and population-density evidence.
6. For an object-led journey, retain origin and destination through the route, use one symbolic prop with a point anchor, and reveal the arrival before cutting. For territorial transfers, use same-projection dated before/after boundaries and a held camera. For a small-island or resource story, establish location globally, preserve the island silhouette, then reveal independently verified resource, economy and environmental layers in successive beats.
7. Inspect start, midpoint and destination. Test route length, coastline crossings, date and source, occluded globe paths and label collisions at the closest zoom. Watch at normal speed and at phone size; reject small text, unnecessary headings, visual clutter, misplaced imagery and jitter. Verify data-backed overlays separately from illustrative artwork.

## Cross-skill visual reference workflow

For geographic sequences, consult the [cross-skill reference routing](../../../docs/references/reference-routing.md) to select an observed study or clearly labeled original board. Coordinate terrain, cutouts, actor overlays, one focal label and cutaway return pose with the relevant skill; verify source data and camera registration rather than copying a sample.

## Shot continuity

Save the camera and a landmark before cutting to a mechanism. Reuse both for the return. Distinguish a plan from verified coverage with separate masks and disclose illustrative geometry.
