import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createGeoStudioServer } from '../server/geostudio-server.mjs';

const ROOT = process.cwd();

describe('Phase 6D: Persistent Render Queue, Immutable Snapshots & Restart Recovery', () => {
  let tmpRoot: string;
  let server: ReturnType<typeof createGeoStudioServer>;
  let baseUrl: string;

  beforeAll(async () => {
    tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'geostudio-6d-test-'));
    fs.symlinkSync(path.join(ROOT, 'scripts'), path.join(tmpRoot, 'scripts'));
    fs.symlinkSync(path.join(ROOT, 'assets'), path.join(tmpRoot, 'assets'));
    fs.symlinkSync(path.join(ROOT, 'public'), path.join(tmpRoot, 'public'));

    server = createGeoStudioServer({ rootDir: tmpRoot, autoStartQueue: false });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('Failed to bind server');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  });

  it('captures immutable snapshots immune to post-submission edits, supports cancel/retry, and recovers interrupted jobs on restart', async () => {
    // 1. Create project
    const cRes = await fetch(`${baseUrl}/api/projects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        projectId: 'queue-doc',
        title: 'Original Title Before Queue',
        region: 'hormuz',
        themeId: 'dark-documentary',
      }),
    });
    expect(cRes.status).toBe(201);

    // 2. Submit job to queue
    const qRes = await fetch(`${baseUrl}/api/render-queue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectId: 'queue-doc', profile: '720p' }),
    });
    expect(qRes.status).toBe(201);
    const { job } = await qRes.json();
    expect(job.status).toBe('queued');
    expect(job.eta).toBe('estimating');

    // 3. Edit project AFTER queue submission
    const editRes = await fetch(`${baseUrl}/api/projects/queue-doc`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        expectedRevision: 1,
        meta: { title: 'Mutated Title After Queue' },
      }),
    });
    expect(editRes.status).toBe(200);

    // Verify immutable snapshot still contains Original Title Before Queue!
    const snap = JSON.parse(fs.readFileSync(job.snapshotPath, 'utf8'));
    expect(snap.manifest.title).toBe('Original Title Before Queue');

    // 4. Cancel job -> status 'cancelled', then Retry -> new 'queued' job from same snapshot
    const cancelRes = await fetch(`${baseUrl}/api/render-queue/${job.jobId}/cancel`, {
      method: 'POST',
    });
    expect(cancelRes.status).toBe(200);
    const { job: cancelled } = await cancelRes.json();
    expect(cancelled.status).toBe('cancelled');

    const retryRes = await fetch(`${baseUrl}/api/render-queue/${job.jobId}/retry`, {
      method: 'POST',
    });
    expect(retryRes.status).toBe(200);
    const { job: retried } = await retryRes.json();
    expect(retried.status).toBe('queued');
    expect(retried.jobId).not.toBe(job.jobId);
    const retriedSnap = JSON.parse(fs.readFileSync(retried.snapshotPath, 'utf8'));
    expect(retriedSnap.manifest.title).toBe('Original Title Before Queue');

    // 5. Simulate server crash while a job was in 'rendering' state -> restart recovers as 'interrupted'
    const jobsFile = path.join(tmpRoot, 'projects', '.render-queue', 'jobs.json');
    const persisted = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
    persisted[0].status = 'rendering';
    fs.writeFileSync(jobsFile, JSON.stringify(persisted, null, 2), 'utf8');

    const restartedServer = createGeoStudioServer({ rootDir: tmpRoot, autoStartQueue: false });
    await new Promise<void>((resolve) => restartedServer.listen(0, '127.0.0.1', () => resolve()));
    const rAddr = restartedServer.address();
    if (!rAddr || typeof rAddr === 'string') throw new Error('Restart failed');
    const rList = await (await fetch(`http://127.0.0.1:${rAddr.port}/api/render-queue`)).json();
    const recoveredJob = rList.jobs.find((j: any) => j.jobId === persisted[0].jobId);
    expect(recoveredJob.status).toBe('interrupted');
    await new Promise<void>((resolve) => restartedServer.close(() => resolve()));
  });
});

