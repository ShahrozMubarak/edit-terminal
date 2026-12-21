# B-roll, cutaways and pacing

Synthesized from the Ashutosh Pratihast (*The Real Money Game*), OverSimplified, Cleo Abram, and Think School studies. Use real human acting, cohesive color-graded B-roll, and deliberate pacing breathers so videos feel unmistakably human-directed—never like automated AI slop.

---

## 1. Emotion- & Objection-Matched Movie/TV Cutaways (`2–4s`)

Source brief `2–4` second film or TV reaction shots for **emotional beats and viewer objections**, not just literal nouns:

- **Daily Grind / Exhaustion**: Relatable commuter/office struggle shots (e.g., *Joker* on the bus, cramped cubicle fatigue) when describing routine pain points.
- **Skeptical Viewer Interruption**: Cut straight to a blunt reaction shot (e.g., *Pulp Fiction* incredulity) right when voicing the audience's mental excuse (*"What a joke bro! I don't know coding..."*), then cut back hard to reframe.
- **Cultural Stereotypes & Concrete Examples**: Ground abstract ideas (greedy villain tropes, starting a business, trading time for money) in recognizable human moments rather than sterile stock footage.
- **Rule**: Keep cutaways tight (`2–4s`), never over-explain them with on-screen paragraphs, and let the actor's micro-expression carry the beat.

---

## 2. Cohesive, Color-Graded Atmospheric B-Roll

Never drop mismatched, bright, generic stock clips onto the timeline:

- **Tactile Macro & Motion Shots**: Prefer shallow depth-of-field macro textures (warm flames, brass clocks/hourglasses for *time*, smooth vehicle/city tracking shots) over flat wide office stock.
- **Unified Color Grade & Vignette**: Apply a consistent warm-amber / deep-shadow grade and soft edge vignette across B-roll segments so every clip belongs to the same visual world as your maps and motion graphics.

---

## 3. Real Leader & News Anchor Trust Clips (`5–7s`)

Weave short `5–7` second verified real-world clips into opening hooks, credibility proof beats, and post-diagram payoffs:

- **News Anchors & Broadcast Footage**: Anchor claims of real-world crises or market shifts with authentic broadcast segments and a quiet lower-left source tag (`PBS | RETROREPORT`, `NEWS ARCHIVE`).
- **Leader & Expert Clips**: Cut briefly to real speeches or commentary when introducing key figures or proving why a mathematical/geopolitical diagram matters in reality.

---

## 4. Tactile Mixed-Media Punctuation

When pairing stills or cutaways with typography, avoid generic SaaS cards:

- **Movie Still + Single Serif Question**: Layer one bold textured serif prompt (e.g., **"Why ?"**) directly over an expressive close-up still on rhetorical turns.
- **Aged Newsprint Portrait Collages**: Layer subject portraits over distressed newsprint clippings with subtle film grain and sepia grading.
- **Ink-Reveal Dictionary / Concept Cards**: Reveal localized definitions or key terms inside ragged ink/paper matte masks rather than hard-edged boxes.

---

## 5. Pacing and pauses

Nonstop whip-pans, glitch transitions, and wall-to-wall voiceover create listener fatigue and scream "AI edit":

- **Alternate Fast Bursts (`2–4s`) with Clean Resets**: Between high-energy cutaway/motion sequences, drop briefly to a clean black frame (`10–15` frames) or a minimal bronze-on-black chapter card (`PART 6`) to reset mental attention.
- **Spoken Transition Bridges**: Pair chapter resets with deliberate narrative bridges—check-in hooks (*"Are you still with me?"*), attention-reset cues (*"Listen very carefully"*), or mid-sentence self-interruptions (*"Stop."*).
- **Creator/A-Roll Anchoring**: When A-roll or host camera is available, cut back for core thesis statements and proof lists so the piece feels authored by a real director.

---

## 6. Cinematic B-Roll Motion & Transition Mechanics

Codified from [broll-cinematic-study-25](../../../../docs/references/broll-cinematic-study-25/README.md) (`25` frames across 3 Reels, study-only):

1. **Axial Z-Push, Orbital Drift & Streak Cuts (`01`–`08`, `1.5–2.5s`)**: Pair steady axial Z-axis push-ins and subtle orbital/Dutch rolls (`~20°`) with hard beat-matched cuts, horizontal glitch/motion-warp light streaks (`06`), and luminance bloom swells inside a locked `21:9` letterbox matte.
2. **Editorial `4×3` Grid, Press Wipes & Brand Dividers (`09`–`16`, `0.8–1.5s`)**: Elevate panel footage with a razor-thin dark `4×3` overlay grid (`09`); animate news headlines via **2.5D Ken Burns pan-and-zoom + two-stage left-to-right marker wipes** (yellow across names → red across conflict phrase, `10`); punch through live clips with full-frame solid brand-color pattern-interrupt cards (`15`) and oversized year anchors (`13`).
3. **Diegetic Screen-in-Screen Handoffs (`24`→`25`)**: Push steadily via slow dolly into a powered-off AI/3D retro CRT TV or monitor (`24`), then flicker the screen on with real archival interview footage mapped cleanly behind the curved bezel and scanline glass (`25`).
4. **HUD Tracking Reticles, CAD Parallax & Spotlight Reveals (`17`, `20`–`23`)**: Upgrade desaturated stock/aerospace B-roll with tracked red `x/y` bounding boxes and a rotating dashed-circle vector reticle (`20`, `21`). Pan 2.5D CAD/wireframe blueprints with multi-speed grid/pin parallax (`22`, `23`). Break busy cuts with dark radial spotlight holds pairing glowing italic serif + bold sans (`0.3–0.6s` word cadence, `17`).

---

## 7. Remotion Implementation & Provenance Checklist

1. **Frame-Accurate Video**: Render local clips via `<OffthreadVideo>` with explicit `startFrom` and `endAt` frame bounds so renders stay deterministic on 16 GB RAM (`--concurrency=2`).
2. **Audio Continuity**: Duck background music cleanly under spoken cutaways (`-16` to `-14 LUFS` dialogue target) and bridge hard cuts with subtle room-tone or motivated SFX (never a whoosh on every cut).
3. **Attribution & Fair-Use Discipline**: Log clip sources in `assets/registry.json` and include quiet corner source credits on archival/broadcast trust clips.
