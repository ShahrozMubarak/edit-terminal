import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { EARTH_THEMES } from '../src/components/earth/EarthThemes';
import {
  EARTH_ENGINE_SCENE_DURATIONS,
  EARTH_ENGINE_SHOWCASE_META,
  EARTH_ENGINE_TRANSITION_FRAMES,
} from '../src/compositions/earth/EarthEngineShowcase';
import { STRAIT_OF_HORMUZ_MANIFEST } from '../src/episodes/straitOfHormuz';
import { WORLD_REGIONS_SHOWCASE_MANIFEST } from '../src/episodes/worldRegionsShowcase';
import { evaluateEarthCamera } from '../src/geo/earthCamera';
import {
  cartesianToLatLon,
  computeGlobeTargetForRegion,
  EARTH_RADIUS,
  equirectUVToLatLon,
  extractCountryBorderPositions,
  extractSphericalBorders,
  latLonToCartesian,
  latLonToEquirectUV,
  sampleGreatCircleArc,
  sampleMaritimeSurfaceRoute,
  shortestAngleDeltaDeg,
} from '../src/geo/spherical';
import {
  computeEpisodeDurationFrames,
  EpisodeManifestSchema,
  resolveEarthCameraKeyframes,
} from '../src/schemas/episode';

const ROOT_DIR = process.cwd();

