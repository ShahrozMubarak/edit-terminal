# GeoStudio — Setup & Verification Report

**Date**: 2026-12-16
**Workspace**: `/Users/macbookpro/Music/projects/editing/begining`
**Host Environment**: macOS 13 (`Darwin 22.6.0`, Intel `x86_64`), 16.0 GB RAM, 353 GiB free disk, Node `v20.19.6`, npm `10.8.2`, Git `2.52.0`, GitHub CLI `2.103.3`, Google Chrome installed.

---

## 1. Total Verified Skills Installed

- **Total Installed in `.agents/skills/`**: **17**
  - **Downloaded (Official Third-Party)**: **3**
  - **Custom-Created (`geostudio-*`)**: **14**
- **Structural & Security Audit (`npm run validate:skills`)**: All **17** passed (`16 PASS`, `1 WARN` on upstream `react-best-practices` frontmatter/link naming quirk, `0 FAIL`, `0` executable files).

### Verification Status Matrix

| Skill | Origin | Configured | Structurally Validated | Practically Exercised & Tested |
| --- | --- | --- | --- | --- |
| `remotion-best-practices` | Downloaded | Yes | PASS (129 files) | Yes (driven `GeoStudioDemo` + `<TransitionSeries>` + `@remotion/paths`) |
| `react-best-practices` | Downloaded | Yes | WARN (upstream `REFERENCE.md` links / name alias) | Yes (memoized map geometry, hoisted constants) |
| `web-design-guidelines` | Downloaded | Yes | PASS (2 files) | Configured & audited; not yet run against a web app UI |
| `geostudio-motion-cinema` | Custom | Yes | PASS (2 files) | Yes (zoom/pan camera, springs, transitions in `GeoStudioDemo`) |
| `geostudio-cartography-gis` | Custom | Yes | PASS (2 files) | Yes (`StrategicMap`, ISO highlights, geodesic route, labels) |
| `geostudio-svg-characters` | Custom | Yes | PASS (2 files) | Yes (`AnalystCharacter` parametric cutout rig & blink/speak cycles) |
| `geostudio-documentary-design` | Custom | Yes | PASS (1 file) | Yes (`src/theme/brand.ts`, `DocumentaryChrome`, 16:9 safe zone) |
| `geostudio-assets-licensing` | Custom | Yes | PASS (1 file) | Yes (`assets/registry.json` provenance & license checks) |
| `geostudio-audio-ffmpeg` | Custom | Yes | PASS (1 file) | Yes (`render-video.mjs` + `probe-video.mjs` MP4 export & probe; audio mixing not yet exercised) |
| `geostudio-typescript-architecture` | Custom | Yes | PASS (1 file) | Yes (strict TS `tsc --noEmit`, cross-platform Node scripts) |
| `geostudio-qa-visual-testing` | Custom | Yes | PASS (1 file) | Yes (Vitest 4/4, 3 PNG keyframe visual checks, ffprobe audit) |
| `geostudio-agent-collaboration` | Custom | Yes | PASS (1 file) | Yes (`AGENTS.md`, `CONTEXT.md`, `PROJECT_STATUS.md`) |
| `geostudio-story-research` | Custom | Yes | PASS (2 files) | Structurally validated; full script-to-storyboard pipeline not yet exercised |
| `geostudio-advanced-maps` | Custom | Yes | PASS (1 file) | Structurally validated; satellite/terrain/historical borders not yet exercised |
| `geostudio-data-charts` | Custom | Yes | PASS (1 file) | Structurally validated; chart components not yet built |
| `geostudio-3d-graphics` | Custom | Yes | PASS (1 file) | Structurally validated; `@remotion/three` intentionally not installed until needed |
| `geostudio-batch-pipeline` | Custom | Yes | PASS (1 file) | Structurally validated; Zod episode manifest batching not yet exercised |

---

## 2. Existing Third-Party Skills & Source URLs

Installed strictly into workspace `.agents/skills/` via `gh skill install ... --dir .agents/skills`:

1. **`remotion-best-practices`** (includes sub-guides: `remotion-create`, `remotion-markup`, `remotion-maps`, `remotion-captions`, `remotion-multimedia`, `remotion-render`, `remotion-studio`, `remotion-elements`, `remotion-interactivity`, `remotion-license`, `remotion-saas`, `remotion-upgrade`, `remotion-docs`)
   - Source: https://github.com/remotion-dev/skills (`main` @ `5aa7ec5d`)
   - License: Remotion License (`LICENSE.md` in `remotion-dev/remotion`)
2. **`react-best-practices`**
   - Source: https://github.com/vercel-labs/agent-skills (`agent-skills-18e8440f8e9eebe072fe1617bf19af957e942a97`, `skills/react-best-practices`)
   - License: MIT
3. **`web-design-guidelines`**
   - Source: https://github.com/vercel-labs/agent-skills (`agent-skills-18e8440f8e9eebe072fe1617bf19af957e942a97`, `skills/web-design-guidelines`)
   - License: MIT

---

## 3. Custom Skills Created

