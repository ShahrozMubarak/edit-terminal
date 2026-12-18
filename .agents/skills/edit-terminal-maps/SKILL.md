---
name: edit-terminal-maps
description: Animate maps, borders, geographic routes, labels, satellite terrain, historical territory changes and Earth or globe sequences using Edit Terminal.
---

# Animate geography

1. State the geographic question, date, region, projection and source. Check coordinates in longitude, latitude order. Verify IDs against the local atlas using [ISO and projection notes](references/iso-and-projections.md).
2. Start with the [map engine](../../../docs/MAP_ENGINE_V2.md) and [CinematicMapV2](../../../src/components/map/v2/CinematicMapV2.tsx). Follow [cartography and camera choreography](references/cartography.md) for highlights, disputed lines, geodesics, tilt, labels and timed arrows.
3. Establish orientation, move toward the named location, then reveal one change. Keep the target visible through the pan. Draw the route through verified waypoints and hold the destination long enough to read. Use color with a label or pattern and reserve brightness for the active edge.
4. For a dated border, relief layer or orbital shot, consult [terrain and globes](references/terrain-and-globes.md) and the [Earth engine](../../../docs/EARTH_ENGINE.md). Match vector and raster projections. Use [3D setup](../edit-terminal-motion-graphics/references/3d.md) only for WebGL work.
5. Inspect start, midpoint and destination. Test route length, coastline crossings, date and source, occluded globe paths and label collisions at the closest zoom.
