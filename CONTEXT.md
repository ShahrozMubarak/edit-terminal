# Edit Terminal in brief

Edit Terminal is a local documentary and motion graphics editor for Intel Mac and Windows laptops with 16 GB RAM. GeoStudio remains the engine and CLI name. Use [AGENTS.md](AGENTS.md) to choose a guide and [SESSION_HANDOFF.md](SESSION_HANDOFF.md) to resume.

## Working model

- Node 22.12+ and npm. Run `npm ci` once, then `npm run app`. See [Studio Director](docs/STUDIO_DIRECTOR.md) for review controls and [CLI commands](docs/CLI_REFERENCE.md) for renders.
- Project inputs live under `projects/<id>/`. Follow `src/pipeline/projectSchema.ts` → `src/pipeline/compiler.ts` → `app/lib/liveCompiler.ts` and the Remotion composition in `src/Root.tsx`. Edit inputs and regenerate derived manifests.
- `server/geostudio-server.mjs` handles local saves and revisions. Browser review notes use absolute frames. Recheck them after ripple edits.
- Scene families include maps, Earth, rigged cartoons, archival footage, charts and cinematic sequences. See [architecture](docs/ARCHITECTURE.md) and [implementation history](docs/IMPLEMENTATION_HISTORY.md).
- On older Intel macOS, check the FFmpeg fallback in `scripts/render-video.mjs` before changing dependencies.

## Current decisions · 2026-12-20

- [Map direction](.agents/skills/edit-terminal-maps/references/map-direction.md) now covers voice cues, measured camera moves, image overlays and original reference studies. Match real imagery or PNGs to the prompt.

- [Long-form clip selection](.agents/skills/edit-terminal-broll-and-clips/references/long-form.md) covers primary sources, transcript search and narration timing. Use `scripts/clip-select.mjs` with local files.

- Seven custom guides and three framework guides share one [registry](docs/SKILLS_REGISTRY.md). Open only the relevant references.
- Keep the editor minimal. Flow is an optional preview with simulated cursors and temporary look controls.
- [First Click](docs/MOTION_AD_PRODUCTION.md) is the approved ad quality reference. Its editable project is private.
- Preserve the 17 source clips in `public/return/` and two in `public/niovi/`. Both example projects require them.

## Recent updates · 2026-12-21

