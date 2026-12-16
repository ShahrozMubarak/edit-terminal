import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { SUPPORTED_FLAGS } from '../src/components/symbols/AnimatedFlag';
import { STRAIT_OF_HORMUZ_MANIFEST } from '../src/episodes/straitOfHormuz';
import {
  buildHormuzRegionalAtlas,
  buildWorldEquirectAtlas,
  HORMUZ_BOUNDS,
} from '../src/geo/regionalAtlas';
import {
  computeEpisodeDurationFrames,
  computeSceneStartFrames,
  EpisodeManifestSchema,
} from '../src/schemas/episode';

describe('Phase 3: Documentary Episode Pipeline & Strait of Hormuz Pilot', () => {
  it('validates STRAIT_OF_HORMUZ_MANIFEST via Zod and equals exact 60.0s (1800 frames)', () => {
    const parsed = EpisodeManifestSchema.parse(STRAIT_OF_HORMUZ_MANIFEST);
    expect(parsed.scenes).toHaveLength(6);
    expect(parsed.fps).toBe(30);
    expect(computeEpisodeDurationFrames(parsed)).toBe(1800);

    const starts = computeSceneStartFrames(parsed);
    expect(starts).toEqual([0, 300, 615, 945, 1260, 1545]);
  });

  it('aligns 1:10m regional equirectangular projection sub-pixel to 1920x1080 relief bounds', () => {
    const atlas = buildHormuzRegionalAtlas();
    expect(atlas.countries.length).toBeGreaterThanOrEqual(20);

    const topLeft = atlas.projectPoint([HORMUZ_BOUNDS.minLon, HORMUZ_BOUNDS.maxLat]);
    const bottomRight = atlas.projectPoint([HORMUZ_BOUNDS.maxLon, HORMUZ_BOUNDS.minLat]);
    expect(topLeft).not.toBeNull();
    expect(bottomRight).not.toBeNull();
    expect(Math.abs(topLeft![0] - 0)).toBeLessThan(0.1);
    expect(Math.abs(topLeft![1] - 0)).toBeLessThan(0.1);
    expect(Math.abs(bottomRight![0] - 1920)).toBeLessThan(0.1);
    expect(Math.abs(bottomRight![1] - 1080)).toBeLessThan(0.1);
  });

  it('verifies every scene ISO country ID, asset ID, and importer flag exists', () => {
    const regional = buildHormuzRegionalAtlas();
    const world = buildWorldEquirectAtlas();
    const registry = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'assets/registry.json'), 'utf8')
    ) as { assets: Array<{ id: string }> };
    const registryIds = new Set(registry.assets.map((a) => a.id));

    for (const scene of STRAIT_OF_HORMUZ_MANIFEST.scenes) {
      for (const assetId of scene.assets) {
        expect(registryIds.has(assetId), `Missing assetId ${assetId}`).toBe(true);
      }
      if (scene.geo) {
        const atlas =
          scene.geo.projection === 'hormuz-regional' ? regional : world;
        for (const hl of scene.geo.highlights) {
          expect(
            atlas.countryById.get(hl.isoId),
            `Missing ISO ${hl.isoId} in ${scene.id}`
          ).toBeDefined();
        }
      }
      if (scene.dataBriefing) {
        for (const f of scene.dataBriefing.flags) {
          expect(SUPPORTED_FLAGS).toContain(f.code);
        }
      }
    }
  });
});
