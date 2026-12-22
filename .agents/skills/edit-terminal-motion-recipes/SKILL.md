---
name: edit-terminal-motion-recipes
description: Build and test frame-accurate Remotion transitions, smooth keyframes, angled cameras, tracked overlays, transparent PNG styling, fast match cuts, radial bursts and shared-object morphs. Use when a shot needs working code or a motion reference.
---

# Direct a transition around one subject

For frame timings and subject continuity, choose one of the [13 motion studies](../../../docs/references/motion-reel-analysis/README.md).

See the [animation source guide](../../../animation-library/README.md) for the map, documentary and commercial examples.

Choose one thing the eye should follow. Mark its position before and after the cut. Use the [two Reel studies](references/README.md) to open just the matching pair or trio of screenshots. Keep narration, cut cues and reveal order intact. For broader art direction, use [motion graphics](../edit-terminal-motion-graphics/SKILL.md) and the [shared study index](../../../docs/references/reference-routing.md).

For a fast personal intro, speed ramps, shutter blur or beat cuts, open [Shary Velocity](../../../projects/shary-velocity/README.md). Choose one four-frame strip and trace the matching function before adapting it.

## Run the rehearsal

From the repository root, with dependencies installed, open the isolated [entry point](examples/entry.tsx). Choose PassageWide or PassageTall. Both run for 6.5 seconds at 30 fps. This entry leaves the editor's composition list unchanged.

```sh
npx remotion studio .agents/skills/edit-terminal-motion-recipes/examples/entry.tsx
npx remotion render .agents/skills/edit-terminal-motion-recipes/examples/entry.tsx PassageTall out/passage-tall.mp4 --scale=0.5 --concurrency=2
```

## Choose a recipe

Use the [worked scene](examples/Rehearsal.tsx) to see how the [layers](examples/layers.tsx) consume [motion functions](examples/motion.ts). Adapt only the pieces that explain the next beat. The times below belong to the example.

| Seconds | Job | Implementation and tuning |
| --- | --- | --- |
| 0–2.16 | Move from a banked view to a level poster | Use CameraPlane on the set. Animate pitch 34° → 0°, yaw −18.7° → 0°, roll −8.16° → 0° and zoom 0.82 → 1. The short side sets lens distance. Keep text flat when it must remain readable. |
| 0.14–1.32 | Lift a PNG and track its cargo | Use Cutout with paper, archive or clean styling. Apply positive Z to the wrapper. Feed the same Z and camera to project(). Draw Leader outside the camera so its stroke and type stay crisp. |
| 2.16–2.52 | Turn the sun into a compass | Set Iris.origin to the old disc center. Move the new disc from there to its hero pose. Burst sits behind the disc for the change in background. Keep the incoming frame opaque. |
| 2.16 / 2.70 / 3.10 / 3.52 | Cut on a shape | Keep the gold silhouette fixed through bearing, beacon and vessel. Swap only the interior and the word. cutAt() gives each beat a local frame for its entrance. |
| 3.95–4.55 | Shrink the hero into a row | Interpolate center, size and radius together with flight(). Positive bend arcs right. Reveal the row underneath after the hero clears the text. |
| 5.10–5.88 | Gather the surrounding PNGs into one mark | Orbit staggers the start and softens the moving edges. Draw the seal last. Hold the final read through 6.5 seconds. |

## Adapt a shot

Keep one time origin per move. Inside a Remotion Sequence, useCurrentFrame() is already local. These examples assume the helpers live beside the shot.

```tsx
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {cutAt, track} from './motion';
import {Cutout} from './layers';

const push = track([0, .91], [.32, .97], [.84, 1.08], [1.12, 1.08]);
const files = ['archival/demo-vessel-cutout.png', 'archival/demo-beacon-cutout.png'];

export function Insert() {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const {index} = cutAt(frame, fps, [0, .46]);
  return <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center'}}>
    <div style={{transform: `scale(${push(frame / fps)})`}}>
      <Cutout file={files[index]} width={Math.min(width, height) * .62} style="archive"/>
    </div>
  </div>;
}
```

- For a through move, keep neighboring values moving in the same direction. Shared slopes avoid braking at every key. Repeat a value for a hold. Use the brand settle curve for a short label.
- For a map, project coordinates into the map plane first. Subtract half the viewport from the point before project() and add it back afterward. A north-up view uses zero pitch, yaw and roll. For a close oblique insert, start at pitch 25°, yaw −12°, roll 0°. Keep the camera lens beyond the nearest plane.
- For a fast cut, align the subject on the last outgoing and first incoming frames. Try 0.4 seconds for an icon change. Lengthen any beat that introduces a new name or claim. Trim the effect if it hides the reveal.
- Use a cleared transparent asset under public/. The rehearsal uses the two existing archival cutouts in the [asset registry](../../../assets/registry.json). Keep study frames outside production.

## Check the result

Scrub frames 64–76 for matte edges, 80–81 and 92–93 for anchor drift, 118–137 for duplicated artwork and 153–177 for a clean collapse. Inspect both crops at phone size, muted and then with the intended audio. Check in reverse order to catch stateful animation.

Run the helper tests with Node 22.18+ or 24 and typecheck the isolated entry separately from the application.

```sh
node --test .agents/skills/edit-terminal-motion-recipes/examples/motion.test.mjs
npx tsc -p .agents/skills/edit-terminal-motion-recipes/examples
npm run validate:skills
```
