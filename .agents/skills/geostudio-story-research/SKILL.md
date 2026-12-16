---
name: geostudio-story-research
description: >-
  Converts geopolitical and historical scripts into fact-checked, source-verified,
  timestamped storyboards and shot lists with required geographic IDs, assets,
  camera moves, and transitions. Activate when researching topics, verifying
  claims, or breaking scripts into Remotion scenes.
---

# GeoStudio Story Research, Fact-Checking & Storyboarding

Use this skill to transform narrative scripts into structured, verified, frame-accurate documentary storyboards.

## Strict Integrity Rules

1. **Zero Fabrication**: Never invent historical dates, borders, treaties, quotations, statistics, or source citations. Mark unverified claims `[NEEDS VERIFICATION]` and omit them from final visuals until sourced.
2. **Primary / Authoritative Sources**: Prefer peer-reviewed history, UN/World Bank/IMF datasets, Natural Earth, USGS, NASA, and primary archival documents.
3. **Neutral Editorial Framing**: Present disputed borders or competing territorial claims transparently with explicit attribution.

## Script-to-Storyboard Workflow

1. **Break Script into Beats**: Segment narration into `4–12 s` visual beats (`120–360 frames` at `30 FPS`) matching natural breath and clause boundaries.
2. **Populate Scene Manifest**: For each beat, output structured JSON matching [Storyboard Schema](./references/storyboard-schema.md):
   - `id`, `startFrame`, `durationInFrames`, `narrationText`
   - `visualType` (`'map' | 'chart' | 'character' | 'composite'`)
   - `geo`: highlighted ISO 3166-1 numeric codes, route waypoints, disputed lines, focus bounding box
   - `assets`: required IDs from `assets/registry.json`
   - `camera`: `{ startZoom, endZoom, focusLonLat }`
   - `onScreenText`: headline, kicker, callouts, source citation
   - `transitionOut`: `'fade' | 'slide' | 'cut'` (`15` frames default for fades/slides)
3. **Check Timing Math**: Verify total duration accounts for `<TransitionSeries>` overlap (`sum(durationInFrames) - sum(transitionDurations)`).

## References

- See [Storyboard Schema Reference](./references/storyboard-schema.md) for the full JSON structure and Zod validation template.

## Validation

- Validate every generated storyboard JSON with Zod before building scene components.
- Cross-check all ISO IDs against `world-atlas` and all `assetId` entries against `assets/registry.json`.
