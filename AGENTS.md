# Edit Terminal — Agent Operating Instructions (`AGENTS.md`)

This repository is the authoritative instruction and code workspace for **Edit Terminal** (formerly GeoStudio), a code-based documentary, motion graphics, and visual storytelling production engine built with Remotion, React, TypeScript, D3-Geo, TopoJSON, Three.js, and original SVG/FK cutout animation.

## Mandatory Creative Pre-Flight (Read Before Every Video)

Before creating, storyboarding, or rendering any new video, you **MUST** read:
1. `.agents/skills/edit-terminal-director/SKILL.md` (visual routing, 2D caricature characters, fast 2–3 second pacing, zoom-to-overlay rules, style board `docs/references/style-board/`)
2. `.agents/skills/edit-terminal-broll-and-clips/SKILL.md` (2–4s emotion-matched movie/TV cutaways, 5–7s trust clips, color-graded B-roll, anti-AI-slop breathers)
3. `docs/PROFESSIONAL_EDITING_RULES.md`
4. `docs/CINEMATIC_DIRECTION.md`
5. `docs/VISUAL_QUALITY_CHECKLIST.md`

For motion ads, product launches and commercial reels, also read `.agents/skills/edit-terminal-motion-ads/SKILL.md`. In a graphics-only brief, use a product interaction as the cutaway. Include footage or maps only when the story calls for them.

Technical MP4 export success is **not** creative approval. Every video must pass the 12-step creative review and 1–10 visual quality audit with inspected frames.

All compatible agents (**Antigravity**, **OpenAI Codex**, Claude Code, Cursor, Copilot) share `.agents/skills/` and this `AGENTS.md` without duplicating skill trees.

## Workspace Layout

- `.agents/skills/` — 20 cross-agent skills (3 official third-party + 14 consolidated GeoStudio skills + `edit-terminal-director` + `edit-terminal-broll-and-clips` + `edit-terminal-motion-ads`)
- `src/theme/brand.ts` — Centralized visual identity tokens
- `src/geo/` — Offline D3-Geo / TopoJSON / World Atlas helpers
- `src/components/` — Reusable maps, SVG characters, charts, and documentary UI
- `src/compositions/` — Remotion timeline compositions (`GeoStudioDemo`)
- `assets/registry.json` — Verified asset provenance, license, and attribution log
- `docs/` — Architecture, visual style, workflow, skills registry, dependencies, setup report
- `scripts/validate-skills.mjs` — Automated skill structure and security auditor

## Skill Activation Matrix (Progressive Disclosure)

Load only the 1–3 skills relevant to your current task:

| Task | Activate Skills in `.agents/skills/` |
| --- | --- |
| Overall creative direction, visual routing, fast pacing & style board | `edit-terminal-director` |
| Engaging B-roll, 2–4s movie/TV cutaways, 5–7s trust clips & breathers | `edit-terminal-broll-and-clips` |
| Motion ads, kinetic type, software demonstrations, brand reveals and sound | `edit-terminal-motion-ads` |
| Remotion setup, compositions, Studio, rendering | `remotion-best-practices`, `geostudio-motion-cinema` |
| Camera moves, transitions, easing, timeline pacing | `geostudio-motion-cinema` |
| 2D maps, ISO country highlights, geodesic routes, labels | `geostudio-cartography-gis` |
| Satellite imagery, terrain elevation, historical borders, globes | `geostudio-advanced-maps` |
| Original 2D SVG cutout characters, expressions, poses | `geostudio-svg-characters` |
| Selective 3D terrain/globes (`Three.js` / `R3F`) | `geostudio-3d-graphics` |
| Documentary art direction, typography, brand palette, layout | `geostudio-documentary-design`, `web-design-guidelines` |
| Animated Vox-style charts & infographics | `geostudio-data-charts` |
| Script research, fact-checking, storyboard JSON | `geostudio-story-research` |
| Sourcing icons/maps/images & updating `assets/registry.json` | `geostudio-assets-licensing` |
| Voiceover loudness, FFmpeg/FFprobe, subtitles, YouTube MP4 | `geostudio-audio-ffmpeg` |
| React performance, strict TS, cross-platform hygiene | `react-best-practices`, `geostudio-typescript-architecture` |
| Multi-scene manifests, batch rendering, 16 GB RAM tuning | `geostudio-batch-pipeline` |
| Unit tests, keyframe stills, visual & ffprobe QA | `geostudio-qa-visual-testing` |
| Context updates & multi-agent handoffs | `geostudio-agent-collaboration` |

## Non-Negotiable Production Rules

1. **Zero Fabrication**: Never invent geographic coordinates, country borders, historical dates, treaties, quotes, statistics, or citations.
2. **No Cheap Editing**: Never produce PowerPoint-style slides, SaaS dashboard cards, tiny characters in empty voids, typing text, or bounce/elastic text.
3. **Centralized Brand Palette** (`src/theme/brand.ts`) & **Tonal Variety**: Use dark navy (`#081423`), secondary slate (`#101F33`), primary ivory (`#F1F5F9`), restrained gold (`#E5B75B`), and conflict crimson (`#C85C5C`) as anchors, while using historical paper, light editorial, or natural environments when the story requires them.
4. **Deterministic Rendering**: Drive all animations from `useCurrentFrame()` and `useVideoConfig()`. No CSS transitions/keyframes, no `Math.random()`, no bounce/elastic easing, no typewriter text, no neon glow.
5. **16 GB RAM & Offline First**: Default `--concurrency=2`, keep textures `<=2048px`, bundle `world-atlas` locally, and use Remotion's bundled FFmpeg (`npx remotion ffmpeg` / `npx remotion ffprobe`).

## Standard Verification Commands

```bash
npm run typecheck
npm test
npm run validate:skills
npm run render:preview
npm run render:demo
```
