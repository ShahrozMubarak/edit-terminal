# Edit Terminal — Skills Registry (20 Skills)

All workspace skills live under `.agents/skills/` for cross-agent compatibility (Antigravity, OpenAI Codex, Claude Code, Cursor, GitHub Copilot).

## Inventory Summary

- **Total Skills Installed**: 20
- **Edit Terminal Creative Direction Skills**: 3 (`edit-terminal-director`, `edit-terminal-broll-and-clips`, `edit-terminal-motion-ads`)
- **Custom Consolidated GeoStudio Engine Skills**: 14
- **Official Third-Party Skills (Downloaded & Audited)**: 3
- **Audit Command**: `npm run validate:skills` (`scripts/validate-skills.mjs`)

## Priority 0 — Edit Terminal Creative Direction (Mandatory Pre-Flight)

| Skill Folder | Origin | Source / License | Covers Creative & Editing Capabilities | Audit Status |
| --- | --- | --- | --- | --- |
| `edit-terminal-director` (`v1.6`) | Custom | Project Original (MIT) | Visual routing matrix across 36 style-board refs (`ref-01..36`), 2D hand-inked caricature rules, On-Demand Comedy Mode, solid-color (no cheap neon) discipline, fast `2–3s` pacing, zoom-to-overlay choreography, `5–7s` trust clips, hybrid code/photo/AI assets | PASS |
| `edit-terminal-broll-and-clips` | Custom | Project Original (MIT) | `2–4s` emotion/objection movie & TV cutaways, color-graded macro B-roll, `5–7s` leader/news-anchor trust clips, tactile mixed-media punctuation, black-screen breathers, spoken transition bridges, `<OffthreadVideo>` provenance | PASS |
| `edit-terminal-motion-ads` | Custom | Project Original (MIT) | Motion ads and commercial reels, voice timing, product interaction, kinetic type, cutout staging, transition studies, logo and audio review | PASS |

## Priority 1 — Essential

| Skill Folder | Origin | Source / License | Covers Requested Topics (Section 3) | Audit Status |
| --- | --- | --- | --- | --- |
| `remotion-best-practices` | Downloaded | `remotion-dev/skills` (`main`, Remotion License) | Remotion compositions, markup, maps, captions, Studio, rendering | PASS (129 files, 0 exec) |
| `react-best-practices` | Downloaded | `vercel-labs/agent-skills` (MIT) | `react-best-practices`, rendering & bundle discipline | WARN* (upstream `REFERENCE.md` link/name mismatch, 0 exec) |
| `web-design-guidelines` | Downloaded | `vercel-labs/agent-skills` (MIT) | UI accessibility, typography & layout review | PASS (2 files, 0 exec) |
| `geostudio-motion-cinema` | Custom | Project Original (MIT) | `remotion-video-production`, `motionPhysics.ts` (weighted inertia by mass, maritime bob, stamp settle, 2D character acting), `EditorialCharacterStage`, `cinematic-camera`, `scene-transitions`, `Problem -> Cutaway -> Payoff` rhythm | PASS |
| `geostudio-cartography-gis` | Custom | Project Original (MIT) | `d3-geo` + `world-atlas` ISO borders, 3-tier pop-out & state-flip choreography, standalone 2.5D country cutouts, `15°–22°` tilted map planes, numbered tactical arrows (`1`, `2`, `3`), circular portrait/icon badges, sight-cone reveals | PASS |
| `geostudio-svg-characters` | Custom | Project Original (MIT) | `svg-character-design`, `2d-cutout-animation`, `character-rigging`, `character-expressions`, `sprite-animation`, `procedural-character-motion`, `historical-scene-composition`, `vector-illustration` | PASS |
| `geostudio-documentary-design` | Custom | Project Original (MIT) | `documentary-art-direction`, `editorial-typography`, `color-theory`, `composition-and-layout`, `iconography`, `visual-hierarchy`, `brand-consistency`, `image-compositing` | PASS |
| `geostudio-story-research` | Custom | Project Original (MIT) | `geopolitical-research`, `historical-research`, `fact-checking`, `source-verification`, `script-to-storyboard`, `narration-to-scenes`, `documentary-pacing`, `visual-metaphors`, `scene-planning`, `shot-list-generation` | PASS |
| `geostudio-assets-licensing` | Custom | Project Original (MIT) | `asset-discovery`, `open-source-assets`, `svg-processing`, `png-processing`, `image-optimization`, `texture-management`, `asset-library-management`, `copyright-and-licensing` | PASS |
| `geostudio-audio-ffmpeg` | Custom | Project Original (MIT) | `ffmpeg-video-processing`, `audio-synchronization`, `narration-processing`, `subtitle-generation`, `audio-mixing`, `sound-design`, `video-encoding`, `youtube-export` | PASS |

## Priority 2 — Advanced

| Skill Folder | Origin | Source / License | Covers Requested Topics (Section 3) | Audit Status |
| --- | --- | --- | --- | --- |
| `geostudio-advanced-maps` | Custom | Project Original (MIT) | `satellite-map-visualization`, `terrain-elevation`, `historical-borders`, `globe-animation` | PASS |
| `geostudio-data-charts` | Custom | Project Original (MIT) | `data-visualization`, `animated-charts`, `infographic-design` | PASS |
| `geostudio-3d-graphics` | Custom | Project Original (MIT) | `threejs-development`, `react-three-fiber`, `Tactical3DScene` (`tactical-xray-3d`, `tactical-strait-3d`), `CatmullRomCurve3` camera rigs, `FogExp2` atmosphere, dual-pass X-ray cutaway shaders, 16 GB RAM `.dispose()` | PASS |
| `geostudio-typescript-architecture` | Custom | Project Original (MIT) | `typescript-best-practices`, `software-architecture`, `debugging`, `git-workflow`, `dependency-management`, `cross-platform-development` | PASS |

## Priority 3 — Production Scaling

| Skill Folder | Origin | Source / License | Covers Requested Topics (Section 3) | Audit Status |
| --- | --- | --- | --- | --- |
| `geostudio-batch-pipeline` | Custom | Project Original (MIT) | `batch-video-production`, `structured-scene-generation`, `performance-optimization` | PASS |
| `geostudio-qa-visual-testing` | Custom | Project Original (MIT) | `automated-testing`, `browser-automation`, `visual-regression-testing` | PASS |
| `geostudio-agent-collaboration` | Custom | Project Original (MIT) | `agent-context-management` | PASS |

*Note on `react-best-practices`: Installed verbatim from `vercel-labs/agent-skills`. Upstream sets `name: vercel-react-best-practices` inside folder `react-best-practices` and has 3 relative links in `REFERENCE.md` pointing to `./...` instead of `./rules/...`. Kept unmodified so `gh skill update` stays clean; `validate-skills.mjs` flags upstream metadata warnings non-fatally while enforcing strict checks on custom skills.*
