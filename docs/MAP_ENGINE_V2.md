# GeoStudio Map Engine V2 — Universal Region Guide

`CinematicMapV2` (`src/components/map/v2/CinematicMapV2.tsx`) renders any region on Earth across three documentary aesthetics without duplicating components or writing region-specific code:

- **`satellite`**: NASA Blue Marble 4K blended with Natural Earth 1:50m Shaded Relief
- **`strategic-dark`**: Midnight ocean with sculpted slate terrain and geopolitical highlights
- **`historical-paper`**: Aged vellum parchment with optional `coastline-only` borders (zero modern nation-state borders) and antique neatline / Compass Rose chrome

---

## 1. Preparing Rasters for Any Geographic Region

All regional crops use a canonical `16:9` equirectangular alignment (`normalizeBoundsToAspect`), matching `1920x1080` D3-Geo projections sub-pixel. Raw source imagery is cached persistently under `.cache/map-sources/`.

### Preset Regions (`src/geo/regionPresets.json`)

- `hormuz` (`32..74E, 10.375..34N`)
- `taiwan-strait` (`109..133E, 17.75..31.25N`)
- `eastern-europe` (`8..44E, 39.375..59.625N`)
- `mediterranean` (`-8..40E, 24..51N`)

Generate all preset rasters at once:

```bash
npm run prepare:map-v2
```

Generate cached rasters for a **new custom geographic bounding box**:

```bash
node scripts/prepare-map-v2-assets.mjs \
  --region=south-china-sea \
  --bounds=102,2,124,24 \
  --styles=satellite,strategic-dark,historical-paper
```

This normalizes the bounding box to `16:9`, writes `public/maps/v2/{satellite,strategic,parchment}-south-china-sea.jpg`, and prints the exact `region` object to paste into your episode manifest.

---

## 2. `EpisodeManifestSchema` Map V2 Reference

Scenes with `sceneType: "cinematic-map-v2"` (or specifying `geo.mapStyle`) automatically render through `CinematicMapV2` inside `DocumentaryEpisode` (`src/compositions/DocumentaryEpisode.tsx`):

| Field | Type | Purpose |
| --- | --- | --- |
| `geo.mapStyle` | `'satellite' \| 'strategic-dark' \| 'historical-paper'` | Selects raster style, palette, halo contrast, and typography |
| `geo.region` | `string \| { id, bounds, isoIds? }` | Preset ID or custom `{ id, bounds: { minLon, maxLon, minLat, maxLat } }` |
| `geo.cameraMode` | `'regional' \| 'global-dive'` | Locked `1:10m` regional framing or world-to-region camera dive |
| `camera.start` / `camera.destination` | `{ lonLat, zoom, rotationDeg? }` | Simplified start-to-end camera path (or pass full `camera.keyframes[]`) |
| `geo.highlights` | `CountryHighlightSpec[]` | ISO 3166-1 numeric IDs (`'158'`, `'804'`, etc.) with color & hatch options |
| `geo.routes` | `TradeRouteSpec[]` | Animated curved maritime or overland routes with directional arrows |
| `geo.locations` | `MapLocationSpec[]` | Collision-avoided floating labels & markers (`capital`, `port`, `chokepoint`, `strategic`) |
| `geo.waterLabels` | `WaterLabelSpec[]` | Wide-tracked italic sea, basin, and mountain range typography |
| `geo.measurementCallout` | `{ from, to, label, startFrame? }` | Dashed geodesic caliper callout (e.g. `'21 nmi (39 km)'`) |
| `geo.terrainIntensity` | `number (0..1)` | Controls satellite/terrain raster visibility |
| `geo.borderStyle` | `{ mode?: 'modern' \| 'coastline-only' \| 'none', color?, width? }` | Use `'coastline-only'` for pre-modern historical maps to avoid anachronistic borders |
| `geo.atmosphereIntensity` | `number (0..2)` | Scales atmospheric horizon haze & peripheral vignette |
| `geo.filmGrainIntensity` | `number (0..3)` | Scales deterministic `256x256` film grain overlay (`0` disables) |

---

## 3. Minimal Scene Configuration Example

```ts
{
  id: '01-baltic-briefing',
  startSeconds: 0,
  durationSeconds: 6,
  durationInFrames: 180,
  narration: '',
  sceneType: 'cinematic-map-v2',
  geo: {
    projection: 'regional-equirectangular',
    mapStyle: 'strategic-dark',
    region: 'eastern-europe',
    terrainIntensity: 0.9,
    borderStyle: { mode: 'modern' },
    highlights: [{ isoId: '616', color: '#38BDF8', startFrame: 12, fillOpacity: 0.2 }],
    routes: [],
    locations: [{ id: 'warsaw', label: 'Warsaw', coordinates: [21.01, 52.23], variant: 'capital', role: 'hub', priority: 90, startFrame: 20 }],
    waterLabels: [{ id: 'baltic', text: 'Baltic Sea', coordinates: [19.2, 56.5], fontSize: 18, kind: 'water' }],
  },
  camera: {
    start: { lonLat: [21.0, 52.0], zoom: 1.2 },
    destination: { lonLat: [22.5, 53.2], zoom: 1.55 },
  },
  assets: ['map-v2-strategic-eastern-europe', 'natural-earth-countries-10m'],
  overlays: {
    kicker: 'NORTHERN FLANK',
    title: 'The Baltic Corridor',
    subtitle: 'Strategic maritime access & land chokepoints',
    citation: 'Natural Earth 1:10m · 50m Shaded Relief',
    showSubtitles: false,
  },
  sources: ['Natural Earth 1:10m'],
  transitionOut: { type: 'fade', durationInFrames: 15 },
}
```
