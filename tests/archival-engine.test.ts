import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ArchivalSceneSpecSchema,
  clampSafePan,
  replaceArchivalAsset,
  resolveArchivalAssetOverrides,
  validateParallaxCoverage,
} from '../src/archival/archivalSchema';
import { ARCHIVAL_SAMPLE_ASSETS } from '../src/archival/sampleAssets';
import {
  ARCHIVAL_SHOWCASE_FRAMES,
  ARCHIVAL_SHOWCASE_MANIFEST,
} from '../src/episodes/archivalShowcase';
import { EpisodeManifestSchema } from '../src/schemas/episode';

const ROOT = process.cwd();

describe('Phase 4D: Archival & Mixed-Media Engine', () => {
  it('verifies all Phase 4D sample PNG/JPEG/WebP/SVG assets and thumbnails exist on disk', () => {
    for (const asset of Object.values(ARCHIVAL_SAMPLE_ASSETS)) {
      const fullPath = path.join(ROOT, 'public', asset.src);
      expect(fs.existsSync(fullPath), `Missing sample asset: ${asset.src}`).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size).toBeGreaterThan(200);
    }

    // Verify PNG cutout actually uses RGBA (color type 6 in IHDR byte 25)
    const pngBuf = fs.readFileSync(
      path.join(ROOT, 'public', ARCHIVAL_SAMPLE_ASSETS.vesselCutout.src)
    );
    expect(pngBuf[0]).toBe(137);
    expect(pngBuf[1]).toBe(80); // 'P'
    expect(pngBuf[25]).toBe(6); // RGBA alpha channel
  });

  it('detects exposed blank edges in validateParallaxCoverage and clamps safely', () => {
    const unsafe = validateParallaxCoverage({
      startScale: 1.02,
      endScale: 1.05,
      maxAbsPanX: 80,
      maxAbsPanY: 10,
    });
    expect(unsafe.valid).toBe(false);
    expect(unsafe.exposedEdgePx).toBeGreaterThan(50);

    const safe = validateParallaxCoverage({
      startScale: 1.12,
      endScale: 1.22,
      maxAbsPanX: 80,
      maxAbsPanY: 40,
    });
    expect(safe.valid).toBe(true);
    expect(safe.exposedEdgePx).toBe(0);

    const clamped = clampSafePan(200, -150, 1.1, 1920, 1080);
    expect(clamped.x).toBeCloseTo(96, 1);
    expect(clamped.y).toBeCloseTo(-54, 1);
  });

  it('replaces archival assets via data-only assetOverrides without altering component code', () => {
    const collageScene = ARCHIVAL_SHOWCASE_MANIFEST.scenes.find(
      (s) => s.id === 'archival-05-map-collage'
    );
    expect(collageScene?.archival).toBeDefined();
    const resolved = resolveArchivalAssetOverrides(collageScene!.archival!);
    expect(resolved.mapCollage?.cutoutLayers[0].asset.src).toBe(
      'archival/demo-beacon-cutout.png'
    );

    const directSwap = replaceArchivalAsset(
      collageScene!.archival!,
      'archival-demo-vessel-png',
      'archival/demo-harbor-plate.jpg'
    );
    expect(directSwap.mapCollage?.cutoutLayers[0].asset.src).toBe(
      'archival/demo-harbor-plate.jpg'
    );
  });

  it('validates the 25-second ARCHIVAL_SHOWCASE_MANIFEST through EpisodeManifestSchema', () => {
    const parsed = EpisodeManifestSchema.parse(ARCHIVAL_SHOWCASE_MANIFEST);
    expect(parsed.scenes).toHaveLength(5);
    // 165 + 150 + 165 + 150 + 180 - 4 * 15 = 750 frames (25.0s at 30fps)
    expect(ARCHIVAL_SHOWCASE_FRAMES).toBe(750);

    const modes = parsed.scenes.map((s) => s.archival?.mode);
    expect(modes).toEqual([
      'cutout-layers',
      'ken-burns',
      'document-reveal',
      'split-compare',
      'map-collage',
    ]);
  });

  it('rejects malformed archival scene specs with missing required fields', () => {
    const bad = ArchivalSceneSpecSchema.safeParse({
      mode: 'invalid-mode',
    });
    expect(bad.success).toBe(false);
  });
});

