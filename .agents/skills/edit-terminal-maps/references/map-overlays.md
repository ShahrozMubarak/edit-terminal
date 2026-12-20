# Map layers and photographic inserts

## Pick the right material

- **A real location or event** — use an authentic, dated image from an appropriate archive, institution, photographer or supplied collection. Verify the caption and place. A generic image can illustrate a process if clearly identified as illustrative.
- **A person or object** — prefer one clean transparent PNG or WebP cutout. Match viewpoint, lighting, grain and scale. Crop transparent padding, inspect edges on dark and light fills, and use a short soft contact shadow. Keep a second cutout only when comparing two subjects.
- **A country or region** — project a verified feature, including islands and holes, to an SVG path. Reuse that same path for the contour and a clipPath around a photo or texture. If a PNG is required, rasterize the mask from this projection and record its bounds. Keep text and outlines live for sharp zooms.
- **Satellite imagery or data** — use a georeferenced raster with known bounds, projection, year and source. Check at least three non-collinear landmarks. A random map screenshot or an editorial photograph cannot establish a border.

Use [media intake](../../edit-terminal-broll-and-clips/references/licensing.md) and [the asset registry](../../../../assets/registry.json). Search for the specific place, date, subject and angle. Record source URL, photographer, license, credit, permitted edits and local file. Keep assets offline during render. Use a rights-cleared alternative when availability or permission is uncertain. Never import example video frames as finished assets.

## Bind each layer to the right coordinate system

Paint terrain, border fills, geographic textures, routes, markers, cutouts, place names and finally screen captions. Reserve a caption band and keep the main subject away from mobile player controls.

1. **Ground layer.** Draw geographic masks inside the map's camera group using the same atlas as the geography. In global-dive mode distinguish primary world coordinates from the nested regional raster transform. Never apply the camera twice.
2. **Point layer.** Project a verified location with primaryAtlas.projectPoint. If projection fails, omit the asset and report it. Inside the camera group translate to that point, counter-rotate and counter-scale the illustration. Keep a leader from the actual anchor to the nearest edge of the illustration. A picture's center over a capital can imply a false exact location.
3. **Screen layer.** Fix titles, captions, source credits and editorial photo insets outside camera transforms. Recompute the screen end of a leader on every frame using the same camera and shake. Hide or reposition an off-screen anchor. Do not clamp it to the edge as a fake location.

The existing V2 component has no PNG overlay prop. For custom work, extend the scene's SVG or compose a synchronized layer. The following helper returns the anchor in V2's 1920 × 1080 viewBox before any outer crop. Include rotation and shake, even during a fast transition.

```ts
function screenAnchor(
  point: readonly [number, number],
  cam: {focusX:number, focusY:number, zoom:number, rotationDeg:number},
  shake = {x:0, y:0, rotationDeg:0}
) {
  const a = (cam.rotationDeg + shake.rotationDeg) * Math.PI / 180
  const dx = (point[0] - cam.focusX) * cam.zoom
  const dy = (point[1] - cam.focusY) * cam.zoom
  return {
    x: 960 + shake.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: 540 + shake.y + dx * Math.sin(a) + dy * Math.cos(a)
  }
}
```

For portrait work, reframe the geography and place labels for the actual safe area. If using a centered cover crop, multiply both coordinates by `s = Math.max(width / 1920, height / 1080)`, then add half the leftover width and height respectively. The x offset is negative in portrait. Recheck the anchor after cropping. If essential geography drops out, split the move or author a portrait projection.

## Choreograph a cutout

Allow the map to settle. Fade and ease the image from 96% to full size over 8–12 frames at 30 fps. Use the same pivot as the leader tip. Hold through the spoken noun. Remove it over 6–10 frames before a new focus competes. If a real image takes over, match a horizon or silhouette into the next shot, then return to the saved map pose. Match footage with [the clip guide](../../edit-terminal-broll-and-clips/references/long-form.md).

For a lifted territory, keep a registered footprint and let only the duplicate move. Use a unique, deterministic SVG mask ID per scene and feature. Inspect holes, alpha seams, sharpness at maximum zoom and label overlap halfway through the move. Show displaced or magnified islands as labeled insets.