14 modular custom skills created under `.agents/skills/`:

- **Priority 1 (7)**: `geostudio-motion-cinema`, `geostudio-cartography-gis`, `geostudio-svg-characters`, `geostudio-documentary-design`, `geostudio-story-research`, `geostudio-assets-licensing`, `geostudio-audio-ffmpeg`
- **Priority 2 (4)**: `geostudio-advanced-maps`, `geostudio-data-charts`, `geostudio-3d-graphics`, `geostudio-typescript-architecture`
- **Priority 3 (3)**: `geostudio-batch-pipeline`, `geostudio-qa-visual-testing`, `geostudio-agent-collaboration`

---

## 4. Skills Consolidated or Skipped & Why

- **Consolidation**: To prevent context bloat and shallow placeholder skills, all 80+ granular topics requested across Categories A–I were consolidated into 14 cohesive domain skills (mapped in `docs/SKILLS_REGISTRY.md`).
- **Skipped / Deferred Packages & Unbundled Third-Party Packs**:
  - **Three.js / R3F / Cesium / MapLibre npm packages** were intentionally not installed yet so the base environment stays lean for 16 GB RAM; `geostudio-3d-graphics` and `remotion-best-practices` document exact selective installation when a 3D scene is requested.
  - **Third-party community Three.js / Playwright repos** (e.g., `CloudAI-X/threejs-skills`) were skipped in favor of official `remotion-dev/skills` (`3d.md`, `remotion-maps`) + focused `geostudio-3d-graphics` and `geostudio-qa-visual-testing` tailored to deterministic Remotion rendering.
  - **Global user-level `~/.agents/skills/`** already contained unrelated UI/Azure skills; nothing was modified outside the workspace.

---

## 5. Installed Dependencies & Versions

Exact resolved versions verified from `node_modules/*/package.json` and `package-lock.json`:

| Package | Type | Resolved Version | License |
| --- | --- | --- | --- |
| `remotion` | dependency | `4.0.550` | Remotion License |
| `@remotion/cli` | dependency | `4.0.550` | Remotion License |
| `@remotion/transitions` | dependency | `4.0.550` | Remotion License |
| `@remotion/paths` | dependency | `4.0.550` | MIT |
| `react` | dependency | `19.3.1` | MIT |
| `react-dom` | dependency | `19.3.1` | MIT |
| `d3-geo` | dependency | `3.1.2` | ISC |
| `topojson-client` | dependency | `3.1.0` | ISC |
| `world-atlas` | dependency | `2.0.2` | ISC (Natural Earth PD data) |
| `zod` | dependency | `4.6.7` | MIT |
| `typescript` | devDependency | `5.9.3` | Apache-2.0 |
| `vitest` | devDependency | `3.2.7` | MIT |
| `ffmpeg-static` | devDependency | `5.3.0` | GPL-3.0-or-later |
| `ffprobe-static` | devDependency | `3.1.0` | MIT (bundles FFprobe binary) |
| `@types/d3-geo` | devDependency | `3.1.1` | MIT |
| `@types/react` | devDependency | `19.3.4` | MIT |
| `@types/react-dom` | devDependency | `19.3.0` | MIT |
| `@types/topojson-client` | devDependency | `3.1.5` | MIT |

---

## 6. Workspace Directory Structure

```text
begining/
├── .agents/skills/          # 17 skills (3 official + 14 custom geostudio-*)
├── assets/
│   └── registry.json        # Verified asset provenance & license registry
├── docs/
│   ├── ARCHITECTURE.md
│   ├── ASSET_SOURCES.md
│   ├── DEPENDENCIES.md
│   ├── PRODUCTION_WORKFLOW.md
│   ├── SETUP_REPORT.md
│   ├── SKILLS_REGISTRY.md
│   └── VISUAL_STYLE.md
├── out/                     # Gitignored rendered stills & MP4 artifacts
├── scripts/
│   ├── probe-video.mjs      # Cross-platform ffprobe stream audit
│   ├── render-video.mjs     # Cross-platform render (auto sequence+ffmpeg on macOS <15)
│   └── validate-skills.mjs  # Skill frontmatter, link & security scanner
├── src/
│   ├── components/
│   │   ├── characters/AnalystCharacter.tsx
│   │   ├── map/StrategicMap.tsx
│   │   └── ui/DocumentaryChrome.tsx
│   ├── compositions/GeoStudioDemo.tsx
│   ├── geo/worldData.ts
│   ├── theme/brand.ts
│   ├── Root.tsx
│   └── index.ts
├── tests/geostudio.test.ts
├── AGENTS.md
├── CONTEXT.md
├── PROJECT_STATUS.md
├── package.json
├── package-lock.json
├── remotion.config.ts
├── tsconfig.json
└── vitest.config.ts
```

---

## 7. Compatibility Issues & Resolutions

