import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createGeoStudioServer } from '../server/geostudio-server.mjs';

const ROOT = process.cwd();

describe('Phase 6C: Asset Pack Validation, Replacement/Rollback & Scene Templates', () => {
  let tmpRoot: string;
  let server: ReturnType<typeof createGeoStudioServer>;
  let baseUrl: string;

  beforeAll(async () => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'geostudio-6c-test-'));
    fs.symlinkSync(path.join(ROOT, 'scripts'), path.join(tmpRoot, 'scripts'));
    fs.mkdirSync(path.join(tmpRoot, 'assets'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'public'), { recursive: true });
    fs.writeFileSync(
      path.join(tmpRoot, 'assets', 'registry.json'),
      JSON.stringify({ version: '1.0.0', assets: [] }, null, 2),
      'utf8'
    );

    server = createGeoStudioServer({ rootDir: tmpRoot });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Failed to bind test server');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it('imports valid SVG pack, rejects unsafe SVG/traversal/unlicensed font, replaces & rolls back cleanly, and saves templates', async () => {
    // 1. Reject unsafe SVG containing <script>
    const badSvg = await fetch(`${baseUrl}/api/assets/import-pack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packId: 'bad-pack',
        assets: [
          {
            id: 'xss-icon',
            filename: 'bad.svg',
            source: 'test',
            license: 'MIT',
            svgContent: '<svg><script>alert(1)</script></svg>',
          },
        ],
      }),
    });
    expect(badSvg.status).toBe(400);

    // 2. Reject path traversal filename
    const badPath = await fetch(`${baseUrl}/api/assets/import-pack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packId: 'bad-pack',
        assets: [
          {
            id: 'trav',
            filename: '../escape.svg',
            source: 'test',
            license: 'MIT',
            svgContent: '<svg></svg>',
          },
        ],
      }),
    });
    expect(badPath.status).toBe(400);

    // 3. Reject unlicensed font
    const badFont = await fetch(`${baseUrl}/api/assets/import-pack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packId: 'font-pack',
        assets: [
          {
            id: 'my-font',
            filename: 'demo.woff2',
            contentBase64: Buffer.from('fakefont').toString('base64'),
          },
        ],
      }),
    });
    expect(badFont.status).toBe(400);

    // 4. Import valid SVG pack
    const originalSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#E5B75B"/></svg>';
    const okPack = await fetch(`${baseUrl}/api/assets/import-pack`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        packId: 'editorial-icons',
        assets: [
          {
            id: 'icon-gold-dot',
            type: 'svg-icon',
            filename: 'gold-dot.svg',
            source: 'GeoStudio Test',
            license: 'MIT',
            svgContent: originalSvg,
          },
        ],
      }),
    });
    expect(okPack.status).toBe(201);

    // 5. Replace asset -> verify new content -> rollback -> verify exact original content
    const replacedSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#C85C5C"/></svg>';
    const repRes = await fetch(`${baseUrl}/api/assets/replace`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assetId: 'icon-gold-dot', svgContent: replacedSvg }),
    });
    expect(repRes.status).toBe(200);
    const assetDiskPath = path.join(tmpRoot, 'public', 'packs', 'editorial-icons', 'gold-dot.svg');
    expect(fs.readFileSync(assetDiskPath, 'utf8')).toBe(replacedSvg);

    const rbRes = await fetch(`${baseUrl}/api/assets/rollback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ assetId: 'icon-gold-dot' }),
    });
    expect(rbRes.status).toBe(200);
    expect(fs.readFileSync(assetDiskPath, 'utf8')).toBe(originalSvg);

    // 6. Save & retrieve reusable data-only scene template
    const tplRes = await fetch(`${baseUrl}/api/templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hormuz Map Opening',
        scene: { sceneType: 'cinematic-map-v2', durationSeconds: 10 },
      }),
    });
    expect(tplRes.status).toBe(201);
    const listTpl = await (await fetch(`${baseUrl}/api/templates`)).json();
    expect(listTpl.templates).toHaveLength(1);
    expect(listTpl.templates[0].name).toBe('Hormuz Map Opening');
  });
});

