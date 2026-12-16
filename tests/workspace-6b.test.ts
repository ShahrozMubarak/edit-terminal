import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createGeoStudioServer } from '../server/geostudio-server.mjs';

const ROOT = process.cwd();

describe('Phase 6B: Script, Audio Waveform, Subtitles & Agent Proposal Workflow', () => {
  let tmpRoot: string;
  let server: ReturnType<typeof createGeoStudioServer>;
  let baseUrl: string;

  beforeAll(async () => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'geostudio-6b-test-'));
    fs.symlinkSync(path.join(ROOT, 'scripts'), path.join(tmpRoot, 'scripts'));
    fs.symlinkSync(path.join(ROOT, 'assets'), path.join(tmpRoot, 'assets'));
    fs.symlinkSync(path.join(ROOT, 'public'), path.join(tmpRoot, 'public'));

    server = createGeoStudioServer({ rootDir: tmpRoot });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Failed to bind server');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it('imports script preserving original, imports SRT, extracts real FFmpeg waveform, exports handoff, rejects bad proposal, and applies valid proposal respecting locked scenes', async () => {
    // 1. Create project
    const createRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: 'workspace-6b-doc',
        title: 'Workspace 6B Validation',
        region: 'mediterranean',
        themeId: 'dark-documentary',
      }),
    });
    expect(createRes.status).toBe(201);
    const created = await createRes.json();

    // 2. Import script -> preserves script.original.md
    const importScript = await fetch(`${baseUrl}/api/projects/workspace-6b-doc/import-script`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: '# Imported Script\n\nMaritime geography shapes trade routes.\n',
      }),
    });
    expect(importScript.status).toBe(200);
    expect(
      fs.existsSync(path.join(tmpRoot, 'projects', 'workspace-6b-doc', 'script.original.md'))
    ).toBe(true);

    // 3. Import SRT subtitles
    const srt = `1
00:00:00,400 --> 00:00:02,800
Maritime geography shapes trade routes.

2
00:00:03,000 --> 00:00:04,800
Verified captions align with preview and export.
`;
    const importSrt = await fetch(`${baseUrl}/api/projects/workspace-6b-doc/import-subtitles`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: srt }),
    });
    expect(importSrt.status).toBe(200);
    const afterSrt = await importSrt.json();
    expect(afterSrt.narration.timingSource).toBe('supplied');
    expect(afterSrt.narration.cues).toHaveLength(2);

    // 4. Extract real cached waveform via bundled ffmpeg/ffprobe
    const wfRes = await fetch(
      `${baseUrl}/api/projects/workspace-6b-doc/waveform?path=${encodeURIComponent(
        'audio/projects/mediterranean-brief-demo/med-01-opening.m4a'
      )}`
    );
    expect(wfRes.status).toBe(200);
    const wf = await wfRes.json();
    expect(wf.durationSeconds).toBeGreaterThan(2);
    expect(wf.peaks).toHaveLength(96);
    expect(Math.max(...wf.peaks)).toBeGreaterThan(0.1);

    // 5. Export agent handoff
    const handoffRes = await fetch(`${baseUrl}/api/projects/workspace-6b-doc/handoff`, {
      method: 'POST',
    });
    expect(handoffRes.status).toBe(200);
    const { handoff } = await handoffRes.json();
    expect(handoff.projectId).toBe('workspace-6b-doc');
    expect(handoff.availableSceneTypes).toContain('archival-scene');

    // 6. Lock scene-01-intro so proposals cannot overwrite it
    const lockedStoryboard = structuredClone(afterSrt.storyboard);
    lockedStoryboard.scenes[0].locked = true;
    const lockSave = await fetch(`${baseUrl}/api/projects/workspace-6b-doc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expectedRevision: afterSrt.meta.revision,
        storyboard: lockedStoryboard,
      }),
    });
    expect(lockSave.status).toBe(200);

    // 7. Reject invalid proposal
    const badProp = await fetch(`${baseUrl}/api/projects/workspace-6b-doc/proposals/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposal: {
          themeId: 'invalid-theme',
          scenes: [{ id: 'x', sceneType: 'fake-engine', durationSeconds: -5 }],
        },
      }),
    });
    expect(badProp.status).toBe(400);
    const badBody = await badProp.json();
    expect(badBody.valid).toBe(false);
    expect(badBody.errors.length).toBeGreaterThanOrEqual(2);

    // 8. Apply valid proposal -> preserves locked scene-01-intro and adds scene-02-proposed
    const applyRes = await fetch(`${baseUrl}/api/projects/workspace-6b-doc/proposals/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposal: {
          themeId: 'historical-paper',
          scenes: [
            {
              id: created.storyboard.scenes[0].id,
              sceneType: 'graphics-scene',
              durationSeconds: 99,
              overlays: { title: 'Should Be Blocked Because Locked', citation: 'x', accent: 'gold' },
            },
            {
              id: 'scene-02-proposed',
              label: 'Proposed Closing',
              sceneType: 'graphics-scene',
              durationSeconds: 6,
              graphics: {
                mode: 'closing-slate',
                headline: 'Applied Safely',
                keywords: [],
                closingCredits: { heading: 'Done', lines: ['Line 1'] },
              },
              overlays: { title: 'Applied Safely', citation: 'GeoStudio', accent: 'gold' },
            },
          ],
        },
      }),
    });
    expect(applyRes.status).toBe(200);
    const applied = await applyRes.json();
    expect(applied.diff.lockedSkipped).toContain(created.storyboard.scenes[0].id);
    expect(applied.diff.added).toContain('scene-02-proposed');
    expect(applied.project.meta.themeId).toBe('historical-paper');
    expect(applied.project.storyboard.scenes).toHaveLength(2);
    expect(applied.project.storyboard.scenes[0].durationSeconds).toBe(5); // locked scene preserved!
  });
});