describe('Phase 4B Advanced 3D Earth Engine', () => {
  it('converts lat/lon <-> 3D Cartesian and equirect UV with sub-micron precision', () => {
    const testPoints: [number, number][] = [
      [0, 0],
      [26.58, 56.25],
      [25.03, 121.56],
      [50.45, 30.52],
      [34.05, -118.24],
      [-33.87, 151.21],
      [84.5, -179.9],
      [-84.5, 179.9],
    ];

    for (const [lat, lon] of testPoints) {
      const [x, y, z] = latLonToCartesian(lat, lon, EARTH_RADIUS);
      expect(Math.abs(Math.hypot(x, y, z) - EARTH_RADIUS)).toBeLessThan(1e-9);
      const back = cartesianToLatLon(x, y, z);
      expect(Math.abs(back.lat - lat)).toBeLessThan(1e-6);
      expect(Math.abs(shortestAngleDeltaDeg(back.lon, lon))).toBeLessThan(1e-6);

      const [u, v] = latLonToEquirectUV(lat, lon);
      expect(u).toBeGreaterThanOrEqual(0);
      expect(u).toBeLessThanOrEqual(1);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
      const uvBack = equirectUVToLatLon(u, v);
      expect(Math.abs(uvBack.lat - lat)).toBeLessThan(1e-6);
      expect(Math.abs(shortestAngleDeltaDeg(uvBack.lon, lon))).toBeLessThan(1e-6);
    }

    // Prime meridian (+X), 90E (-Z), 90W (+Z) matching Three.js SphereGeometry UV mapping
    expect(latLonToCartesian(0, 0, 2)[0]).toBeCloseTo(2, 6);
    expect(latLonToCartesian(0, 90, 2)[2]).toBeCloseTo(-2, 6);
    expect(latLonToCartesian(0, -90, 2)[2]).toBeCloseTo(2, 6);
  });

  it('samples antimeridian-safe Pacific great-circle arcs distinct from surface maritime corridors', () => {
    // Tokyo (139.69E) -> Los Angeles (118.24W) must stay on the Pacific hemisphere, NOT cross Europe/Africa
    const arcPts = sampleGreatCircleArc([139.69, 35.69], [-118.24, 34.05], {
      steps: 64,
    });
    expect(arcPts).toHaveLength(65);

    const mid = arcPts[32];
    const midGeo = cartesianToLatLon(mid[0], mid[1], mid[2]);
    // Shortest Pacific midpoint lies near ~170°E / 170°W and northern latitude (>40°N), never near lon=0°
    expect(Math.abs(midGeo.lon)).toBeGreaterThan(150);
    expect(midGeo.lat).toBeGreaterThan(40);
    expect(Math.hypot(mid[0], mid[1], mid[2])).toBeGreaterThan(EARTH_RADIUS + 0.15);

    // Navigable maritime route hugs ocean surface closely
    const seaPts = sampleMaritimeSurfaceRoute(
      [
        [32.3, 31.27],
        [43.33, 12.58],
        [56.25, 26.58],
      ],
      { samplesPerSegment: 10 }
    );
    expect(seaPts.length).toBeGreaterThan(15);
    for (const p of seaPts) {
      const r = Math.hypot(p[0], p[1], p[2]);
      expect(r).toBeGreaterThan(EARTH_RADIUS);
      expect(r).toBeLessThan(EARTH_RADIUS + 0.03);
    }
  });

  it('extracts spherical borders cleanly and enforces coastline-only for historical paper theme', () => {
    expect(EARTH_THEMES['historical-paper'].defaultBorderMode).toBe('coastline-only');
    expect(EARTH_THEMES.satellite.defaultBorderMode).toBe('modern');
    expect(EARTH_THEMES['strategic-dark'].defaultBorderMode).toBe('modern');

    const modernVerts = extractSphericalBorders('50m', 'modern');
    const coastVerts = extractSphericalBorders('50m', 'coastline-only');
    expect(modernVerts.length).toBeGreaterThan(10_000);
    expect(coastVerts.length).toBeGreaterThan(10_000);
    expect(modernVerts.length).not.toBe(coastVerts.length);

    const taiwanOutline = extractCountryBorderPositions('158', '50m');
    expect(taiwanOutline.length).toBeGreaterThan(30);
  });

  it('evaluates deterministic Earth camera interpolation across antimeridian and links region presets', () => {
    const kfs = [
      { frame: 0, lon: 170, lat: 20, distance: 6.0, tiltDeg: 10, rollDeg: -4 },
      { frame: 100, lon: -170, lat: 30, distance: 4.0, tiltDeg: 0, rollDeg: 0 },
    ];
    const midA = evaluateEarthCamera(50, kfs);
    const midB = evaluateEarthCamera(50, kfs);
    expect(midA).toEqual(midB);
    // Shortest wrap between +170 and -170 passes through ±180°, not 0°
    expect(Math.abs(midA.lon)).toBeGreaterThan(175);
    expect(midA.lat).toBeCloseTo(25, 3);
    expect(midA.distance).toBeCloseTo(5.0, 3);

    const twTarget = computeGlobeTargetForRegion('taiwan-strait');
    expect(twTarget.lon).toBeCloseTo(121, 1);
    expect(twTarget.lat).toBeCloseTo(24.5, 1);
    expect(twTarget.approachDistance).toBeGreaterThanOrEqual(2.9);
  });

  it('validates earth-globe and earth-to-map scenes in EpisodeManifestSchema while keeping backwards compatibility', () => {
    const sampleManifest = EpisodeManifestSchema.parse({
      episodeId: 'test-earth-pipeline',
      title: 'Test Earth Pipeline',
      fps: 30,
      width: 1920,
      height: 1080,
      scenes: [
        {
          id: 'earth-01',
          startSeconds: 0,
          durationSeconds: 5,
          durationInFrames: 150,
          sceneType: 'earth-globe',
          earth: {
            theme: 'satellite',
            quality: 'low',
            startLatLon: [20, 40],
            destinationLatLon: [26, 56],
            highlights: [{ isoId: '364', color: '#C85C5C', startFrame: 15 }],
            markers: [{ id: 'm1', label: 'Hormuz', lat: 26.58, lon: 56.25 }],
            routes: [
              {
                id: 'r1',
                kind: 'maritime',
                coordinates: [
                  [50.15, 26.64],
                  [56.25, 26.58],
                ],
                startFrame: 20,
                drawFrames: 45,
              },
            ],
          },
          assets: ['map-v2-satellite-world', 'earth-night-2k'],
          overlays: { title: 'Test Globe', citation: 'NASA Visible Earth' },
          sources: ['NASA'],
          transitionOut: { type: 'fade', durationInFrames: 15 },
        },
        {
          id: 'earth-02',
          startSeconds: 4.5,
          durationSeconds: 6,
          durationInFrames: 180,
          sceneType: 'earth-to-map',
          earth: {
            theme: 'strategic-dark',
            quality: 'medium',
            transitionToMap: {
              enabled: true,
              region: 'eastern-europe',
              mapStyle: 'strategic-dark',
              handoffFrame: 70,
              handoffDurationFrames: 24,
            },
          },
          assets: ['map-v2-strategic-world', 'map-v2-strategic-eastern-europe'],
          overlays: { title: 'Test Handoff', citation: 'Natural Earth' },
          sources: ['Natural Earth'],
        },
      ],
    });

    expect(computeEpisodeDurationFrames(sampleManifest)).toBe(315);
    const kfs = resolveEarthCameraKeyframes(sampleManifest.scenes[0].earth!, 150);
    expect(kfs).toHaveLength(2);
    expect(kfs[1].lon).toBe(56);

    // Backwards compatibility checks
    expect(computeEpisodeDurationFrames(EpisodeManifestSchema.parse(STRAIT_OF_HORMUZ_MANIFEST))).toBe(1800);
    expect(computeEpisodeDurationFrames(EpisodeManifestSchema.parse(WORLD_REGIONS_SHOWCASE_MANIFEST))).toBe(450);

    // Exact 30.0s duration math for EarthEngineShowcase
    const sum =
      EARTH_ENGINE_SCENE_DURATIONS.orbitalNight +
      EARTH_ENGINE_SCENE_DURATIONS.globalRoutes +
      EARTH_ENGINE_SCENE_DURATIONS.taiwanHandoff +
      EARTH_ENGINE_SCENE_DURATIONS.europeHandoff +
      EARTH_ENGINE_SCENE_DURATIONS.historicalGlobe;
    expect(sum - 4 * EARTH_ENGINE_TRANSITION_FRAMES).toBe(900);
    expect(EARTH_ENGINE_SHOWCASE_META.durationInFrames).toBe(900);
  });

  it('has all required 2K and 1K Earth textures cached on disk and registered in assets/registry.json', () => {
    const expected = [
      'public/earth/earth-night-2k.jpg',
      'public/earth/earth-bump-2k.jpg',
      'public/earth/earth-specular-2k.jpg',
      'public/earth/earth-clouds-2k.png',
      'public/earth/low/earth-night-1k.jpg',
      'public/earth/low/earth-bump-1k.jpg',
      'public/earth/low/earth-specular-1k.jpg',
      'public/earth/low/earth-clouds-1k.png',
      'public/earth/low/satellite-world-1k.jpg',
      'public/earth/low/strategic-world-1k.jpg',
      'public/earth/low/parchment-world-1k.jpg',
    ];

    const registry = JSON.parse(
      fs.readFileSync(path.join(ROOT_DIR, 'assets/registry.json'), 'utf8')
    ) as { assets: Array<{ id: string; localPath?: string }> };
    const paths = new Set(registry.assets.map((a) => a.localPath));

    for (const rel of expected) {
      const abs = path.join(ROOT_DIR, rel);
      expect(fs.existsSync(abs), `${rel} missing`).toBe(true);
      expect(fs.statSync(abs).size).toBeGreaterThan(8_000);
      expect(paths.has(rel), `${rel} missing in registry.json`).toBe(true);
    }
  });
});
