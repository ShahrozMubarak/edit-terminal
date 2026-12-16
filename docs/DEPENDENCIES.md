# GeoStudio Dependencies & Compatibility

## Installed Core Packages (`package.json` + `package-lock.json`)

| Package | Installed Spec | Purpose | License |
| --- | --- | --- | --- |
| `remotion` | `4.0.550` | Deterministic React video framework | Remotion License* |
| `@remotion/cli` | `4.0.550` | Studio, still/video renderer, bundled FFmpeg/FFprobe | Remotion License* |
| `@remotion/transitions` | `4.0.550` | `<TransitionSeries>`, `fade()`, `slide()` | Remotion License* |
| `@remotion/paths` | `4.0.550` | SVG path length & deterministic path helpers | Remotion License* |
| `react` / `react-dom` | `^19.0.0` | UI & SVG scene rendering | MIT |
| `d3-geo` | `^3.1.1` | Geographic projections, graticules, `geoInterpolate`, `geoLength` | ISC |
| `topojson-client` | `^3.1.0` | Decode TopoJSON into GeoJSON features | ISC |
| `world-atlas` | `^2.0.2` | Offline Natural Earth 110m/50m country TopoJSON | ISC (Natural Earth PD data) |
| `zod` | `^3.24.2` | Runtime validation for storyboard & composition props | MIT |
| `typescript` (dev) | `^5.7.3` | Strict type checking | Apache-2.0 |
| `vitest` (dev) | `^3.0.9` | Unit & GIS data integrity tests | MIT |

*\*Remotion License Note: Free for individuals, non-profits, and for-profit organizations with up to 3 employees (including commercial YouTube video creation). For-profit organizations with 4+ employees require a Remotion Company License.*

## Optional Future Dependencies (Install Only When Needed)

- **3D Scenes**: `three`, `@types/three`, `@react-three/fiber`, `@remotion/three@4.0.550`
- **Google Fonts Bundling**: `@remotion/google-fonts@4.0.550`
- **Charts / Icons**: `d3-scale`, `d3-shape`, `lucide-react`

## Cross-Platform Compatibility (Intel Mac 16 GB & Windows)

- **No Global FFmpeg Required**: `@remotion/compositor` bundles `ffmpeg` and `ffprobe` (`npx remotion ffmpeg` / `npx remotion ffprobe`).
- **16 GB RAM Render Guardrails**: `remotion.config.ts` sets `concurrency=2` and `jpeg` intermediate frames to prevent OOM on 16 GB laptops.
- **Portability**: Avoid shell-specific path assumptions; npm scripts use standard Node/Remotion CLI flags.
