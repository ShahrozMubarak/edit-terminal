# America’s Mississippi

[RiverJourney.tsx](RiverJourney.tsx) is one continuous 900-frame vertical map at 30 fps. [riverData.json](riverData.json) stores generalized Albers coordinates in kilometers with north toward negative y. The atlas, ten state cutouts and river paths use the same projection. Keep them together. Distance along a simplified path controls the reveal timing and does not establish real river length.

## Render

Use Node 22.18+ or 24 from the kit root. The private ZIPs include the local assets. In a Git checkout, restore them first with `python animation-library/restore.py river PATH_TO_ZIP` using the Edit Terminal or maps kit. Only the files in [media.json](media.json) are restored.

```sh
npm ci
npx remotion studio animation-library/river/entry.tsx --public-dir=animation-library/river/public
npx remotion render animation-library/river/entry.tsx Mississippi animation-library/river/projects/river-30/out/river-30-1080p.mp4 --public-dir=animation-library/river/public --concurrency=2
python animation-library/river/projects/river-30/finish.py
```

The [entry](entry.tsx) uses the complete audio mix. The final optional command adds selectable English subtitles and credits using FFmpeg. It refuses to replace an existing master. [score.py](projects/river-30/score.py) can rebuild the local mix using NumPy, SciPy and FFmpeg. Run it from animation-library/river only when the source takes are present.

## Reuse

Track the gold channel as the tributaries meet it. Keep the subject in frame during a camera push. Check the transition at each confluence, the state reveal and the handoff to the delta photograph. Reuse the camera and stroke timing with new projected geography.

[Sources](projects/river-30/sources.json) include Natural Earth, NASA Earth Observatory ISS072-E-575684 and Greg Gjerdingen’s [Lake Itasca photograph](https://www.flickr.com/photos/greggjerdingen/50396141371/) under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/), reframed for this short. Keep the attribution on publication. Synthetic narration uses Kokoro Michael. Retain font licenses with the assets.
