# Strait of Hormuz — 60-Second Documentary Pilot Storyboard

**Composition ID**: `StraitOfHormuzPilot`
**Resolution / FPS**: `1920x1080` (`720p` preview), `30 FPS`, `1,800` frames (`60.0s`)
**Visual Identity**: GeoStudio Dark Navy (`#081423`, `#101F33`, `#34495E`, `#F1F5F9`, `#E5B75B`, `#C85C5C`)
**Verified Primary Sources**: U.S. Energy Information Administration (EIA), Natural Earth (`1:10m` / `1:50m` vectors & `1:50m` Shaded Relief)

## Timeline & Frame Budget

`Total = (315 + 330 + 345 + 330 + 300 + 255) - (5 × 15) = 1,800 frames (60.0s)`

| Scene ID | Start | Duration | Visual Type | Narration Script | Verified Data & Geographic Focus |
| --- | --- | --- | --- | --- | --- |
| `01-hook-world-zoom` | `0.0s` (`f0`) | `10.5s` (`315f`) | `world-zoom` | "Every day, nearly twenty million barrels of oil—roughly twenty percent of global petroleum consumption—squeeze through a single maritime bottleneck." | World Equirectangular Relief (`world-relief.jpg`) zooming from global framing (`1.0x`) onto Persian Gulf (`3.4x`); Iran (`364`), Oman (`512`), UAE (`784`), Saudi Arabia (`682`). |
| `02-geography-narrowest` | `10.0s` (`f300`) | `11.0s` (`330f`) | `regional-corridor` | "This is the Strait of Hormuz. At its narrowest point, it measures twenty-one nautical miles wide, with shipping lanes only two nautical miles across in each direction." | `1:10m` Natural Earth coastline + `hormuz-relief.jpg`; dual IMO Traffic Separation Scheme lanes; `21 nmi / 39 km` dimension callout; `Strait of Hormuz`, `Musandam`, `Bandar Abbas` labels. |
| `03-infrastructure-tankers` | `20.5s` (`f615`) | `11.5s` (`345f`) | `maritime-infrastructure` | "Connecting the Persian Gulf to open ocean, tankers also carry roughly one-fifth of the world's liquefied natural gas past Iranian and Omani shores." | Animated oil tankers & LNG carriers transiting shipping corridors; Ras Tanura (`682`), Ras Laffan (`634`), Kharg Island (`364`), Fujairah (`784`) terminal/LNG icons. |
| `04-global-dependency-stats` | `31.5s` (`f945`) | `11.0s` (`330f`) | `data-briefing` | "Roughly eighty-four percent of crude passing here flows to Asian economies—led by China, India, Japan, and South Korea." | Vox-style KPI counters (`~20M b/d`, `~20% LNG`, `84% Asia`), bar chart (`EIA` 2024 Asian share vs rest of world), waving `CN`, `IN`, `JP`, `KR` flag symbols. |
| `05-bypass-pipelines` | `42.0s` (`f1260`) | `10.0s` (`300f`) | `bypass-pipelines` | "Because disruption threatens global supply, Saudi Arabia's East-West pipeline and the Emirates' Fujairah terminal bypass the strait—yet capacity remains limited." | Animated pipeline vectors: Abqaiq -> Yanbu (`East-West Petroline`) & Habshan -> `Fujairah` (`ADCOP`); pulsing bypass terminal markers. |
| `06-analyst-conclusion` | `51.5s` (`f1545`) | `8.5s` (`255f`) | `analyst-outro` | "Until alternatives match its scale, the Strait of Hormuz remains energy's most critical maritime chokepoint." | `DocumentaryCharacter` (`analyst`, speaking, dossier) beside concise summary card, `hormuz-relief` subtle backdrop, and closing source credits. |

## Audio Architecture

- **Narration**: Offline English TTS (`Daniel`, `-14 LUFS`, 48 kHz) synchronized per scene start frame (`adelay` in master mix, `<Audio>` tracks in Remotion).
- **Music Bed**: Original royalty-free dark ambient underscore (`music-bed.m4a`, ducked `-18 dB` under active narration).
- **SFX**: Subtle sonar/chokepoint pulse (`sfx-ping.m4a` at Scene 2 lock-on) and soft editorial transition swell (`sfx-swell.m4a`).
