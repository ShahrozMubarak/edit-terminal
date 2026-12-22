# Animation source guide

Open the row matching the shot. Start with the named source and its timing function. Reuse a single mechanism in a new scene, then inspect a frame before, during and after the transition. Keep each new script, narration and asset license separate. Example copy, dates, offers and map data belong to their original projects.

| Example | Source | What to reuse |
| --- | --- | --- |
| HashDecode Afterglow | [Beat sheet and source](../projects/hashdecode-velocity/README.md) | Music-led cuts, 3D textured screen projection, film-strip movement and brand hold |
| Shary Velocity, both palettes | [Timeline, 40 frames and render instructions](../projects/shary-velocity/README.md) | 144 BPM cuts, shape matches, film speed ramps and shutter sampling |
| Passage Wide and Tall | [Worked scene](../.agents/skills/edit-terminal-motion-recipes/examples/Rehearsal.tsx) · [playbook](../.agents/skills/edit-terminal-motion-recipes/SKILL.md) | Keyframe curves, camera projection, PNG layers and a tracked overlay |
| America’s Mississippi | [River package](river/README.md) · [scene](river/RiverJourney.tsx) | Albers map, tributary reveals, camera tracking, state overlays and the photo handoff |
| Strait of Hormuz | [Scene](../src/components/cinematic/HormuzAtlas.tsx) · [project](../projects/hormuz-60) | Route, geographic camera move and label timing |
| Niovi | [Scene](../src/components/cinematic/NioviTransit.tsx) · [project](../projects/niovi-30) | Match footage to mapped vessel movement |
| The Way Home | [LunarReturn](../src/components/cinematic/LunarReturn.tsx) · [project](../projects/return-90) | Timed archival cuts and moving overlays |
| One Tap, both First Click edits and three earlier Python commercials | [Ads package](ads/README.md) | Click response, product UI, phone continuity, tracking map, retiming and scores |
| GeoStudio and map demos | [Composition list](../src/Root.tsx) · [showcases](../src/compositions) | Planar maps, 3D Earth, routes, text, charts, characters and transitions |

## Choose a source kit

The complete private archive is Edit-Terminal-Animation-Source.zip. The smaller kits contain subsets. Extract into a new folder. Keep the hidden .agents directory with the code. Install Node 22.18+ or 24, npm and FFmpeg. At the extracted root run `npm ci`. Shary Velocity has an additional install in its own folder. Its README also covers Python dependencies.

In an Edit Terminal checkout, the restored commercial and Mississippi code is isolated from the editor's project discovery. The private archives include their offline media. To copy only those local inputs into a Git checkout, run these commands from the checkout root with the actual archive path.

```sh
python animation-library/restore.py ads Edit-Terminal-Animation-Source.zip
python animation-library/restore.py river Edit-Terminal-Animation-Source.zip
```

The importer checks SHA-256 against a per-project file list before writing. It skips identical files and refuses to replace changes. Do not commit private voice takes, ad mixes or delivery archives. The new commands in [ads](ads/README.md) and [river](river/README.md) select the correct public directory. The original editor projects continue to use the root public directory.

## Common commands

```sh
npx remotion studio .agents/skills/edit-terminal-motion-recipes/examples/entry.tsx
npm run geostudio -- validate hormuz-60
npm run geostudio -- validate niovi-30
npm run geostudio -- validate return-90
npm run geostudio -- render return-90 --profile=1080p
npm run render:map-preview
npm run render:map-v2-preview
npm run render:earth-preview
```

For new work, name the source file, the timing mechanism to adapt, the asset that carries attention across the cut and the frame numbers checked. The [motion recipes](../.agents/skills/edit-terminal-motion-recipes/SKILL.md) explain the shared math. Follow [production review](../.agents/skills/edit-terminal-production/SKILL.md) before exporting.

## Provenance and limits

The river and commercial components were recovered from the saved production ZIPs. Their original scene logic is paired with separate Remotion entry points and updated import paths. The Python ads can fall back to local Inter fonts. The existing map and documentary code remains in its original locations. The earlier Canada and Malacca video exports are not editable source projects in this collection. No archive is presented as their original renderer.