1. **macOS 13 Ventura (`Darwin 22.6.0`) vs Remotion `4.0.550` Compositor FFmpeg**:
   - **Issue**: Remotion `4.0.550`'s `@remotion/compositor-darwin-x64/libavdevice.dylib` is linked against macOS 15.0 SDK (`_AVCaptureDeviceTypeContinuityCamera`), causing `npx remotion render <out.mp4>` and `npx remotion ffmpeg` to fail with `dyld` symbol lookup / `write EPIPE` on macOS 13.
   - **Resolution**: Verified `npx remotion render --sequence` renders frames cleanly via Chrome Headless Shell (`158.0.8127.2`) without invoking `libavdevice.dylib`. Added workspace-local `ffmpeg-static` (`6.1.1-tessus`) and `ffprobe-static` (`4.0.2`) plus `scripts/render-video.mjs` and `scripts/probe-video.mjs` so Darwin `<24` automatically renders a frame sequence and encodes H.264 MP4 cleanly, while Windows, Linux, and macOS 15+ use native `remotion render`.
2. **`zod` Peer Version Mismatch Warning**:
   - **Issue**: Remotion `4.0.550` warned when `zod@3.25.76` was initially resolved (`required 4.6.7`).
   - **Resolution**: Pinned exact `zod@4.6.7` in `package.json`; warning eliminated.
3. **16 GB RAM Tuning**:
   - Configured `Config.setConcurrency(2)` and `Config.setVideoImageFormat('jpeg')` in `remotion.config.ts`.

---

## 8. Security & Licensing Findings

- **Script & Security Audit (`scripts/validate-skills.mjs`)**:
  - Zero executable permission bits (`exec=0`) across all 17 skills.
  - Zero `sudo`, piped shell downloads, destructive `rm`, or leaked credentials found.
  - Inspected `remotion-best-practices` helper files (`prep-cesium-path.mjs`, `flight-path.ts`, `MapTilerVectorElement.ts`) — benign geometry/path utilities using placeholder `YOUR_API_KEY`.
  - Noted upstream `react-best-practices` warning (`name: vercel-react-best-practices` inside `react-best-practices/` folder and 3 relative links in `REFERENCE.md`). Left unmodified to preserve `gh skill update` integrity.
- **Licensing Summary**:
  - **Remotion (`4.0.550`)**: Remotion License — free for individuals, non-profits, and for-profit organizations with <= 3 employees (including commercial YouTube videos); Company License required for larger for-profit entities.
  - **Natural Earth (`world-atlas`)**: Public Domain geographic data / ISC package.
  - **GeoStudio Custom Skills & Components**: Original project code (`MIT` / Project Original).
  - **`ffmpeg-static`**: `GPL-3.0-or-later` static binary (used as an external CLI tool during local rendering; not statically linked into distributed JS).

---

## 9. Validation & Rendering Results

- **`npm run typecheck`**: Passed (`0` errors).
- **`npm test` (`vitest run`)**: Passed (`4/4` tests in `tests/geostudio.test.ts` — Natural Earth 177 features & ISO IDs `528`/`818`/`887`/`356`/`360`, sea-lane geodesic corridor distance `16,172 km`, brand hex tokens, 450-frame `TransitionSeries` duration).
- **`npm run validate:skills`**: Passed (`17/17` skills audited; `16 PASS`, `1 WARN` upstream, `0 FAIL`).
- **Keyframe Visual Inspection**: Rendered and visually inspected `out/still-scene1.png` (`frame=60`), `out/still-scene2.png` (`frame=240`), and `out/still-scene3.png` (`frame=390`). Refined maritime sea-lane intermediate waypoints (keeping route over ocean lanes instead of crossing Western Europe) and adjusted `AnalystCharacter` hair crown curve, then re-verified stills.
- **1080p MP4 Render (`npm run render:demo`) & `ffprobe`**:
  - File: `out/geostudio-demo-1080p.mp4` (`7,054,653` bytes)
  - Stream: `h264`, `1920x1080`, `yuv420p`, `30/1` FPS, `15.000000` s.
- **720p Preview MP4 Render (`npm run render:preview`) & `ffprobe`**:
  - File: `out/geostudio-demo-preview-720p.mp4` (`793,768` bytes)
  - Stream: `h264`, `1280x720`, `yuv420p`, `30/1` FPS, `15.000000` s.

---

## 10. Remaining Recommended Improvements

1. Add a Zod-validated episode manifest (`src/schemas/episode.ts`) exercising `geostudio-batch-pipeline` and `geostudio-story-research` end-to-end.
2. Add a reusable Vox-style animated SVG chart component (`src/components/charts/`) exercising `geostudio-data-charts`.
3. Add an audio mixing test fixture (normalized `-14 LUFS` voiceover + ducked music bed) once voiceover/music tracks are added to `assets/registry.json`, and extend `scripts/render-video.mjs` to mux Remotion's rendered audio track (`--audio` / `npx remotion render --sequence` audio merge) on macOS `<15` when compositions include `<Audio>` tracks.
4. Upgrade macOS to Sequoia (15+) if native `@remotion/compositor` direct MP4 muxing without `--sequence` is desired on this Mac, or run final production renders on Linux/Windows/macOS 15+.