- Added original 20s vertical 9:16 hardware commercial `KronosM01Reel20s` (`src/components/cinematic/KronosM01Reel20s.tsx`, `projects/kronos-m01-20s/`, `scripts/build-kronos-audio.mjs`, `tests/kronos-m01-20s.test.ts`) with 5 studio plates (`public/kronos-m01/`), counter-rotating CNC rings, crimson power core press, cobalt scanline glitch, and emerald-to-white lightbox snap; verified 720p & 1080×1920 exports.
- Reset map animation to a clean slate: removed conflicting map style-board frames (`ref-01..03`, `ref-07..11`), `docs/references/map-animation/`, `map-studies.md`, old rendered map videos in `out/`/`projects/`, and temporary Suez/Panama experiments (`suez-*`, `panama-*`). Reverse-engineered `oTTBp0g4eXw` into `docs/references/map-study-oTTBp0g4eXw/`, updated `.agents/skills/edit-terminal-maps/` with the bright dual-world luminous standard, and verified 4 `1080×1920` proof stills (`out/map-proof/01..04.png`, `LivingMapProof`, `public/map-proof/` z5 rasters).
- Expanded `z5` North Atlantic rasters to full-bleed `2816×3328` (`x=9..19, y=2..14`) and built `MapOverlaysShowcase` (`src/components/cinematic/MapOverlaysShowcase.tsx`, registered in `src/Root.tsx` under `Maps-V2`). Added `<Img>` preloaders to prevent SVG decode races, excluded Antarctica (`010`) from Mercator clip paths, added cubic/quad route tangent helpers in `src/geo/livingMapProof.ts`, and rendered/inspected 4 `1080×1920` showcase stills in `out/map-overlays-proof/` (no video): satellite corridor + vessel, 2.5D relief + Viking longship + signpost shadow, Scandinavia Kalmar Union + tapered gold arrows + crown, and tilted lifted 3D Greenland + hair-leader callout.
- Built & rendered 10s `1080×1920` 30 fps continuous animation `NorthAtlanticMap10s` (`src/components/cinematic/NorthAtlanticMap10s.tsx`, `scripts/build-north-atlantic-audio.mjs`, `public/map-proof/north-atlantic-10s-audio.m4a`, `out/north-atlantic-map-10s.mp4`, 16 MB H.264 + 48 kHz AAC `-14 LUFS`). Uses `COUNTRIES_Z5_VISIBLE` bbox culling, continuous single-world camera across all 4 beats, 3 directional motion-blur whips (`f=85, 160, 229`), sailing vessels, animated tapered arrows, and rising 3D Greenland extrusion.
- Archived the 4 approved original map-overlay showcase plates in `docs/references/map-overlays-standard/` (MIT) with `README.md` and wired them into `docs/references/reference-routing.md`, `docs/references/README.md`, `.agents/skills/edit-terminal-maps/SKILL.md`, and `references/map-overlays.md`.
- Reverse-engineered 15 user-supplied map storytelling frames into study-only `docs/references/map-study-storytelling-15/` (`01`–`15` + `README.md`), added 3-tier text hierarchy, narrative prop/overlay mechanics, adopt/reject guardrails, and Shorts (`9:16`) vs. Long-Form (`16:9`) safe-zone/pacing matrix into `.agents/skills/edit-terminal-maps/`, and pushed reviewed docs/skills/references to `origin/main` (`46a2cb5`).
- Reverse-engineered 14 hybrid map + 2D animation frames into study-only `docs/references/map-study-hybrid-2d-14/` (`01`–`14` + `README.md`) and codified cobalt blueprint cutaways, split-screen scale comparisons, magnifying-glass character lenses, choropleth legend bars, sticker cutouts, and town/pawn diagrams into `edit-terminal-maps` and `edit-terminal-character-maps` (`ab83da8`).
- Archived 13 study-only 2D keyframed cutout frames + live browser motion analysis of `Ubc27oraXSI` (`1:00`) in `docs/references/2d-cutout-keyframe-study-13/` and updated `edit-terminal-2d-storytelling` (`SKILL.md` + `references/studies.md` Section E) (`2f3bc7c`).
- Applied `/learn` override: permanently excluded live-action "Hoodie Guy" narrator cutouts across `edit-terminal-2d-storytelling` and `edit-terminal-maps`, scrubbed narrator notes from the study README, and archived 15 more pure-2D cutout frames (`14`–`28`) (`a5c8279`).
- Added 15 widescreen `16:9` documentary map & cutaway frames (`docs/references/map-study-16x9-doc-15/`), upgrading `edit-terminal-maps` (parchment octagons, highlighter corridors, scoped tactical naval/urban intel, PiP B-roll, `Icons not to scale`, tilt-shift blur) and `edit-terminal-director/references/visual-direction.md` (4 `16:9` cutaway plates) (`cc55183`).
- Added 15 mixed-media documentary, dialogue & country-scenario frames (`docs/references/doc-mixed-media-scenarios-15/`, study-only), upgrading `visual-direction.md` (v2.2 asset stack, dark report quote, docked book split-map), `edit-terminal-character-maps` (leader/phone dialogues, countries talking, crisis overlay), `edit-terminal-2d-storytelling` (reveal pan, institutional board), and `map-overlays.md` (dual PiP callouts, year progress bar) (`8fd6673`).
- Codified GeoStudio Motion Design Standards (`docs/references/motion-design-standards/`, 4 field-guide/curve diagrams + 14 study-only frames + 4 video breakdowns `5EZq0RVdr`, `6OEMvEb4A`, `7EiMuKREi`, `DgrNN8aPHGM`) and added `.agents/skills/edit-terminal-motion-graphics/references/creative-standards.md` (Five Non-Negotiable Rules, role-specific easing, fast-cut kinetic bursts, 5 motion languages, hard ban list), wired across `AGENTS.md`, director, motion-graphics, and reference routing.
