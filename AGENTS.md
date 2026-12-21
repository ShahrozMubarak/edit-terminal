# Edit Terminal

This repository contains the Edit Terminal editor and the GeoStudio rendering engine. Codex, Antigravity and other agents share one set of project instructions. Start here, then open the guide matching the current task. Paths are relative to the repository root.

## Choose the task

| What you need | Guide |
| --- | --- |
| Plan a whole video, verify a script or create a storyboard | [edit-terminal-director](.agents/skills/edit-terminal-director/SKILL.md) |
| Animate maps, borders, routes, terrain or a globe | [edit-terminal-maps](.agents/skills/edit-terminal-maps/SKILL.md) |
| Combine characters, historical leaders or personified territories with animated maps | [edit-terminal-character-maps](.agents/skills/edit-terminal-character-maps/SKILL.md) |
| Make motion graphics, ads, animated text, product UI, charts or 3D cutaways | [edit-terminal-motion-graphics](.agents/skills/edit-terminal-motion-graphics/SKILL.md) |
| Build a reusable Remotion transition, camera move, tracked PNG overlay or fast cut | [edit-terminal-motion-recipes](.agents/skills/edit-terminal-motion-recipes/SKILL.md) |
| Find and trim interviews, podcasts, speeches and news to narration, add B-roll or license assets | [edit-terminal-broll-and-clips](.agents/skills/edit-terminal-broll-and-clips/SKILL.md) |
| Direct cinematic 2D illustrated storytelling, animal shorts, suspense or dialogue | [edit-terminal-2d-storytelling](.agents/skills/edit-terminal-2d-storytelling/SKILL.md) |
| Create characters, expressions, rigs, crowds, props or cartoon scenes | [edit-terminal-characters](.agents/skills/edit-terminal-characters/SKILL.md) |
| Mix audio, add subtitles, render, batch or review a video | [edit-terminal-production](.agents/skills/edit-terminal-production/SKILL.md) |
| Change the editor, pipeline code, repository skills or agent handoff | [edit-terminal-engineering](.agents/skills/edit-terminal-engineering/SKILL.md) |

For a single shot, go straight to its guide. For a full documentary, plan first, then open each guide as its shot comes up. For a self-contained ad, start with motion graphics. Read only the references needed for the current step. Use production for final review.

The [registry](docs/SKILLS_REGISTRY.md) maps earlier names to current locations. For framework details use [remotion-best-practices](.agents/skills/remotion-best-practices/SKILL.md), [react-best-practices](.agents/skills/react-best-practices/SKILL.md), [web-design-guidelines](.agents/skills/web-design-guidelines/SKILL.md). For ongoing work see [context](CONTEXT.md) and [project status](PROJECT_STATUS.md).

## Shared production rules

- Follow the brief. Use original compositions. Pick visuals that explain the line. Include maps and footage when the story needs them. Avoid generic slide decks, tiny subjects and decorative dashboards.
- Enforce the **Five Non-Negotiable Rules**, role-specific easing, fast-cut kinetic pacing, and anti-pattern ban list in [creative standards](.agents/skills/edit-terminal-motion-graphics/references/creative-standards.md) backed by [motion-design-standards](docs/references/motion-design-standards/README.md) across maps, motion graphics, 2D animation, character maps, and B-roll. Design and verify still frames before animating.
- For each video or animation, plan real imagery and transparent PNGs around the prompt. Prefer supplied assets, then relevant verified photos or cutouts from cleared online sources. Use them where they clarify the subject. Respect graphics-only requests. Study references for ideas and create original compositions, timing and artwork. See [image selection and map overlays](.agents/skills/edit-terminal-maps/references/map-overlays.md).
- For creative production, open the [cross-skill video reference routing](docs/references/reference-routing.md) and select only the relevant visual studies. All custom skills share this source; do not copy another creator's frames, art or audio into exports. Distinguish observed studies, original schematic boards and unviewed/pending videos. Record one concrete visual adaptation and verification per shot where helpful.
- Verify sources, dates, quotations, statistics, boundaries and coordinates. Keep unverified facts out of final visuals. Record provenance in [the asset registry](assets/registry.json).
- Use [brand tokens](src/theme/brand.ts) for documentaries and supplied brand assets for client work. Keep contrast clear and highlights restrained. Avoid neon bloom, elastic headlines and decorative typing. Show literal text entry in working interfaces.
- Drive motion with useCurrentFrame() and useVideoConfig(). Avoid wall-clock animation, CSS transitions, keyframes and unseeded randomness. Bundle data locally. On 16 GB machines start with two render workers and textures up to 2048 px.
- For a new video follow the director's planning checks. Before delivery complete the production guide's visual and technical review. Successful encoding alone cannot establish creative quality.

## Verify changes

Run `npm run validate:skills` for routing, references and skill safety. Run `npm run typecheck` and `npm test` for code changes. Demo smoke tests are `npm run render:preview` and `npm run render:demo`. For project renders follow the production guide.

Keep required footage under public/ with its project references. Generated renders belong in ignored out/ directories. Check storyboards and dynamic asset paths before removing media.

## Continue work safely

Read [the handoff](SESSION_HANDOFF.md) and [context](CONTEXT.md) when resuming. Check the branch, staged changes and working tree before editing. Keep unrelated work intact and stage only reviewed paths. Never publish private recordings, credentials or client archives.

For editor changes, trace a change from schema through compilation to preview and export. Keep simulated UI clearly labeled. Preserve locked scenes, revision checks and undo behavior. Follow [proposal handling](docs/AI_AGENT_INTEGRATION.md) for external edits.

At a checkpoint, update the handoff with the branch, last verified commit, open issues, test results and one concrete next action. Record durable decisions in docs and link them from the relevant guide. Distinguish checks run now from earlier results.
