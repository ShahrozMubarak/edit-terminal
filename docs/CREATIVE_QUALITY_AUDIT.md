# Edit Terminal — Creative Quality Audit & Visual Benchmark Baseline

Evaluated against `docs/PROFESSIONAL_EDITING_RULES.md`, `docs/CINEMATIC_DIRECTION.md`, and `docs/VISUAL_QUALITY_CHECKLIST.md` using actual rendered stills on disk.

---

## 1. Audit of Existing Productions

### A. 30-Second Map Showcase (`out/map-showcase-30s-1080p.mp4` — Still: `out/map-still-310.png`)
- **What Works (Preserve)**:
  - Strong dark-slate ocean vs. landmass separation, subtle graticule, and clear visual hierarchy between primary gold countries and crimson conflict-hatched zones.
  - Progressive geodesic route animation (`Rotterdam -> Gibraltar -> Suez`) with clean stroke-halo labels and a restrained bottom-left lower-third.
- **What Needs Improvement**:
  - Some regional labels (`Jeddah`, `Cairo`) sit inside small dark boxes; typography can be bolder and integrated more organically into the map plane.
- **Honest Scores (1–10)**: Composition `8` | Typography `7` | Illustration/Cartography `8` | Smoothness `8` | Camera `8` | Storytelling `7` | Pacing `7` | Audio `N/A (silent)` | Brand `8` | Mobile Readability `7`.

### B. 30-Second Fasting Explainer v1 (`projects/five-day-fast-explainer/out/original-v1/`)
- **Inspected Stills**: `preview-fast-01-hook.png`, `preview-fast-02-day1-2.png`, `preview-fast-03-day2-3-ketosis.png`, `preview-fast-04-day4-5-timeline.png`, `preview-fast-05-closing.png`.
- **Why It Looked Generic & Cheap (Failed Creative Benchmark)**:
  1. `preview-fast-01-hook.png`: Huge empty `#081423` void with duplicated `"5 Days Without Food"` title and lower-third box.
  2. `preview-fast-02-day1-2.png`: Tiny cartoon characters standing on a flat line in front of a dim backdrop with a floating speech bubble and a small donut card.
  3. `preview-fast-03-day2-3-ketosis.png`: Identical 3-card SaaS dashboard grid (`0.5 mmol/L+`, bar list, `r ∝ √v` circles).
  4. `preview-fast-04-day4-5-timeline.png` & `05-closing.png`: Static presentation slide boxes in empty dark voids.
- **Honest Scores (1–10)**: Composition `3` | Typography `4` | Illustration `3` | Smoothness `6` | Camera `3` | Storytelling `4` | Pacing `5` | Audio `6` | Brand `5` | Mobile Readability `4`.

### C. Cartoon Engine Showcase (`out/phase4c-02-dialogue-lipsync.png`) & Documentary Draft (`projects/strait-of-hormuz-documentary/out/`)
- **Inspected Stills**: `out/phase4c-02-dialogue-lipsync.png`, `preview-doc-01-opening.png`, `preview-doc-04-cartoon-diplomacy.png`, `preview-doc-07-energy-scale.png`.
- **Strengths**: Clean 1:10m Gulf cartography and Earth-to-map transitions in the documentary draft; working FK rig + lip-sync timing.
- **Weaknesses**:
  - `preview-doc-01-opening.png` opens on an empty dark navy void with duplicated title boxes instead of a striking visual hook.
  - `preview-doc-07-energy-scale.png` uses the exact same 3-card SaaS dashboard layout (`20 M b/d`) as the failed fasting video.
  - `phase4c-02-dialogue-lipsync.png` and `preview-doc-04-cartoon-diplomacy.png` place small, stiff characters on a flat horizon in front of repetitive geometric houses or sparse cranes.
- **Honest Scores (1–10)**: Composition `5` | Typography `5` | Illustration `4` | Smoothness `7` | Camera `6` | Storytelling `6` | Pacing `6` | Audio `6` | Brand `7` | Mobile Readability `5`.

---

## 2. Phase 9 Fasting Recreation vs. v1 (`projects/five-day-fast-explainer/out/`)
- **Inspected Stills**: `preview-fast-01-hook.png` .. `preview-fast-05-closing.png` (`1080p`, `29.90s`, `15.0 MB`).
- Eliminated all SaaS dashboard cards and tiny cartoon characters; introduced large anatomical SVG illustrations, a Three.js 3D `KetoneBrain3D` visualization, radial spotlighting, and clinical prolonged-fasting risk framing.
- **Remaining Limitation**: Headlines (`60–78px`) were still slightly conservative compared to the `90–150px` Edit Terminal benchmark target, and all 5 scenes remained dark-navy toned rather than mixing light/editorial tonal contrast.

---

## 3. Target for the 20-Second Benchmark (`projects/edit-terminal-benchmark/`)
To establish the permanent creative reference for Edit Terminal:
- **Main Titles**: `96–128 px` (`90–150px` rule) and **Major Statistics**: `124–160 px` (`100–180px` rule).
- **Tonal Contrast**: Blend deep strategic map/3D scenes with a **warm light editorial paper beat** (`historical-paper` / ivory `#F5F1E8`) so not every scene is dark navy.
- **4 Motivated Beats (20s / 600 frames)**:
  1. *Hook (`5.0s`)*: Immediate `124px` statistic + large 1080p focal subject (no logo/intro waste).
  2. *Geographic Context (`5.5s`)*: `CinematicMapV2` strategic-dark push-in on the Strait of Hormuz (`21 nmi` corridor).
  3. *Editorial Contrast (`5.5s`)*: Warm ivory (`#F5F1E8`) editorial beat with `140px` stat + bold serif hierarchy.
  4. *3D Global Stakes (`4.5s`)*: `EarthGlobe` orbital reveal with maritime trade arcs & crisp closing takeaway.
