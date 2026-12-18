import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import ffprobeStatic from 'ffprobe-static';

const ACTIVE_STATES = new Set(['preparing', 'rendering', 'encoding', 'verifying']);
const VALID_PROFILES = new Set(['still', 'scene-720p', '720p', '1080p']);

/** Build deterministic CLI spawn parameters for a queued render job snapshot. */
export function buildRenderArgs({ rootDir, renderScript, npxCmd, job, snap }) {
  if (job.profile === 'still') {
    const idx = job.sceneId
      ? Math.max(0, snap.manifest.scenes.findIndex((s) => s.id === job.sceneId))
      : 0;
    const midFrame =
      (snap.sceneStarts[idx] ?? 0) +
      Math.floor((snap.manifest.scenes[idx]?.durationInFrames ?? 30) / 2);
    return {
      cmd: npxCmd,
      args: [
        'remotion',
        'still',
        'DocumentaryEpisode',
        job.outputPath,
        `--frame=${midFrame}`,
        `--props=${job.propsSnapshotPath}`,
      ],
    };
  }

  const args = [
    renderScript,
    'DocumentaryEpisode',
    job.outputPath,
    `--props=${job.propsSnapshotPath}`,
    `--crf=${job.profile === '1080p' ? '18' : '26'}`,
    '--concurrency=2',
    `--fps=${snap.manifest.fps ?? 30}`,
  ];
  if (job.profile === '720p' || job.profile === 'scene-720p') {
    args.push('--scale=0.6667');
  }
  if (job.profile === 'scene-720p' && job.sceneId) {
    const idx = snap.manifest.scenes.findIndex((s) => s.id === job.sceneId);
    if (idx >= 0) {
      const start = snap.sceneStarts[idx] ?? 0;
      const end = start + snap.manifest.scenes[idx].durationInFrames - 1;
      args.push(`--frames=${start}-${end}`);
    }
  }
  // Use this job's saved edit decisions. A previous CLI master may be stale.
  if (snap.audioPlan?.items?.length && job.snapshotPath) {
    args.push(`--snapshot=${job.snapshotPath}`);
  } else if (!snap.audioPlan && ['720p','1080p'].includes(job.profile)) {
    // Legacy queue snapshots predate the audio plan.
    const master = path.join(rootDir, 'projects', job.projectId, 'out', 'master-audio.wav');
    if (fs.existsSync(master)) args.push(`--audio=${master}`);
  }
  return { cmd: process.execPath, args };
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, filePath);
}

/**
 * Persistent sequential local render queue with immutable job snapshots,
 * crash-restart recovery ('interrupted'), safe subprocess cancellation, and ffprobe QA.
 */
