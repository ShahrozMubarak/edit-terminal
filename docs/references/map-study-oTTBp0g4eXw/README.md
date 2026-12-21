# Map Reference Study — `oTTBp0g4eXw` (`@GeoGlobeTales`)

> **Study-only reference** — frames archived strictly to reverse-engineer lighting, brightness, zooming, typography, shadows, and layering. Never copy another creator's frames, character art, or audio into exports.

## Source Metadata
- **Title:** Why Denmark Owns Greenland — World’s Largest Island
- **Channel:** `@GeoGlobeTales`
- **Duration:** `1:21` (81s)
- **URL:** https://youtube.com/shorts/oTTBp0g4eXw

## Archived Cropped Frames
| File | Beat | What It Shows |
| --- | --- | --- |
| `01-wide-satellite-hook.png` | `0:00` | Full North Atlantic/Europe/Sahara luminous satellite baseline (bright teal sea, white Greenland, warm golden Sahara `#E8C696`). |
| `02-whip-blur-transition.png` | `~0:08` | Heavy directional motion-blur whip transition bridging red-highlighted satellite Greenland into the relief story. |
| `03-relief-settlement-985ad.png` | `~0:17` | Bright slate-cerulean ocean (`#4A869D`), warm sunlit parchment hillshade (`#D6CCA9`) with 3D coastal drop shadow, embedded serif `985 AD`, anchored Viking/Inuit props with soft directional shadows. |
| `04-relief-signpost-shadow.png` | `~0:26` | Tighter Greenland framing with a 2.5D wooden signpost casting a long diagonal shadow across sunlit terrain. |
| `05-relief-norway-union-1261.png` | `~0:39` | Wide union view: multiply-blended royal cobalt blue (`#164AA8`) on Greenland/Iceland/Norway keeping mountain relief visible beneath color, crisp `#111820` borders, bold white serif `1261`. |
| `06-relief-kalmar-zoom.png` | `~0:52` | Tight country zoom (`~3.2×`) onto Scandinavia: vivid crimson multiply-blended fill (`#D62828`), visible ocean lat/lon graticule grid, crisp black perimeter border. |
| `07-relief-ownership-hierarchy.png` | `~1:05` | Ownership hierarchy: saturated crimson Denmark vs. muted salmon/peach Greenland (`#DFB6A8`) + embedded white serif `Greenland` connecting mother country and territory at a glance. |
| `08-satellite-closing-loop.png` | `~1:19` | Seamless loop back to the exact `0:00` luminous satellite framing, coral-red Greenland with thick crisp white coastline stroke (`#FFFFFF`). |

## Reverse-Engineered Visual Grammar

### 1. Dual Luminous Map System (Why It Looks Alive, Not Dark/Gloomy)
- **Mode A — Luminous Satellite World** (Hooks, modern beats, global context):
  - **Ocean:** Rich bright teal-blue (`#0B4861` deep → `#146D85` mid → `#1E859B` bright continental shelf) with clearly visible mid-ocean ridges. **Never black or murky navy.**
  - **Land:** Full-brightness sunlit natural satellite RGB (`luma ~1.08`, crisp snow-white ice caps, lush olive-green Europe, warm golden Sahara `#E8C696`). **Zero heavy dark gradient scrims smothering the map.**
  - **Highlights & Routes:** Solid/high-opacity coral red (`#DC4646`), pure crisp `2.5–3 px` white coastline strokes (`#FFFFFF`), glowing coral-red route arcs.
- **Mode B — Luminous 2.5D Tactile Relief World** (Historical narrative, territory shifts, unions):
  - **Ocean:** Airy bright slate-cerulean (`#4A869D → #5E9DB2`) with subtle latitude/longitude graticule grid (`rgba(14, 44, 60, 0.14)`).
  - **Land:** Warm sunlit parchment terrain (`#CFC5A1 → #DDD4B4`) with crisp NW directional hillshade and a **3D coastal drop shadow (`dx=+4, dy=+6, blur=5`) lifting every continent/island off the sea**.
  - **Territory Fills:** Bold **multiply-blended** faction colors (`#164AA8` royal cobalt, `#D62828` crimson, `#DFB6A8` subordinate peach) so sculpted mountain relief always stays visible beneath the color, framed by crisp `2–2.5 px` `#111820` perimeter borders.

### 2. Single-World Continuous Zooming
- One high-resolution full-region projection (`z5`, e.g., `2304×2560`) holds **every country** in the story.
- Camera glides continuously from **wide full map (`1.0×`) → tight country focus (`2.4×–3.5×`) → pull-back loop (`1.0×`)**.
- SVG stroke widths scale inversely with zoom (`strokeWidth / zoom`) so borders stay razor-crisp and never bloat at close zoom.

### 3. Shadows & Depth Layering
- Every coastline lifts slightly off the ocean via a unified drop shadow.
- Every prop, cutout, or signpost casts a consistent soft diagonal shadow down-right across the terrain.
- Transitions between major modes or distant locations use a **directional motion-blur whip** rather than a flat crossfade.

### 4. Typography
- **In-map dates & country names:** Classic serif (`Georgia`), embedded cleanly on land—soft muted sepia on parchment (`985 AD`) or bold ivory with crisp optical drop shadow over saturated fills (`1261`, `Greenland`).
- **Captions / headings:** Clean unboxed white sans (`Inter Tight Variable` / `SF Pro Display`), 2–4 words max, soft drop shadow—zero boxes, zero thick black comic outlines.
