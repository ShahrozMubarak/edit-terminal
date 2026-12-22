# Hash Decode commercial source

Run commands at the root of the extracted kit. For a website branch, the kit root is examples/hash-decode-motion. For Edit Terminal, it is the repository root. These examples use an isolated entry point and never register in the web app.

## Start

The private Hash-Decode-Motion.zip and Edit-Terminal-Animation-Source.zip contain the images, mixes, font licenses and supplied narration. GitHub tracks the code and a [media inventory](media.json). In a Git checkout, run `python animation-library/restore.py ads PATH_TO_ZIP` first. Skip that step if you extracted a source kit. Keep private media outside Git.

Use Node 22.18+ or 24. Install at the kit root using `npm ci`. Open the timeline with the command below.

```sh
npx remotion studio animation-library/ads/entry.tsx --public-dir=animation-library/ads/public
```

| Composition | Timing | Edit here |
| --- | --- | --- |
| OneTap | 1920 × 1080, 30 s, 900 frames | [HashDecode.tsx](HashDecode.tsx) moves from checkout through service paths, access control and map tracking to a logo assembly. |
| FirstClickShort | 1080 × 1920, 30 s, 900 frames | [FirstClick.tsx](FirstClick.tsx) maps the short cut to the full timeline. Keep the shoe as the visual anchor through search, broken UI and checkout. |
| FirstClickFull | 1080 × 1920, 37.4 s, 1,122 frames | The same scene follows the full take. Its 900-frame check selects the shorter edit. Update the clock map, mix and captions together. |

```sh
npx remotion render animation-library/ads/entry.tsx OneTap out/one-tap.mp4 --public-dir=animation-library/ads/public --concurrency=2
npx remotion render animation-library/ads/entry.tsx FirstClickShort out/first-click.mp4 --public-dir=animation-library/ads/public --concurrency=2
npx remotion render animation-library/ads/entry.tsx FirstClickFull out/first-click-full.mp4 --public-dir=animation-library/ads/public --concurrency=2
```

The [entry](entry.tsx) includes the finished mixes. Each project directory retains timing and production notes. [One Tap score](projects/hash-30/score.py) writes a WAV. Run [First Click mix](projects/rush-full/mix.py) from animation-library/ads only when rebuilding the two tracks. It replaces both local M4As. The optional [subtitle mux](finish-ad.sh) expects the two renders in projects/rush-30/out/rush-30-1080p.mp4 and projects/rush-full/out/rush-full-1080p.mp4 under this directory. It replaces its prior masters.

## Earlier Python editions

Use a Python environment with `python -m pip install -r animation-library/ads/python/requirements.txt` and FFmpeg on PATH. Launch and Polished use FFmpeg's flite filter. Run any one of these from the kit root.

```sh
python animation-library/ads/python/studio-60/render.py
python animation-library/ads/python/launch-20/render.py
python animation-library/ads/python/polished-20/render.py
```

Each renderer exposes frame(seconds) for sampling individual poses. The historical scripts prefer the original system Inter Display fonts. The kit includes Inter Medium, SemiBold and Bold as portable fallbacks. Line breaks may differ slightly. The legacy scripts write media beside the source or in the parent folder. Work from a copy for alternate cuts.

## Attribution

The HD mark comes from the Hash Decode project. The shoe was generated for the commercial. Store data and orders are illustrative. Preserve the included font licenses. The supplied First Click take and its derivatives are private production assets. Clear any new use separately.
