# HashDecode Afterglow

An original 15-second vertical studio ad. 1080 × 1920 at 60 fps, 900 frames. The music is an original deterministic 144 BPM stereo score. The brand's actual logo sets the black, ivory and muted gold palette. The visual proof uses the existing HashDecode website's project images for Pioneer Salt, HashGym and Hash Roofing, plus the website's code-audit illustration. No third-party Reel footage or soundtrack is used.

## Beat sheet

| Beats | Frames | Action | Transition |
| --- | --- | --- | --- |
| 0–4 | 0–99 | Ideas, made real | Bold type, cut at beat 2, gold slash and angled matte |
| 4–8 | 100–199 | Web development, Pioneer Salt | Rigid textured plane rises into view; camera pushes toward the screen |
| 8–12 | 200–299 | Custom software, HashGym | Opposed camera angle, large stacked headline, screen exits at velocity |
| 12–16 | 300–399 | Security | Supplied audit illustration in close-up; opening gold corners indicate focus |
| 16–24 | 400–599 | Three studio projects | One sloped film strip transports the screens through space; project names change with focus |
| 24–30 | 600–749 | From concept to launch | Masked typography; accelerating slash, beat-led reset |
| 30–36 | 750–899 | Hash Decode and hashdecode.com | Final chord, original mark, stable final reading time |

The geometry and creative treatment are original. Project examples and the domain come from the existing website repository. The artwork is a supplied marketing illustration or project representation; it does not establish performance or security results.

## Reuse

- [scene.mjs](scene.mjs) implements a 3D perspective camera and textured triangular projection for a rigid screen. The border, sides and image share one camera. Move the focal point through the scene before adjusting yaw or pitch.
- The gold slash is the visual link, while the photos identify the service. The outgoing matte and the next background share the same color. Resolve once per scene.
- [score.py](score.py) uses the same absolute beat grid as the renderer. One beat is exactly 25 frames. Transients occur at 2, 4, 8, 12, 16, 18, 20, 24, 28 and 30 beats. The closing chord begins at the logo reveal.
- [render.mjs](render.mjs) uses two subframe samples during fast moves only. The samples stay within shot boundaries. The encoder uses Rec.709, H.264, AAC and a loudness target of −14 LUFS.
- The [Nocta study](../../docs/references/motion-reel-analysis/nocta.md) informs the decision to keep the focal shape through the background change and to give the final brand a readable hold. The [Shary Velocity example](../shary-velocity/README.md) informs beat clock and shutter timing.

## Run

Node 22.18+ or 24, Python 3 with NumPy/SciPy, and FFmpeg with libx264 on PATH. The isolated package works independently of the studio's editor. The downloadable source archive includes the five required assets. The repository keeps only source and verification hashes, so run the asset preparation command with your HashDecode website checkout if the assets are absent.

```sh
npm ci
python -m pip install -r requirements.txt
node prepare-assets.mjs /path/to/hashdecode
npm test
npm run render -- preview
npm run render -- full
```

The output is `out/HashDecode-Afterglow.mp4`. All local renders and supplied brand media remain outside version control. Font families are Inter and Barlow Condensed from the pinned Expo Google Fonts packages (SIL OFL). The source archive includes the font dependency declarations, not installed fonts or node_modules.
