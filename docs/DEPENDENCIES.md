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
| `zod` | `4.6.7` | Runtime validation for storyboard & composition props (pinned for Remotion 4.0.550) | MIT |
| `@remotion/three` | `4.0.550` | Remotion `<ThreeCanvas>` WebGL deterministic integration | Remotion License* |
| `@react-three/fiber` | `^9.8.2` | React 19 renderer for Three.js | MIT |
| `three` | `^0.187.0` | WebGL 3D globe geometry, GLSL shaders, and line overlays | MIT |
| `@types/three` (dev) | `^0.187.0` | Strict TypeScript definitions for `three` | MIT |
| `ffmpeg-static` (dev) | `^5.3.0` | Workspace-local FFmpeg 6.1.1 binary fallback for macOS <15 | GPL-3.0 (static FFmpeg binary) |
| `ffprobe-static` (dev) | `^3.1.0` | Workspace-local FFprobe 4.0.2 binary for stream auditing | Apache-2.0 / GPL FFprobe binary |
| `typescript` (dev) | `^5.7.3` | Strict type checking | Apache-2.0 |
| `vitest` (dev) | `^3.0.9` | Unit & GIS data integrity tests | MIT |

*\*Remotion License Note: Free for individuals, non-profits, and for-profit organizations with up to 3 employees (including commercial YouTube video creation). For-profit organizations with 4+ employees require a Remotion Company License.*

## Optional Future Dependencies (Install Only When Needed)

- **Google Fonts Bundling**: `@remotion/google-fonts@4.0.550`
- **Charts / Icons**: `d3-scale`, `d3-shape`, `lucide-react`

## Cross-Platform Compatibility (Intel Mac 16 GB & Windows)

- **WebGL Rendering & Fallbacks**: `@remotion/three@4.0.550` + `@react-three/fiber@9.8.2` + `three@0.187.0` run cleanly alongside `react@19.3.1`. On headless Chromium (`Darwin 22.6.0`), default GL and `--gl=swangle` (software SwiftShader-on-ANGLE) both render WebGL cleanly; `--gl=swiftshader` directly is disabled by modern Chromium on macOS (`scripts/render-video.mjs` accepts `--gl=<backend>`). `EarthGlobe` also provides an automatic pure-SVG `geoOrthographic` 2D fallback (`EarthFallback2D`) when WebGL is unavailable.
- **No Global FFmpeg Required**: Windows, Linux, and macOS 15+ use Remotion's bundled `@remotion/compositor`. On macOS <15 (e.g., Ventura 13.x `Darwin 22.6.0`), Remotion 4.0.550's `libavdevice.dylib` references macOS 15 SDK symbol `_AVCaptureDeviceTypeContinuityCamera`, so `scripts/render-video.mjs` automatically renders via `remotion render --sequence` and encodes H.264 MP4 using workspace-local `ffmpeg-static`, while `scripts/probe-video.mjs` uses `ffprobe-static`.
- **16 GB RAM Render Guardrails**: `remotion.config.ts` sets `concurrency=2` and `jpeg` intermediate frames to prevent OOM on 16 GB laptops.
- **Portability**: Avoid shell-specific path assumptions; npm scripts use cross-platform Node scripts.
