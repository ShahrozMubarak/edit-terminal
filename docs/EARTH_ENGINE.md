# GeoStudio 3D Earth Engine (`Phase 4B`)

The **Earth Engine** (`src/components/earth/`) adds deterministic Three.js / React Three Fiber 3D globe scenes and seamless **Globe-to-Map transitions** to GeoStudio while remaining offline-first, 16 GB RAM compatible, and style-aligned with `CinematicMapV2`.

---

## 1. Spherical Coordinate Contract (`src/geo/spherical.ts`)

All 3D geometry aligns sub-pixel to equirectangular Three.js `SphereGeometry(2.0, segments, segments)` UV coordinates (`u = (lon + 180) / 360`, `v = 0.5 + lat / 180`):

- **`latLonToCartesian(lat, lon, radius = 2.0)`**:
  - `x = radius * cos(lat) * cos(lon)`
  - `y = radius * sin(lat)`
  - `z = -radius * cos(lat) * sin(lon)`
- **`cartesianToLatLon(x, y, z)`**: Exact inverse (`< 1e-6°` round-trip error verified in Vitest).
- **Navigable vs. Great-Circle Routes**:
  - `sampleMaritimeSurfaceRoute(waypoints)`: Uses `d3-geo`'s `geoInterpolate` between explicit sea-lane waypoints hugging the ocean surface (`r = 2.014`).
  - `sampleGreatCircleArc(from, to)`: Elevated spherical geodesic arc (`maxAltitude = 0.24`), supporting ±180° antimeridian crossings (e.g., Tokyo ↔ Los Angeles).
- **Border Modes**:
  - `'modern'`: Natural Earth `1:50m` (`medium`/`high`) or `1:110m` (`low`) political borders + equirectangular `CanvasTexture` country fills.
  - `'coastline-only'`: Uses `land-50m.json` / `land-110m.json` physical coastlines with zero modern national boundaries (enforced by default in `historical-paper`).

---

## 2. Globe Themes & Replaceable Assets (`EarthThemes.ts`)

| Theme ID | Surface Shader | Atmosphere & Space | Default Border Mode |
| --- | --- | --- | --- |
| `satellite` | NASA Blue Marble + bump hillshading + water specular + NASA Black Marble night lights + Fair Clouds | Blue Fresnel rim (`#4EA8FF`), `#030812` | `modern` |
| `strategic-dark` | Slate mountain relief + subtle terminator night accents | Cyan-navy limb (`#38BDF8`), `#050C17` | `modern` |
| `historical-paper` | Parchment shaded relief shader (zero night lights/specular) | Warm sepia limb (`#D6AA72`), `#19130D` | `coastline-only` |

Pass `textureOverrides: { day?, night?, bump?, specular?, clouds? }` to swap in custom GPT-designed textures without changing component code.

---

## 3. Quality Profiles, Fallbacks & Intel Mac Benchmarks

Configured via `quality: 'low' | 'medium' | 'high'` in `EARTH_QUALITY_CONFIGS`:

| Profile | Segments | DPR | Overlay Canvas | Border Detail | Textures |
| --- | --- | --- | --- | --- | --- |
| `low` | `48` | `1` | `1024x512` | `110m` | `1024x512` (`public/earth/low/`) |
| `medium` | `72` | `1` | `2048x1024` | `50m` | `2048x1024` (`public/earth/` + `public/maps/v2/`) |
| `high` | `96` | `1.5` | `2048x1024` | `50m` | `2048x1024` |

### Measured Benchmarks (Intel Mac · Darwin `22.6.0` · 16 GB RAM · `--concurrency=2`)

- **Single 1080p Still (`npx remotion still EarthEngineShowcase`)**: ~`2.3s–3.0s` render (`medium` quality) across default WebGL and `--gl=swangle`.
- **30-second 720p Preview (`npm run render:earth-preview`, `900` frames)**: **`6m12s`** (`1280x720`, `30 FPS`, `3.3M`).
- **30-second 1080p Master (`npm run render:earth`, `900` frames)**: **`7m04s`** (`1920x1080`, `30 FPS`, `42M`).

