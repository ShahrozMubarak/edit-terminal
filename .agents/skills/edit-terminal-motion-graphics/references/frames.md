# Frame recipes for Edit Terminal

Keep these helpers pure. Pass the composition frame and fps or a sequence-local frame with its matching start. Keep images local, use Remotion Img and load the exact fonts before measuring type.

## A query with a visible finish

Use a grapheme list for multilingual copy. Give the space before the second word a slightly longer pause. The caret follows the text in inline flow. Keep enough width for the full query plus the icon and caret.

```tsx
function queryState(frame: number, fps: number, start: number, query: string) {
  const chars = Array.from(new Intl.Segmenter(undefined, {
    granularity: 'grapheme'
  }).segment(query), part => part.segment)
  let elapsed = 0
  const stops = chars.map((ch, i) => {
    elapsed += ch === ' ' ? 0.15 : [0.065, 0.09, 0.075][i % 3]
    return Math.round(elapsed * fps)
  })
  const f = frame - start
  const count = stops.filter(stop => f >= stop).length
  const submit = Math.round((elapsed + 0.29) * fps)
  return {
    value: chars.slice(0, count).join(''),
    caret: f >= 0 && f < submit,
    pressed: f >= submit && f < submit + Math.ceil(fps * 0.1),
    results: f >= submit + Math.ceil(fps * 0.1),
    taps: stops.map(stop => start + stop)
  }
}
```

Render the value in a single-line flex row with a 3–5 px wide caret next to it. Give the submit control a brief press using the returned state. Place sound on selected tap frames, never trigger audio from a React effect. Check the empty field, first character, completed query, press and result.

## A moving subject across two layouts

Record the item's center and size in composition pixels in each layout. Remove the duplicate in each layout during the handoff and render one shared layer above both. Let the page change underneath it.

```ts
type Pose = {x: number, y: number, width: number, angle: number}
function handoff(a: Pose, b: Pose, frame: number, start: number, frames: number) {
  const u = Math.max(0, Math.min(1, (frame - start) / Math.max(1, frames)))
  const k = u * u * (3 - 2 * u)
  const mix = (x: number, y: number) => x + (y - x) * k
  return {
    left: mix(a.x, b.x), top: mix(a.y, b.y), width: mix(a.width, b.width),
    transform: 'translate(-50%, -50%) rotate(' + mix(a.angle, b.angle) + 'deg)'
  }
}
```

Use absolute positioning with a centered transform origin. Try 14 frames at 30 fps. Preserve the aspect ratio. Inspect frames at start minus one, start, midpoint, end and end plus one. If the object doubles, jumps or changes brightness, fix layer visibility and parent transforms before adding blur.

## Run and inspect

Replace PROJECT with the actual project ID. Select the output path reported by the render command.

```sh
npm run typecheck
npm run validate:skills
npm run geostudio -- render PROJECT --profile=1080p
npm run geostudio -- qa PROJECT
ffprobe -v error -show_entries stream=codec_name,width,height,duration,nb_frames -of json output.mp4
ffmpeg -hide_banner -i output.mp4 -vn -af ebur128=peak=true -f null -
```

Check real frames at the intended portrait or landscape dimensions. Verify that a muted viewer can state the problem, the improvement and the action to take. If a sentence or logo disappears at phone size, simplify the surrounding composition before increasing the scale.
