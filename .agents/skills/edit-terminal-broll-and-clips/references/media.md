# Hybrid Asset Pipeline (Code + Internet/Verified Photos + AI Artwork)

Choose the sources that serve the shot.
1. **Code Graphics**: Remotion React/SVG vector overlays, `d3-geo` TopoJSON maps, animated charts, and Three.js 3D models.
2. **Verified Internet / Public-Domain Media**: Real archival photos, authentic newspaper/journal plates, NASA/NOAA space imagery (logged in `assets/registry.json`).
3. **AI-Generated Artwork**: Transparent PNG character pose sheets, bespoke editorial illustrations, and layered backgrounds generated via ChatGPT Work / `image-generator` and plugged into `heroAssetPath` or `partAssetOverrides`.
4. **Real Leader & News Anchor Trust Clips (`5–7s`)**: Intercut short `5–7` second verified clips of real political/business leaders or broadcast news anchors (rendered via `<OffthreadVideo>` with clean source attribution) during opening hooks, credibility proof beats, or post-diagram payoffs to anchor abstract motion graphics in real-world trust. Always label illustrative vs. real data clearly with quiet corner micro-disclaimers (`*ARTISTIC RENDERING` vs. `*DATA SOURCE: ...`). For cutaway timing and color grading, see [editing](editing.md).

## Cinematic Stock, Footage & AI Visual Selection Guide

Study-only reference library: [broll-cinematic-study-25](../../../../docs/references/broll-cinematic-study-25/README.md) (`25` frames across 3 Instagram Reels).

| Visual Role | Choose This (High-Craft) | Reject This (Generic / Cheap) |
| --- | --- | --- |
| **Atmospheric Stock / CGI B-Roll** (`01`–`08`) | Moody, deep-black or natural-light widescreen (`21:9` / `16:9`) clips with **one isolated luminous focal subject** or golden-hour tracking motion (`16`, `18`). | Bright, cluttered office/handshake stock clips with flat lighting and competing colors. |
| **Archival Panels & Studio Portraits** (`09`, `11`–`14`) | Authentic conference/stage clips framed with a subtle dark `4×3` grid (`09`), crisp neutral-grey studio portraits (`14`), and high-res news mastheads (`10`). | Blurry low-res web thumbnails, watermarked stock agencies, or unattributed quotes. |
| **Diegetic AI Set Pieces** (`24`–`25`) | Original AI-generated or 3D moody physical environments (e.g., vintage CRT TV on a warm-lit dark desk) framing real archival clips behind curved glass. | Dropping raw full-screen talking-head clips onto blank flat backgrounds with zero atmospheric context. |
| **Technical & CAD Schematics** (`22`–`23`) | Sepia monochrome mechanical drawings with orange callout pins or green-phosphor wireframes layered with subtle telemetry curves for engineering beats. | Sterile flat clip-art icons or dense unreadable SaaS dashboards. |

Log every production clip, photograph, and AI-generated set plate (source URL, license, attribution, local path) in `assets/registry.json`.
