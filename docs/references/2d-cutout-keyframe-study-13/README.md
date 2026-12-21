# 2D Keyframed Cutout Animation Study — 13 Frames & Live Motion Breakdown (`Ubc27oraXSI`)

> **Study-only reference** — user-supplied screenshots and live browser motion observations of `@HoodieGuyStories` archived strictly to reverse-engineer **pure 2D keyframe cutout animation (zero 3D)**. **Never copy third-party frames, faces, narrator likeness, or artwork into exports.** Extract the motion mechanics and build original Edit Terminal 2D cutout compositions in Remotion.

## 1. Frame-by-Frame Reverse Engineering (13 Reference Stills)

| # | File | Scene / Setup | Cutout / Keyframe Layering Mechanic | Expression / Prop Cue | Depth & Staging |
| --- | --- | --- | --- | --- | --- |
| 01 | `01-titanic-hull-crack-iceberg.jpg` | Ship hull impact | Flat ship hull cutout + jagged crack overlay + iceberg sliding in bottom-right corner | Dramatic impact damage revealed right above iceberg contact | Dark starry ocean sky vs. warm red-brown hull below |
| 02 | `02-titanic-band-cartoon-heads.jpg` | Musicians on deck | Real/painted musician bodies + **swappable 2D flat cartoon head masks** + foreground back-of-head OTS framing | Varying stoic/worried eyes & mouths + floating translucent music notes | Over-the-shoulder foreground blur gives depth with zero 3D |
| 03 | `03-titanic-officer-hand-stop.jpg` | Officer stopping passenger | Officer body cutout with **separate oversized raised stop-hand layer** pushed toward camera + cartoon face mask | Stern furrowed brows + open mouth + blocking palm | OTS foreground back-of-head opposite background lifeboat crowd |
| 04 | `04-titanic-funnel-lights-tilt.jpg` | Rising stakes / tilting ship | Angled photographic hull cutout rotated by keyframes against dark night sky | Warm glowing window rows contrasting pitch-black sky | Dramatic dutch-angle tilt sells danger using pure 2D rotation |
| 05 | `05-wolf-angry-eyes-brows.jpg` | Confrontation / stare | Sharp front-facing wolf cutout over blurred earth backdrop | Oversized flat 2D **wide eyes + thick angled angry eyebrows** | Heavy shallow-DOF background blur keeps focus locked on face |
| 06 | `06-anglerfish-sad-droopy-eyes.jpg` | Sad comedic beat | Centered underwater creature cutout over smooth teal depth gradient | **Half-lidded droopy 2D eyes + angled sad brows** + tiny rising bubble dots | Clean negative space above subject for crisp punchy caption |
| 07 | `07-cicada-underground-cross-section.jpg` | Forest floor cross-section | Ground plane split into grassy upper forest + dark soil cutaway beneath | Huge foreground cicada cutout oriented vertically in soil layer | Simple 2D layered cross-section communicates depth without 3D |
| 08 | `08-jellyfish-sick-bandaid-thermometer.jpg` | Sick / comedic status | Translucent jellyfish cutout over clean teal sea | **Band-aid prop + digital thermometer prop (`102.9`) + heavy droopy eyes** | Minimal props stacked straight onto key joint/face anchors |
| 09 | `09-jellyfish-mangled-fish-attack.jpg` | Two-sided attack beat | Two opposing fish cutouts sliding inward from left/right edges toward centered jellyfish | **Swapped bloodshot panic eyes** on jellyfish + wide shocked fish eyes | Clean mirrored edge-entry framing maximizes comedic tension |
| 10 | `10-black-widow-spider-web-blur.jpg` | Macro tension / gag | Foreground spider & web cutout sharp against heavily blurred background actor | Small pixelated gag censor patch (swap with clean comic prop in original work) | Crisp foreground-to-background blur separation |
| 11 | `11-greenland-shark-bored-eye.png` | Side-profile deadpan | Horizontal shark cutout sweeping across deep blue ocean gradient | Single **half-closed deadpan cartoon eye + heavy flat brow** | Strong horizontal silhouette with quiet backdrop |
| 12 | `12-crocodile-plover-riverbank.jpg` | Open-mouth interaction | Foreground crocodile cutout (left) + incoming bird cutout (right) with spread wings over riverbank | Wide cartoon googly eye + brow on crocodile facing incoming bird | Crisp triangle staging directing viewer gaze straight into jaws |
| 13 | `13-coyote-prairie-dog-teardrop.jpg` | Chase / escape beat | Left-edge predator cutout striding right toward fleeing prey cutout | Angry flat brow (coyote) vs. **blue 2D teardrop + worried brow** (prairie dog) | Clear left-to-right pursuit vector across flat prairie ground |

---

## 2. Live Motion Reverse-Engineering (`Ubc27oraXSI`)

- **Title**: `Animals That Are Secretly Best Friends...` (`@HoodieGuyStories`, **exact runtime `1:00`**)
- **Structure**: Hook (`0:00–0:03`) + four ~15s segments: Ravens & Wolves (`0:03–0:15`), Hermit Crabs & Sea Anemones (`0:15–0:30`), Coyotes & Badgers (`0:30–0:45`), Humans & Wild Dolphins (`0:45–1:00`).

### Verified 2D Keyframe Motion Mechanics (Zero 3D)
1. **Rigid 2D Keyframe Puppet Stack**: Every object, background, limb, eye, and prop moves strictly with 2D `translate(x, y)`, `rotate(deg)`, `scale(s)`, and `opacity` driven by timeline keyframes — never a 3D mesh or physics simulation.
2. **Snappy Edge Entries & Bottom Pop-Ins (`6–12 frames`)**: Cutouts enter decisively from off-screen edges (e.g., raven gliding across upper sky while three wolf cutouts slide up simultaneously from the bottom frame edge; fish sliding inward from both sides).
3. **Parented Prop Attachment & Transport**: In the hermit crab beat, the anemone begins isolated, the crab slides in, the anemone translates/rotates directly onto the crab's shell, and then both move as **one parented group** onto the payoff prop.
4. **Discrete Expression & Pose Swaps (On Exact Spoken Words)**: Hold the textured body cutout stable and swap flat 2D eyes, eyebrows, mouths, tears, raised hands, or slapstick overlays on cue (`wide googly` → `angry furrowed` → `droopy sad` → `bloodshot panic` → `'X' defeat eyes + tongue`).
5. **Action/Prop Scale-Ups & Hard-Cut Viewpoint Flips (`1.5–3s` cadence)**: Cut cleanly between wide front view → side burrow/cross-section → over-the-shoulder → underwater cutaway (e.g., tail fluke pops up on `"SLAP"`, cast net scales/translates upward on `"SIGNALING"`, then hard-cuts underwater to the fish-filled net descending).
6. **Depth via Shallow-DOF Blur & Occasional Narrator Layering**: Keep foreground cutouts razor-sharp while softening distant painted/photo backgrounds with Gaussian blur to create instant 2.5D depth.

---

## 3. Adopt vs. Reject for Edit Terminal

- **Adopt**: pure 2D keyframed motion (`translate/rotate/scale/opacity`), `6–12` frame edge slides & pop-ins, parented prop transport, discrete flat 2D eye/brow/mouth/hand swaps on spoken words, sharp foreground vs. blurred background separation, cross-section cutaways, and snappy viewpoint hard cuts.
- **Reject**: copying any third-party creator likeness, faces, hoodie narrator silhouette, or copyrighted photo cutouts; messy thick-black outline comic captions over faces; unverified factual anecdotes. Always author original Edit Terminal characters/props, verify facts, and log assets in `assets/registry.json`.
