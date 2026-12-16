import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateParallaxCoverage } from '../src/archival/archivalSchema';
import {
  RIG_PART_IDS,
  withReplacedPartAssets,
} from '../src/cartoon/characterSchema';
import { getCharacterManifest } from '../src/cartoon/characters';
import { CartoonSceneSpecSchema } from '../src/schemas/episode';
import { GeoStudioThemeSchema } from '../src/theme/themes';

const ROOT = process.cwd();

describe('Phases 7A–7D: Editorial Visual Identity, Vector Rig Pack & Reversible Integration', () => {
  it('validates assets/themes/geostudio-editorial-v2.json against GeoStudioThemeSchema', () => {
    const raw = JSON.parse(
      fs.readFileSync(
        path.join(ROOT, 'assets', 'themes', 'geostudio-editorial-v2.json'),
        'utf8'
      )
    );
    const parsed = GeoStudioThemeSchema.parse(raw);
    expect(parsed.id).toBe('dark-documentary');
    expect(parsed.colors.goldAccent).toBe('#E5B75B');
  });

  it('verifies all 8 Phase 7B/7C SVGs contain genuine editable vector geometry and zero scripts', () => {
    const expected = [
      'public/packs/editorial-narrator-v1/narrator-head.svg',
      'public/packs/editorial-narrator-v1/narrator-hair.svg',
      'public/packs/editorial-narrator-v1/narrator-coat.svg',
      'public/packs/editorial-narrator-v1/prop-tanker.svg',
      'public/packs/editorial-narrator-v1/prop-port-building.svg',
      'public/packs/editorial-environments-v1/env-historical-harbor.svg',
      'public/packs/editorial-environments-v1/env-modern-strait-port.svg',
      'public/packs/editorial-environments-v1/env-natural-coastal-cliffs.svg',
    ];
    for (const rel of expected) {
      const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(content).toContain('<svg');
      expect(content.toLowerCase()).not.toContain('<script');
      expect(content.toLowerCase()).not.toContain('<image'); // genuine vector, not wrapped raster
    }

    // 2200x1240 over 1920x1080 = ~1.145x bleed -> safe for +/- 80px pan
    const cov = validateParallaxCoverage({
      startScale: 1.14,
      endScale: 1.18,
      maxAbsPanX: 80,
      maxAbsPanY: 45,
    });
    expect(cov.valid).toBe(true);
  });

  it('swaps historian-narrator parts to Phase 7B editorial SVGs reversibly while preserving all 21 rig slots', () => {
    const baseline = getCharacterManifest('historian-narrator');
    const upgraded = withReplacedPartAssets(baseline, {
      head: {
        kind: 'svg-file',
        src: 'packs/editorial-narrator-v1/narrator-head.svg',
        width: 160,
        height: 160,
      },
      hair: {
        kind: 'svg-file',
        src: 'packs/editorial-narrator-v1/narrator-hair.svg',
        width: 160,
        height: 120,
      },
      clothing: {
        kind: 'svg-file',
        src: 'packs/editorial-narrator-v1/narrator-coat.svg',
        width: 160,
        height: 180,
      },
    });

    expect(upgraded.parts).toHaveLength(RIG_PART_IDS.length);
    const upHead = upgraded.parts.find((p) => p.id === 'head');
    const baseHead = baseline.parts.find((p) => p.id === 'head');
    expect(upHead?.asset.kind).toBe('svg-file');
    expect(upHead?.asset.src).toBe('packs/editorial-narrator-v1/narrator-head.svg');
    // Baseline remains completely untouched (reversible rollback)
    expect(baseHead?.asset.kind).toBe('procedural-svg');
  });

  it('accepts layerAssetOverrides.fullBackdrop and prop dimensions in CartoonSceneSpecSchema', () => {
    const parsed = CartoonSceneSpecSchema.safeParse({
      environment: 'maritime-port',
      timeOfDay: 'day',
      layerAssetOverrides: {
        fullBackdrop: 'packs/editorial-environments-v1/env-modern-strait-port.svg',
      },
      actors: [],
      props: [
        {
          id: 'tanker',
          type: 'ship',
          x: 960,
          y: 690,
          assetSrc: 'packs/editorial-narrator-v1/prop-tanker.svg',
          width: 360,
          height: 200,
        },
      ],
    });
    expect(parsed.success).toBe(true);
  });
});

