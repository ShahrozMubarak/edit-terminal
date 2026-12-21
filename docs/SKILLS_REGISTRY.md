# Edit Terminal skill registry

Start with [the task router](../AGENTS.md). Nine project guides and three framework guides are discoverable under `.agents/skills/`. Each folder has one SKILL.md. Topic notes live in references/ and load on demand. The original project guides are consolidated below. Earlier names are lookup keys for older prompts and handoffs.

## Project guides and previous names

| Previous name | Current guide | Detailed note |
| --- | --- | --- |
| New illustrated storytelling guide | [edit-terminal-2d-storytelling](../.agents/skills/edit-terminal-2d-storytelling/SKILL.md) | [Five short studies](../.agents/skills/edit-terminal-2d-storytelling/references/studies.md) |
| `edit-terminal-director` | [edit-terminal-director](../.agents/skills/edit-terminal-director/SKILL.md) | [visual-direction](../.agents/skills/edit-terminal-director/references/visual-direction.md) |
| `geostudio-story-research` | [edit-terminal-director](../.agents/skills/edit-terminal-director/SKILL.md) | [research](../.agents/skills/edit-terminal-director/references/research.md) |
| `geostudio-cartography-gis` | [edit-terminal-maps](../.agents/skills/edit-terminal-maps/SKILL.md) | [cartography](../.agents/skills/edit-terminal-maps/references/cartography.md) |
| `edit-terminal-character-maps` (new) | [edit-terminal-character-maps](../.agents/skills/edit-terminal-character-maps/SKILL.md) | Hybrid map/character staging, anchored actors, pose choreography and transitions |
| `geostudio-advanced-maps` | [edit-terminal-maps](../.agents/skills/edit-terminal-maps/SKILL.md) | [terrain-and-globes](../.agents/skills/edit-terminal-maps/references/terrain-and-globes.md) |
| `geostudio-motion-cinema` | [edit-terminal-motion-graphics](../.agents/skills/edit-terminal-motion-graphics/SKILL.md) | [camera](../.agents/skills/edit-terminal-motion-graphics/references/camera.md) |
| Additional project guide | [edit-terminal-motion-recipes](../.agents/skills/edit-terminal-motion-recipes/SKILL.md) | Runnable Remotion examples and two frame studies |
| `edit-terminal-motion-ads` | [edit-terminal-motion-graphics](../.agents/skills/edit-terminal-motion-graphics/SKILL.md) | [ads](../.agents/skills/edit-terminal-motion-graphics/references/ads.md) |
| `geostudio-documentary-design` | [edit-terminal-motion-graphics](../.agents/skills/edit-terminal-motion-graphics/SKILL.md) | [design](../.agents/skills/edit-terminal-motion-graphics/references/design.md) |
| `geostudio-data-charts` | [edit-terminal-motion-graphics](../.agents/skills/edit-terminal-motion-graphics/SKILL.md) | [charts](../.agents/skills/edit-terminal-motion-graphics/references/charts.md) |
| `geostudio-3d-graphics` | [edit-terminal-motion-graphics](../.agents/skills/edit-terminal-motion-graphics/SKILL.md) | [3d](../.agents/skills/edit-terminal-motion-graphics/references/3d.md) |
| `edit-terminal-broll-and-clips` | [edit-terminal-broll-and-clips](../.agents/skills/edit-terminal-broll-and-clips/SKILL.md) | [editing](../.agents/skills/edit-terminal-broll-and-clips/references/editing.md) |
| `geostudio-assets-licensing` | [edit-terminal-broll-and-clips](../.agents/skills/edit-terminal-broll-and-clips/SKILL.md) | [licensing](../.agents/skills/edit-terminal-broll-and-clips/references/licensing.md) |
| `geostudio-svg-characters` | [edit-terminal-characters](../.agents/skills/edit-terminal-characters/SKILL.md) | [rigging](../.agents/skills/edit-terminal-characters/references/rigging.md) |
| `geostudio-audio-ffmpeg` | [edit-terminal-production](../.agents/skills/edit-terminal-production/SKILL.md) | [audio](../.agents/skills/edit-terminal-production/references/audio.md) |
| `geostudio-batch-pipeline` | [edit-terminal-production](../.agents/skills/edit-terminal-production/SKILL.md) | [batch](../.agents/skills/edit-terminal-production/references/batch.md) |
| `geostudio-qa-visual-testing` | [edit-terminal-production](../.agents/skills/edit-terminal-production/SKILL.md) | [verification](../.agents/skills/edit-terminal-production/references/verification.md) |
| `geostudio-typescript-architecture` | [edit-terminal-engineering](../.agents/skills/edit-terminal-engineering/SKILL.md) | [architecture](../.agents/skills/edit-terminal-engineering/references/architecture.md) |
| `geostudio-agent-collaboration` | [edit-terminal-engineering](../.agents/skills/edit-terminal-engineering/SKILL.md) | [handoff](../.agents/skills/edit-terminal-engineering/references/handoff.md) |

The director's earlier chapters on acting, pacing and media selection now live in [characters](../.agents/skills/edit-terminal-characters/references/acting.md), [motion graphics](../.agents/skills/edit-terminal-motion-graphics/references/pacing.md) and [B-roll](../.agents/skills/edit-terminal-broll-and-clips/references/media.md). The visual matrix and changelog remain with the director. The ad guide retains the [reference studies](../.agents/skills/edit-terminal-motion-graphics/references/studies.md) and [frame recipes](../.agents/skills/edit-terminal-motion-graphics/references/frames.md).

## Shared visual reference routing

All nine project guides link to the [cross-skill video reference routing matrix](references/reference-routing.md). It uses the existing style-board, pose sheets, prior observed studies and pending user-selected Shorts. Framework packages retain upstream content; use the project guide for visual choices.

## Framework guides

| Scope | Guide |
| --- | --- |
| Remotion API and composition details | [remotion-best-practices](../.agents/skills/remotion-best-practices/SKILL.md) |
| React performance and rendering | [react-best-practices](../.agents/skills/react-best-practices/SKILL.md) |
| Editor interface and accessibility review | [web-design-guidelines](../.agents/skills/web-design-guidelines/SKILL.md) |

Upstream authors and version metadata remain in each package. The React package uses the local folder name for discovery and resolves three links into rules/. Recheck these after upstream updates. Run `npm run validate:skills` after any move. Keep historical setup and milestone counts as records of those releases.
