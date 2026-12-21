# Direct a map shot

Start with the sentence a viewer should understand on mute. Pick a stable landmark that survives the move. Write a cue sheet with the spoken word, time, focus, zoom, incoming layer, outgoing layer and evidence. If a map contributes no geographic information, choose a product shot, photo or diagram.

## Visual language

Default to ink navy water, muted relief, fine ivory type and one matte accent. Use powder blue to trace movement and a small warm mark for the turn in the story. Keep relief visible beneath a translucent tint. Try a short bright segment of coastline or two registration corners for emphasis. Avoid continuous glowing edges, high saturation and repeated flashes. Preserve existing documentary themes and adapt contrast to the brief.

For an original transition, let a verified silhouette lift slightly off the terrain. Leave a thin footprint on the map. Reveal a relevant photo through the lifted silhouette, then return it to the same coastline before the next pan. Use this once when it explains a relationship. A photo inside a shape is an illustration, never a geographic dataset.

## Decide when each layer earns its place

| Spoken cue | Picture and timing | What leaves |
| --- | --- | --- |
| A place is introduced | Establish the surrounding region. Begin the pan just ahead of the noun. Resolve its border as the camera slows, then place the name. | Clear unrelated names before acceleration. |
| A boundary or comparison matters | Keep the camera steady. Reveal one region, then the comparison with a second pattern or restrained color. | Dim the first region to a reference outline. |
| A verb describes movement | Draw from the verified origin on the verb. Lead the eye along the path, then reveal the destination as the line arrives. | Remove orientation helpers. Keep the origin visible if the comparison needs it. |
| A person, object or place becomes the subject | Introduce a cleared portrait, vehicle cutout or documentary photo after the location is legible. Give it a leader line or a separate editorial inset. | Lower nonessential label contrast. Never cover the geographic answer. |
| A number explains scale | Wait for the route or region to settle. Add one sourced measure and its unit next to the relevant feature. | Fade the illustration if it competes with the number. |
| The story returns from footage | Match the previous camera focus, scale and accent for 8–12 frames, then reveal the change. | End the clip cleanly and remove its source tag with it. |

These are alternatives. Pick the fewest layers needed. Keep one dominant movement at a time. A fast short can change emphasis every 1–2 seconds. A documentary can hold one region for 15–40 seconds with new information every 3–6 seconds. Let narration and reading time override these starting ranges.

## Worked example · 9 seconds at 30 fps

An illustrative line for a harbor story is “From the open sea, the route narrows here. At the harbor, the cargo changes hands.” Use a verified local route and matching port photo. The frames below are original design choices. Re-time to the actual performance.

| Local frames, end exclusive | Camera | Layers |
| --- | --- | --- |
| 0–24 | Hold the regional center at 1.0× | Coastline and one sea name. |
| 24–66 | Ease toward the passage at 1.85× | Clear the sea name early. Begin the focal border at 54 and finish at 72. |
| 66–96 | Lock the passage | Bring in its name at 73 over eight frames. Leave a reading pause. |
| 96–150 | Keep the frame fixed around both endpoints | Trace the route for 54 frames. Bring in the destination marker at 144 and its label at 152. |
| 150–174 | Hold | Let the eye find the endpoint. Retire the passage label before moving. |
| 174–204 | Push toward the harbor at 2.35× | Preserve a visible segment of the line for orientation. |
| 204–252 | Hold | Bring a cutout into the open water beside the port from 208–218. Use a short leader. Leave the port itself visible. |
| 252–270 | Keep the final pose | Release the cutout over eight frames, then cut on the next thought. |

Use local frame numbers. Convert each boundary independently with `Math.round(seconds * fps)`. If the narration shifts, move the associated markers together. If a move feels frantic, shorten its travel or remove a layer before increasing speed.

## Engine wiring

See [CinematicMapV2](../../../../src/components/map/v2/CinematicMapV2.tsx) and [camera evaluation](../../../../src/geo/camera.ts). Supply the following function with verified longitude/latitude pairs. Choose an overview centered on the actual raster. Check coverage at every zoom and verify that the entire route fits the middle hold.

```ts
type Place = [number, number]
function harborCamera(fps: number, overview: Place, passage: Place, port: Place) {
  const key = (at30: number, lonLat: Place, zoom: number) =>
    ({ frame: Math.round(at30 * fps / 30), lonLat, zoom, rotationDeg: 0 })
  return [
    key(0, overview, 1), key(24, overview, 1),
    key(66, passage, 1.85), key(174, passage, 1.85),
    key(204, port, 2.35)
  ]
}
```

The evaluator holds its last key. Identical poses at different times create a pause. It uses cubic ease-in-out by default. V2 keyframe props expose frame, lonLat, zoom and optional rotationDeg. Avoid passing unsupported easing fields. Use highlights with startFrame and borderDrawFrames, routes with startFrame and drawFrames, and locations with startFrame. For exits use a custom opacity envelope or sequence. Built-in location objects have no endFrame.

Use [the overlay recipes](map-overlays.md) for photo masks, PNGs, anchoring and portrait crops. Review every arrival and departure at normal speed, then inspect the frame before, on and after each handoff. Check both ends of a route, smallest phone labels, coast alignment, subtitle clearance, attribution and a silent viewing.