export function createRenderQueue({ rootDir, autoStart = true }) {
  const queueRoot = path.join(rootDir, 'projects', '.render-queue');
  const jobsFile = path.join(queueRoot, 'jobs.json');
  const snapshotsDir = path.join(queueRoot, 'snapshots');
  const renderScript = path.join(rootDir, 'scripts', 'render-video.mjs');
  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

  fs.mkdirSync(snapshotsDir, { recursive: true });

  let jobs = fs.existsSync(jobsFile) ? readJson(jobsFile) : [];
  let activeChild = null;
  let activeJobId = null;
  let pumping = false;

  function persist() {
    writeJsonAtomic(jobsFile, jobs);
  }

  // On startup, mark any previously in-flight job as 'interrupted'
  let recovered = 0;
  for (const job of jobs) {
    if (ACTIVE_STATES.has(job.status)) {
      job.status = 'interrupted';
      job.error = 'Server restarted while job was in progress. Use Retry to run from snapshot.';
      job.updatedAt = new Date().toISOString();
      recovered++;
    }
  }
  if (recovered > 0) persist();

  function listJobs() {
    return [...jobs].sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  }

  function submitJob({ projectId, profile = '720p', sceneId = null, compiledBundle }) {
    if (!VALID_PROFILES.has(profile)) {
      throw Object.assign(new Error(`Unsupported render profile "${profile}".`), { status: 400 });
    }
    if (!compiledBundle?.manifest) {
      throw Object.assign(new Error('Compiled episode bundle is required.'), { status: 400 });
    }

    const jobId = `job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const now = new Date().toISOString();
    const snapshotPath = path.join(snapshotsDir, `${jobId}.json`);
    const propsSnapshotPath = path.join(snapshotsDir, `${jobId}-props.json`);

    // Immutable snapshot: subsequent edits to the project cannot alter this job
    const snapshot = {
      jobId,
      projectId,
      profile,
      sceneId,
      revision: compiledBundle.revision ?? 1,
      capturedAt: now,
      manifest: structuredClone(compiledBundle.manifest),
      totalFrames: compiledBundle.totalFrames,
      sceneStarts: compiledBundle.sceneStarts,
      audioPlan: compiledBundle.audioPlan,
    };
    writeJsonAtomic(snapshotPath, snapshot);
    writeJsonAtomic(propsSnapshotPath, { manifest: snapshot.manifest });

    const outDir = path.join(rootDir, 'projects', projectId, 'out');
    fs.mkdirSync(outDir, { recursive: true });
    const ext = profile === 'still' ? 'png' : 'mp4';
    const outputPath = path.join(outDir, `${jobId}-${profile}.${ext}`);

    const job = {
      jobId,
      projectId,
      profile,
      sceneId,
      revision: snapshot.revision,
      status: 'queued',
      progress: 0,
      eta: 'estimating',
      snapshotPath,
      propsSnapshotPath,
      outputPath,
      verification: null,
      error: null,
      createdAt: now,
      updatedAt: now,
    };

    jobs.push(job);
    persist();
    if (autoStart) pump();
    return job;
  }

  function cancelJob(jobId) {
    const job = jobs.find((j) => j.jobId === jobId);
    if (!job) throw Object.assign(new Error(`Job "${jobId}" not found.`), { status: 404 });

    if (job.status === 'queued') {
      job.status = 'cancelled';
      job.updatedAt = new Date().toISOString();
      persist();
      return job;
    }

    if (activeJobId === jobId && activeChild) {
      job.status = 'cancelled';
      job.updatedAt = new Date().toISOString();
      activeChild.kill('SIGTERM');
      // Mark incomplete output so it cannot be mistaken for a complete render
      if (fs.existsSync(job.outputPath)) {
        fs.renameSync(job.outputPath, `${job.outputPath}.incomplete`);
      }
      persist();
      return job;
    }

    return job;
  }

  function retryJob(jobId) {
    const orig = jobs.find((j) => j.jobId === jobId);
    if (!orig) throw Object.assign(new Error(`Job "${jobId}" not found.`), { status: 404 });
    if (!fs.existsSync(orig.snapshotPath)) {
      throw Object.assign(new Error(`Snapshot missing for job "${jobId}".`), { status: 404 });
    }
    const snap = readJson(orig.snapshotPath);
    return submitJob({
      projectId: snap.projectId,
      profile: snap.profile,
      sceneId: snap.sceneId,
      compiledBundle: {
        revision: snap.revision,
        manifest: snap.manifest,
        totalFrames: snap.totalFrames,
        sceneStarts: snap.sceneStarts,
        audioPlan: snap.audioPlan,
      },
    });
  }

  function pump() {
    if (pumping) return;
    const next = jobs.find((j) => j.status === 'queued');
    if (!next) return;
    pumping = true;
    runJob(next).finally(() => {
      pumping = false;
      activeChild = null;
      activeJobId = null;
      if (autoStart) pump();
    });
  }

  async function runJob(job) {
    activeJobId = job.jobId;
    job.status = 'preparing';
    job.progress = 5;
    job.updatedAt = new Date().toISOString();
    persist();

    const snap = readJson(job.snapshotPath);
    const { cmd, args } = buildRenderArgs({ rootDir, renderScript, npxCmd, job, snap });

    job.status = 'rendering';
    job.updatedAt = new Date().toISOString();
    persist();

    await new Promise((resolve) => {
      const child = spawn(cmd, args, { cwd: rootDir, shell: false });
      activeChild = child;
      let errBuf = '';

      const onOutput = (chunk) => {
        const text = chunk.toString('utf8');
        const m = text.match(/(?:Rendering frames|Rendered)\s+(\d+)\/(\d+)/);
        if (m) {
          const cur = Number(m[1]);
          const tot = Math.max(1, Number(m[2]));
          job.progress = Math.min(92, Math.round((cur / tot) * 85) + 5);
          job.updatedAt = new Date().toISOString();
          persist();
        }
        if (text.includes('Encoding ') || text.includes('Encoded ')) {
          job.status = 'encoding';
          job.progress = 94;
          job.updatedAt = new Date().toISOString();
          persist();
        }
      };

      child.stdout?.on('data', onOutput);
      child.stderr?.on('data', (c) => {
        errBuf += c.toString('utf8');
        onOutput(c);
      });

      child.on('close', (code) => {
        if (job.status === 'cancelled') {
          if (fs.existsSync(job.outputPath)) {
            fs.renameSync(job.outputPath, `${job.outputPath}.incomplete`);
          }
          resolve();
          return;
        }
        if (code !== 0) {
          job.status = 'failed';
          job.error = errBuf.slice(-400) || `Exited with code ${code}`;
          job.updatedAt = new Date().toISOString();
          persist();
          resolve();
          return;
        }

        // Verify output
        job.status = 'verifying';
        job.progress = 97;
        job.updatedAt = new Date().toISOString();
        persist();

        try {
          if (job.profile === 'still') {
            const stat = fs.statSync(job.outputPath);
            job.verification = { format: 'png', sizeBytes: stat.size };
          } else {
            const probeRaw = execFileSync(
              ffprobeStatic.path,
              [
                '-v',
                'error',
                '-show_entries',
                'stream=codec_name,codec_type,width,height,pix_fmt,r_frame_rate:format=duration,size',
                '-of',
                'json',
                job.outputPath,
              ],
              { encoding: 'utf8' }
            );
            job.verification = JSON.parse(probeRaw);
          }
          job.status = 'complete';
          job.progress = 100;
          job.eta = '0s';
        } catch (vErr) {
          job.status = 'failed';
          job.error = `Verification failed: ${vErr.message}`;
        }
        job.updatedAt = new Date().toISOString();
        persist();
        resolve();
      });
    });
  }

  return {
    listJobs,
    submitJob,
    cancelJob,
    retryJob,
    pump,
  };
}

