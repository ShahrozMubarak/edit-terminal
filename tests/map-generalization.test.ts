import fs from 'node:fs';
import path from 'node:path';
import { geoDistance } from 'd3-geo';
import { describe, expect, it } from 'vitest';
import { STRAIT_OF_HORMUZ_MANIFEST } from '../src/episodes/straitOfHormuz';
import {
  WORLD_REGIONS_SHOWCASE_FRAMES,
  WORLD_REGIONS_SHOWCASE_MANIFEST,
} from '../src/episodes/worldRegionsShowcase';
import { buildRegionalEquirectAtlas } from '../src/geo/regionalAtlas';
import {
  computeCameraFraming,
  computeEquirectCrop,
  computeRegionWorldRect,
  MAP_REGION_PRESETS,
  normalizeBoundsToAspect,
  resolveMapRegion,
} from '../src/geo/regions';
import {
  computeEpisodeDurationFrames,
  EpisodeManifestSchema,
  resolveSceneCameraKeyframes,
} from '../src/schemas/episode';

const ROOT_DIR = process.cwd();
const EARTH_RADIUS_KM = 6371;

describe('Phase 4A.1 Universal Map Engine & Production Integration', () => {
  it('normalizes arbitrary geographic bounds to 16:9 and computes valid crop/world rects', () => {
    const normalized = normalizeBoundsToAspect({
      minLon: 118,
      maxLon: 123,
      minLat: 21.5,
      maxLat: 26.5,
    });
    const ratio =
      (normalized.maxLon - normalized.minLon) /
      (normalized.maxLat - normalized.minLat);
    expect(Math.abs(ratio - 16 / 9)).toBeLessThan(0.01);

    const worldRect = computeRegionWorldRect(MAP_REGION_PRESETS.hormuz.bounds);
    expect(Math.abs(worldRect.x - 1130.6667)).toBeLessThan(0.05);
    expect(Math.abs(worldRect.y - 358.6667)).toBeLessThan(0.05);
    expect(Math.abs(worldRect.width - 224)).toBeLessThan(0.05);
    expect(Math.abs(worldRect.height - 126)).toBeLessThan(0.05);

    const crop = computeEquirectCrop(MAP_REGION_PRESETS['taiwan-strait'].bounds, 4096, 2048);
    expect(crop.x).toBeGreaterThanOrEqual(0);
    expect(crop.y).toBeGreaterThanOrEqual(0);
    expect(crop.x + crop.width).toBeLessThanOrEqual(4096);
    expect(crop.y + crop.height).toBeLessThanOrEqual(2048);

    const atlas = buildRegionalEquirectAtlas('taiwan-strait');
    const framing = computeCameraFraming(
      [
        [121.56, 25.03],
        [120.3, 22.62],
      ],
      atlas.projectPoint
    );
    expect(framing.zoom).toBeGreaterThanOrEqual(1);
    expect(framing.zoom).toBeLessThanOrEqual(8);
  });

  it('builds sub-pixel aligned 1:10m atlases for all 4 preset regions with auto-discovered countries & landPath', () => {
    const regionExpectations: Record<string, string[]> = {
      hormuz: ['364', '512', '784'],
      'taiwan-strait': ['158', '156', '392'],
      'eastern-europe': ['804', '616', '642', '112', '643'],
      mediterranean: ['380', '300', '792', '818'],
    };

    for (const [id, requiredIsos] of Object.entries(regionExpectations)) {
      const region = resolveMapRegion(id);
      const atlas = buildRegionalEquirectAtlas(region);

      const topLeft = atlas.projectPoint([region.bounds.minLon, region.bounds.maxLat]);
      const bottomRight = atlas.projectPoint([region.bounds.maxLon, region.bounds.minLat]);
      expect(topLeft).not.toBeNull();
      expect(bottomRight).not.toBeNull();
      expect(Math.abs(topLeft![0] - 0)).toBeLessThan(0.1);
      expect(Math.abs(topLeft![1] - 0)).toBeLessThan(0.1);
      expect(Math.abs(bottomRight![0] - 1920)).toBeLessThan(0.1);
      expect(Math.abs(bottomRight![1] - 1080)).toBeLessThan(0.1);

      expect(atlas.landPath.length).toBeGreaterThan(200);
      for (const iso of requiredIsos) {
        expect(atlas.countryById.get(iso), `Missing ISO ${iso} in ${id}`).toBeDefined();
      }
    }
  });

  it('validates both WORLD_REGIONS_SHOWCASE_MANIFEST (V2) and STRAIT_OF_HORMUZ_MANIFEST (legacy)', () => {
    const v2Parsed = EpisodeManifestSchema.parse(WORLD_REGIONS_SHOWCASE_MANIFEST);
    expect(v2Parsed.scenes).toHaveLength(3);
    expect(computeEpisodeDurationFrames(v2Parsed)).toBe(450);
    expect(WORLD_REGIONS_SHOWCASE_FRAMES).toBe(450);

    const kfs = resolveSceneCameraKeyframes(v2Parsed.scenes[0].camera, 165);
    expect(kfs).toHaveLength(2);
    expect(kfs[0].frame).toBe(0);
    expect(kfs[1].frame).toBe(164);

    // Confirm backwards compatibility with Phase 3 Strait of Hormuz manifest
    const legacyParsed = EpisodeManifestSchema.parse(STRAIT_OF_HORMUZ_MANIFEST);
    expect(computeEpisodeDurationFrames(legacyParsed)).toBe(1800);
  });

  it('caches and registers all 12 regional rasters across 4 preset regions', () => {
    const registryRaw = fs.readFileSync(path.join(ROOT_DIR, 'assets/registry.json'), 'utf8');
    const registry = JSON.parse(registryRaw) as {
      assets: Array<{ id: string; localPath?: string }>;
    };
    const localPaths = new Set(registry.assets.map((a) => a.localPath));

    for (const regionId of ['hormuz', 'taiwan-strait', 'eastern-europe', 'mediterranean']) {
      for (const prefix of ['satellite', 'strategic', 'parchment']) {
        const rel = `public/maps/v2/${prefix}-${regionId}.jpg`;
        expect(fs.existsSync(path.join(ROOT_DIR, rel)), `${rel} missing`).toBe(true);
        expect(fs.statSync(path.join(ROOT_DIR, rel)).size).toBeGreaterThan(25_000);
        expect(localPaths.has(rel), `${rel} missing from registry.json`).toBe(true);
      }
    }
  });

  it('enforces verified nautical-mile accuracy and realistic chokepoint spans', () => {
    const filesToCheck = [
      'src/components/map/RegionalTerrainMap.tsx',
      'src/components/map/v2/CinematicMapV2.tsx',
      'src/episodes/straitOfHormuz.ts',
      'src/compositions/v2/MapV2Showcase.tsx',
    ];
    for (const rel of filesToCheck) {
      const content = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8');
      expect(content).not.toContain('21 mi (39 km)');
      expect(content).not.toContain('21 mi / 39 km');
    }

    const taiwanSpanKm =
      geoDistance([119.52, 25.2], [120.48, 24.48]) * EARTH_RADIUS_KM;
    expect(taiwanSpanKm).toBeGreaterThan(110);
    expect(taiwanSpanKm).toBeLessThan(150);

    const hormuzSpanKm =
      geoDistance([56.35, 26.88], [56.45, 26.36]) * EARTH_RADIUS_KM;
    expect(hormuzSpanKm).toBeGreaterThan(35);
    expect(hormuzSpanKm).toBeLessThan(70);
  });
});