### Software WebGL & 2D Fallback Notes

- On macOS Chromium Headless, `--gl=swiftshader` directly is disabled by Chromium (`GL_VENDOR = Disabled`); pass `--gl=swangle` to `scripts/render-video.mjs` when software WebGL is needed (`npx remotion still ... --gl=swangle` verified at `1.75s`).
- Setting `renderMode: '2d-fallback'` (or running where WebGL initialization throws) automatically renders `EarthFallback2D` via pure SVG `geoOrthographic().clipAngle(90)`.

---

## 4. `EpisodeManifestSchema` Examples

### A. Standalone 3D Earth Scene (`"earth-globe"`)

```ts
{
  id: '01-orbital-night',
  startSeconds: 0,
  durationSeconds: 6,
  durationInFrames: 180,
  narration: '',
  sceneType: 'earth-globe',
  earth: {
    theme: 'satellite',
    quality: 'medium',
    startLatLon: [24, 20],
    destinationLatLon: [26, 56],
    startDistance: 6.0,
    destinationDistance: 4.8,
    earthRotationDeg: 6,
    sunDirection: [4.2, 1.4, 4.4],
    nightLightsIntensity: 1.65,
    highlights: [{ isoId: '364', color: '#C85C5C', startFrame: 20, fillOpacity: 0.28 }],
    markers: [{ id: 'hormuz', label: 'Strait of Hormuz', lat: 26.58, lon: 56.25, startFrame: 30 }],
    routes: [{ id: 'pacific-air', kind: 'aviation', coordinates: [[139.69, 35.69], [-118.24, 34.05]], startFrame: 40, drawFrames: 60 }],
  },
  assets: ['map-v2-satellite-world', 'earth-night-2k'],
  overlays: { title: 'Solar Terminator & Chokepoints', citation: 'NASA Visible Earth', showSubtitles: false },
  sources: ['NASA Visible Earth', 'Natural Earth 50m'],
  transitionOut: { type: 'fade', durationInFrames: 15 },
}
```

### B. Globe-to-Map Transition (`"earth-to-map"`)

```ts
{
  id: '02-dive-to-taiwan',
  startSeconds: 5.5,
  durationSeconds: 7,
  durationInFrames: 210,
  narration: '',
  sceneType: 'earth-to-map',
  earth: {
    theme: 'satellite',
    quality: 'medium',
    startLatLon: [18, 94],
    startDistance: 6.1,
    highlights: [{ isoId: '158', color: '#E5B75B', startFrame: 18, fillOpacity: 0.32 }],
    transitionToMap: {
      enabled: true,
      region: 'taiwan-strait',
      mapStyle: 'satellite',
      handoffFrame: 86,
      handoffDurationFrames: 24,
    },
  },
  geo: {
    projection: 'regional-equirectangular',
    region: 'taiwan-strait',
    routes: [],
    locations: [{ id: 'taipei', label: 'Taipei', coordinates: [121.56, 25.03], variant: 'capital', role: 'hub', priority: 95, startFrame: 14 }],
  },
  camera: {
    start: { lonLat: [120.5, 24.5], zoom: 1.06 },
    destination: { lonLat: [120.8, 24.6], zoom: 1.62 },
  },
  assets: ['map-v2-satellite-world', 'map-v2-satellite-taiwan-strait'],
  overlays: { title: 'First Island Chain', citation: 'NASA Visible Earth · Natural Earth 1:10m', showSubtitles: false },
  sources: ['NASA Visible Earth', 'Natural Earth 1:10m'],
}
```

---

## 5. Known Limitations

- Continuous equirectangular-to-orthographic vertex morphing per polygon is intentionally replaced by a matched orbital-approach zoom crossfade (`EarthToMapTransition`) so `1:10m` detail swaps smoothly on 16 GB laptops without triangulation artifacts; `<ThreeCanvas>` unmounts right after `handoffEnd` to reclaim GPU memory.
- Cloud and night textures are cached up to `2048x1024` (`medium`/`high`) to stay safely within 16 GB Chromium heap limits.
