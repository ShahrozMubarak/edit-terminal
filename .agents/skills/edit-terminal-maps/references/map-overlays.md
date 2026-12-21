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

## Editorial overlay patterns

These reusable production rules are distilled from recent Mississippi, Strait of Malacca and Canada map-explainer iterations. Treat the examples as direction, not source assets or a template to reproduce. Choose the minimum combination that makes the current narration visible.

### Map-first composition

- Fill the frame with the geography when geography is the subject; reserve deliberate empty water or land for the main label, photo or statistic. Avoid a dashboard layout, stacked title bars, tiny text, repeated headings and boxed side panels.
- One dominant focal point per beat. Use one strong place name, figure or short phrase, not the same information repeated as a heading, subtitle and badge. Prefer large bold type with a consistent hierarchy and a fine contrast halo only where terrain requires it. A restrained editorial serif can be an intentional exception for a chapter or archival shot; do not mix typefaces at random.
- Default to deep navy/teal water, naturally colored textured terrain and one controlled matte highlight; grade subject photography to match. Preserve relief under the tint. Use restrained outlines and contact shadows for depth, not neon borders, large bloom, excessive saturation or repeated decorative icons.
- At 1080p, start around 48–72 px for focal geographic labels, 80–120 px for a hero figure, and 32–40 px for necessary supporting labels; adapt to actual words, aspect ratio, reading time and phone preview. Keep attribution readable. Do not shrink essential text to fit a crowded frame: remove or reframe other elements first.

### Select an overlay by what it explains

| Purpose | Preferred overlay | Avoid |
| --- | --- | --- |
| Country or region identity | Verified geographic silhouette, optionally textured or clipped with its flag; brief lift with a registered footprint | Freehand borders, a flag covering the entire map, thick sticker edges or multiple simultaneous flags |
| Port, river, industry or infrastructure | One rights-cleared transparent PNG of a relevant ship, landmark, equipment or other recognizable subject with an anchored leader; use real location photography when specific identity matters | Generic icon packs, random stock imagery, oversized vehicles suggesting literal real-world scale |
| Regional differences | Muted data-backed masks, soft terrain contrast, or a registered satellite close-up | Invented land-use shapes and neat rectangular raster seams |
| Population | Verified census/grid density or geocoded population data with units and vintage; a distance buffer only when the claim is about proximity | A glowing continuous border line posing as population distribution, or invented dots presented as census counts |
| Trade and movement | A clean animated route with distinct origin, destination and arrow direction; introduce alternative routes separately, with verified waypoints | Cross-country shortcuts for sea routes, excessive arrows, icons obscuring the passage |
| Climate and daily life | A short, geographically relevant photo or footage insert, for example Arctic landscapes, agricultural land or actual cities | Snowflakes, maple leaves, weather emoji and unrelated decorative symbols posing as evidence |

- For terrain detail, align any registered close-up raster to the map projection; check coastline, landmarks and bounds before feathering a seam. Match color and texture resolution across the zoom. Do not use an invented AI-generated map as boundary or density evidence.
- For transparent overlays, use original or rights-cleared high-resolution PNG/WebP assets with clean alpha. Preserve aspect ratio, trim invisible margins, match light direction, and keep a subtle contact shadow only if a lift is intended. Do not add card backgrounds. Never imply an illustrative cutout is an actual photograph of the named location. Keep assets replaceable and register provenance.
- A floating territory/flag/photographic mask is a graphic treatment, not data. Keep the true geographic footprint visible if it moves. Show disputed and historical borders according to verified sources and dates, not modern borders by default.
- Distinguish illustrative objects from scale-accurate geometry. Use an explicit illustrative inset when a ship or other object would be too small at geographic scale; do not obscure a narrow chokepoint. Match routes to the real geographic corridor.
- Verify facts independently of the design reference. For a Canada-style population piece, calculate any distance-to-border zone from a suitable geographic method, use actual population evidence and verify the year, denominator and distance definition; the Canadian Shield, climate and agriculture need their own verified layers when shown as spatial facts. For a strait story, distinguish actual traffic or trade data from an illustrative route and avoid claims that all world trade would stop.

### Timing and finishing

Use the existing [shot direction](map-direction.md) cue sheet. A short explainer can introduce a meaningful visual development roughly every 2–3 seconds, but do not cut or animate just to meet a timer. Establish the place, ease the camera into position, reveal the intended mask/route/cutout with the spoken cue, hold for comprehension, then clear the layer. Keep the overlay anchored throughout the camera move. Use brief eased entries rather than simultaneous spring bounces; settle numeric counters on the verified final value and hold it. Save and restore the camera pose after a relevant photo or B-roll cutaway.

Before delivery, inspect:

- Entire preview at normal speed on mute: can each shot communicate its geographic point without a paragraph?
- A phone-size preview: is the focal label immediately readable, including on textured land and near subtitles/player controls?
- Entry, maximum zoom and exit frames of each overlay: correct leader position, alpha edges, no clipping, no camera drift, no border misalignment, no low-resolution raster seams?
- Every data layer: distinguish density, distance buffers, administrative boundaries and directional routes; check units, source/year, geographic bounds and claims. Asset rights and credits must be recorded.
- Final frame of each beat: remove redundant text, duplicated symbols, overly bright accents and any asset that adds no geographic or narrative information.

These are editorial requirements, not new V2 renderer features. Use the existing composition/anchor approach above when a scene requires custom overlay wiring.
