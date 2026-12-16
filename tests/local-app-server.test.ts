import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
  createGeoStudioServer,
  resolveSafeSubpath,
} from '../server/geostudio-server.mjs';

const ROOT = process.cwd();

describe('Phase 6A: Local App Server, Persistence & Optimistic Revisions', () => {
  let tmpRoot: string;
  let server: ReturnType<typeof createGeoStudioServer>;
  let baseUrl: string;

  beforeAll(async () => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'geostudio-app-test-'));
    // Symlink scripts and assets so CLI compilation runs cleanly in isolated temp root
    fs.symlinkSync(path.join(ROOT, 'scripts'), path.join(tmpRoot, 'scripts'));
    fs.symlinkSync(path.join(ROOT, 'assets'), path.join(tmpRoot, 'assets'));
    fs.symlinkSync(path.join(ROOT, 'public'), path.join(tmpRoot, 'public'));

    server = createGeoStudioServer({ rootDir: tmpRoot });
    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Failed to bind test server');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it('rejects path traversal attempts outside configured roots', () => {
    expect(() => resolveSafeSubpath(tmpRoot, '../../etc/passwd')).toThrow(
      /Path traversal/
    );
  });

  it('creates two projects, edits one, detects 409 stale-revision conflicts, restores revisions, and duplicates/archives', async () => {
    // 1. Create Project A & Project B
    const createA = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: 'alpha-doc',
        title: 'Alpha Documentary',
        region: 'hormuz',
        themeId: 'dark-documentary',
      }),
    });
    expect(createA.status).toBe(201);
    const projA = await createA.json();
    expect(projA.meta.revision).toBe(1);
    expect(projA.compiled.manifest.episodeId).toBe('alpha-doc');

    const createB = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: 'beta-doc',
        title: 'Beta Documentary',
        region: 'mediterranean',
        themeId: 'historical-paper',
      }),
    });
    expect(createB.status).toBe(201);

    // 2. Edit Project A -> revision 2
    const editA = await fetch(`${baseUrl}/api/projects/alpha-doc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expectedRevision: 1,
        meta: { title: 'Alpha Documentary Updated' },
      }),
    });
    expect(editA.status).toBe(200);
    const updatedA = await editA.json();
    expect(updatedA.meta.revision).toBe(2);
    expect(updatedA.meta.title).toBe('Alpha Documentary Updated');
    expect(updatedA.revisions).toContain(1);

    // 3. Stale browser save (expectedRevision=1) must return 409 Conflict
    const stale = await fetch(`${baseUrl}/api/projects/alpha-doc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expectedRevision: 1,
        meta: { title: 'Stale Overwrite Attempt' },
      }),
    });
    expect(stale.status).toBe(409);

    // 4. Restore revision 1 -> creates revision 3 with original title
    const restore = await fetch(
      `${baseUrl}/api/projects/alpha-doc/revisions/1/restore`,
      { method: 'POST' }
    );
    expect(restore.status).toBe(200);
    const restoredA = await restore.json();
    expect(restoredA.meta.title).toBe('Alpha Documentary');
    expect(restoredA.meta.revision).toBe(3);

    // 5. Duplicate & Archive
    const dup = await fetch(`${baseUrl}/api/projects/alpha-doc/duplicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newProjectId: 'alpha-doc-copy' }),
    });
    expect(dup.status).toBe(201);

    const arch = await fetch(`${baseUrl}/api/projects/beta-doc/archive`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: true }),
    });
    expect(arch.status).toBe(200);
    const archivedB = await arch.json();
    expect(archivedB.meta.archived).toBe(true);

    // 6. Verify compiled manifest on disk matches API manifest exactly
    const diskCompiled = JSON.parse(
      fs.readFileSync(
        path.join(tmpRoot, 'projects', 'alpha-doc', 'compiled-episode.json'),
        'utf8'
      )
    );
    expect(restoredA.compiled.manifest).toEqual(diskCompiled.manifest);
  });
});

