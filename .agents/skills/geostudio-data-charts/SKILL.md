---
name: geostudio-data-charts
description: >-
  Guides Vox-style animated SVG charts, bar races, line/area progressions,
  choropleths, and scale comparisons in Remotion using deterministic frame math
  and verified statistics. Activate when visualizing quantitative trends or
  explanatory infographics.
---

# GeoStudio Data Visualization & Animated Charts

Use this skill to produce clear, editorial, Vox-style animated data graphics inside Remotion.

## Core Standards

1. **Verified Data Only**: Every number, percentage, and unit must trace to a verified source (`World Bank`, `IMF`, `UN Comtrade`, `SIPRI`, etc.) displayed in a bottom citation pill. Never fabricate statistics.
2. **Pure SVG + Frame Math**: Build bar, line, stacked-area, and comparison graphics in crisp SVG driven by `useCurrentFrame()` and `interpolate()` (`Easing.bezier(0.22, 1, 0.36, 1)`). Use `d3-scale` / `d3-shape` if needed, or pure typed geometry helpers.
3. **Typography & Alignment**:
   - Format all numeric readouts with `fontVariantNumeric: 'tabular-nums'` so animated counters never jitter horizontally.
   - Highlight the focal series in `#E5B75B` (or `#C85C5C` for risk/decline) while keeping secondary baselines muted in `#94A3B8` / `#34495E`.
4. **Restrained Motion**: Animate bar widths, line `strokeDashoffset`, and milestone callouts cleanly with `2–3` frame staggers; avoid bouncy overshoots on quantitative axes (which distort perceived values).

## Validation

- Verify axis domains include `0` for bar charts so comparisons are visually honest.
- Check keyframe stills at `0%`, `50%`, and `100%` animation progress for label overlap and `tabular-nums` stability.
