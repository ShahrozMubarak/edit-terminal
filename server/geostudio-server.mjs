#!/usr/bin/env node
/**
 * GeoStudio Local API Server (Phase 6A+)
 * - Binds strictly to 127.0.0.1 (localhost)
 * - Restricts filesystem access strictly to projects/, public/, and assets/
 * - Performs atomic writes, recoverable revisions, and optimistic revision checks (409 on external edit)
 * - Reuses scripts/geostudio-cli.mjs for compilation so browser preview and CLI render use identical manifests
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpegPath from 'ffmpeg-static';
import ffprobeStatic from 'ffprobe-static';
import { createRenderQueue } from './render-queue.mjs';

const __filename = fileURLToPath(import.meta.url);
const DEFAULT_ROOT = path.resolve(path.dirname(__filename), '..');

export function isValidProjectId(id) {
  return typeof id === 'string' && /^[a-z0-9][a-z0-9-]{1,62}$/.test(id);
}

export function resolveSafeSubpath(rootDir, subPath) {
  const resolvedRoot = path.resolve(rootDir);
  const candidate = path.resolve(resolvedRoot, subPath);
  if (candidate !== resolvedRoot && !candidate.startsWith(`${resolvedRoot}${path.sep}`)) {
    throw new Error('Path traversal rejected.');
  }
  return candidate;
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJsonAtomic(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, filePath);
}

function writeTextAtomic(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, filePath);
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

async function readBodyJson(req, maxBytes = 4 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Request body exceeds limit.'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload.'));
      }
    });
    req.on('error', reject);
  });
}

export function createGeoStudioServer(options = {}) {
  const rootDir = path.resolve(options.rootDir ?? DEFAULT_ROOT);
  const projectsRoot = path.join(rootDir, 'projects');
  const cliPath = path.join(rootDir, 'scripts', 'geostudio-cli.mjs');
  const registryPath = path.join(rootDir, 'assets', 'registry.json');
  const templatesPath = path.join(rootDir, 'assets', 'scene-templates.json');
  const assetBackupsDir = path.join(rootDir, 'assets', '.backups');
  const distAppDir = path.join(rootDir, 'dist-app');
  const publicDir = path.join(rootDir, 'public');
  const renderQueue = createRenderQueue({
    rootDir,
    autoStart: options.autoStartQueue !== false,
  });

  const ALLOWED_ASSET_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.svg', '.woff2']);

  function isSafeSvgContent(svgText) {
    const lower = svgText.toLowerCase();
    if (lower.includes('<script') || lower.includes('javascript:')) return false;
    if (/\bon[a-z]+\s*=/i.test(svgText)) return false;
    return lower.includes('<svg');
  }

  fs.mkdirSync(projectsRoot, { recursive: true });

  function runCli(args) {
    return execFileSync(process.execPath, [cliPath, ...args], {
      cwd: rootDir,
      encoding: 'utf8',
      stdio: 'pipe',
    });
  }

  function listProjects() {
    if (!fs.existsSync(projectsRoot)) return [];
    const entries = fs.readdirSync(projectsRoot, { withFileTypes: true });
    const list = [];
    for (const entry of entries) {
      if (!entry.isDirectory() || !isValidProjectId(entry.name)) continue;
      const metaPath = path.join(projectsRoot, entry.name, 'project.json');
      if (!fs.existsSync(metaPath)) continue;
      try {
        const meta = readJson(metaPath);
        const compiledPath = path.join(projectsRoot, entry.name, 'compiled-episode.json');
        const compiled = fs.existsSync(compiledPath) ? readJson(compiledPath) : null;
        list.push({
          ...meta,
          sceneCount: compiled?.manifest?.scenes?.length ?? 0,
          totalDurationSeconds: compiled?.totalDurationSeconds ?? 0,
          valid: compiled?.diagnostics?.valid ?? true,
        });
      } catch {
        // skip unreadable folder
      }
    }
    return list.sort((a, b) => String(b.updatedAt ?? '').localeCompare(String(a.updatedAt ?? '')));
  }

  function loadProject(id) {
    if (!isValidProjectId(id)) throw Object.assign(new Error('Invalid project ID.'), { status: 400 });
    const dir = resolveSafeSubpath(projectsRoot, id);
    const metaPath = path.join(dir, 'project.json');
    if (!fs.existsSync(metaPath)) {
      throw Object.assign(new Error(`Project "${id}" not found.`), { status: 404 });
    }

    const compiledPath = path.join(dir, 'compiled-episode.json');
    const sourceFiles = ['project.json', 'storyboard.json', 'narration.json', 'sources.json']
      .map((name) => path.join(dir, name))
      .filter((p) => fs.existsSync(p));
    const compiledMtimeMs = fs.existsSync(compiledPath) ? fs.statSync(compiledPath).mtimeMs : 0;
    const isCompileStale =
      !compiledMtimeMs || sourceFiles.some((p) => fs.statSync(p).mtimeMs > compiledMtimeMs);
    if (isCompileStale) {
      runCli(['compile', id]);
    }

    const meta = readJson(metaPath);
    const scriptPath = path.join(dir, 'script.md');
    const script = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, 'utf8') : '';
    const storyboard = readJson(path.join(dir, 'storyboard.json'));
    const narration = readJson(path.join(dir, 'narration.json'));
    const sources = readJson(path.join(dir, 'sources.json'));
    const compiled = readJson(compiledPath);

    const revDir = path.join(dir, '.revisions');
    const revisions = fs.existsSync(revDir)
      ? fs
          .readdirSync(revDir)
          .filter((f) => /^rev-\d+\.json$/.test(f))
          .map((f) => Number(f.match(/^rev-(\d+)\.json$/)[1]))
          .sort((a, b) => b - a)
      : [];

    const stripPath = path.join(dir, 'filmstrip.json');
    let thumbnails;
    if (fs.existsSync(stripPath)) {
      try {
        const strip = readJson(stripPath);
        if (strip.revision === meta.revision) thumbnails = strip.images;
      } catch {
        // A broken preview cache must never prevent opening the project.
      }
    }
    return { meta, script, storyboard, narration, sources, compiled, revisions, thumbnails };
  }

  function snapshotRevision(dir, snapshot) {
    const revDir = path.join(dir, '.revisions');
    fs.mkdirSync(revDir, { recursive: true });
    const revPath = path.join(revDir, `rev-${snapshot.meta.revision}.json`);
    writeJsonAtomic(revPath, snapshot);
  }

  const VALID_SCENE_TYPES = new Set([
    'world-zoom',
    'regional-corridor',
    'maritime-infrastructure',
    'data-briefing',
    'bypass-pipelines',
    'analyst-outro',
    'cinematic-map-v2',
    'earth-globe',
    'earth-to-map',
    'cartoon-scene',
    'archival-scene',
    'graphics-scene',
    'cinematic-scene',
  ]);

  const VALID_THEMES = new Set([
    'dark-documentary',
    'historical-paper',
    'cartoon-editorial',
  ]);

  function validateAndDiffProposal(current, proposal) {
    const errors = [];
    if (!proposal || typeof proposal !== 'object' || Array.isArray(proposal)) {
      return { valid: false, errors: ['Proposal must be a JSON object.'], diff: null };
    }
    if (proposal.themeId !== undefined && !VALID_THEMES.has(proposal.themeId)) {
      errors.push(`Unsupported themeId "${proposal.themeId}".`);
    }

    const currentScenes = current.storyboard?.scenes ?? [];
    const currentById = new Map(currentScenes.map((s) => [s.id, s]));
    const added = [];
    const updated = [];
    const lockedSkipped = [];
    let mergedScenes = [...currentScenes];

    if (proposal.scenes !== undefined) {
      if (!Array.isArray(proposal.scenes) || proposal.scenes.length === 0) {
        errors.push('Proposal "scenes" must be a non-empty array when provided.');
      } else {
        const nextMap = new Map();
        for (const s of proposal.scenes) {
          if (!s || typeof s !== 'object') {
            errors.push('Each scene in proposal must be an object.');
            continue;
          }
          if (!s.id || typeof s.id !== 'string') {
            errors.push('Every proposed scene must have a string "id".');
            continue;
          }
          if (!VALID_SCENE_TYPES.has(s.sceneType)) {
            errors.push(`Scene "${s.id}" has unsupported sceneType "${s.sceneType}".`);
            continue;
          }
          if (typeof s.durationSeconds !== 'number' || s.durationSeconds <= 0) {
            errors.push(`Scene "${s.id}" must have a positive numeric durationSeconds.`);
            continue;
          }
          if (!s.overlays || typeof s.overlays.title !== 'string') {
            errors.push(`Scene "${s.id}" must include overlays.title.`);
            continue;
          }
          const existing = currentById.get(s.id);
          if (existing?.locked) {
            lockedSkipped.push(s.id);
            nextMap.set(s.id, existing);
          } else if (existing) {
            updated.push(s.id);
            nextMap.set(s.id, { ...existing, ...s, locked: Boolean(s.locked) });
          } else {
            added.push(s.id);
            nextMap.set(s.id, {
              label: s.label ?? s.overlays.title,
              narrationExcerpt: s.narrationExcerpt ?? '',
              visualInstructions: s.visualInstructions ?? '',
              locked: false,
              audioDelayFrames: s.audioDelayFrames ?? 8,
              audioSourceOffsetSeconds: s.audioSourceOffsetSeconds ?? 0,
              requiredAssets: s.requiredAssets ?? ['geostudio-theme-tokens'],
              sourceIds: s.sourceIds ?? [],
              ...s,
            });
          }
        }
        // Preserve any locked scenes that were omitted by the proposal
        for (const existing of currentScenes) {
          if (existing.locked && !nextMap.has(existing.id)) {
            lockedSkipped.push(existing.id);
            nextMap.set(existing.id, existing);
          }
        }
        mergedScenes = Array.from(nextMap.values());
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      diff: {
        themeChange:
          proposal.themeId && proposal.themeId !== current.meta.themeId
            ? { from: current.meta.themeId, to: proposal.themeId }
            : null,
        added,
        updated,
        lockedSkipped: Array.from(new Set(lockedSkipped)),
        resultingSceneCount: mergedScenes.length,
      },
      mergedScenes,
    };
  }

  function extractAudioWaveform(relAudioPath, cachePath, bins = 96) {
    const absAudio = resolveSafeSubpath(publicDir, relAudioPath.replace(/^\/+/, ''));
    if (!fs.existsSync(absAudio)) {
      throw Object.assign(new Error(`Audio file not found: ${relAudioPath}`), { status: 404 });
    }
    const stat = fs.statSync(absAudio);
    if (fs.existsSync(cachePath)) {
      try {
        const cached = readJson(cachePath);
        if (cached.source === relAudioPath && cached.mtimeMs === stat.mtimeMs) {
          return cached;
        }
      } catch {
        // recompute
      }
    }

    const probeRaw = execFileSync(
      ffprobeStatic.path,
      ['-v', 'error', '-show_entries', 'format=duration', '-of', 'json', absAudio],
      { encoding: 'utf8' }
    );
    const durationSeconds = Number(JSON.parse(probeRaw)?.format?.duration ?? 0);

    // Extract 8 kHz mono 16-bit PCM via bundled ffmpeg-static to compute real peak waveform bins
    const pcm = execFileSync(
      ffmpegPath,
      ['-v', 'error', '-i', absAudio, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'],
      { maxBuffer: 64 * 1024 * 1024 }
    );
    const totalSamples = Math.floor(pcm.length / 2);
    const samplesPerBin = Math.max(1, Math.floor(totalSamples / bins));
    const peaks = [];
    for (let b = 0; b < bins; b++) {
      let peak = 0;
      const start = b * samplesPerBin;
      const end = Math.min(totalSamples, start + samplesPerBin);
      for (let i = start; i < end; i++) {
        const v = Math.abs(pcm.readInt16LE(i * 2)) / 32768;
        if (v > peak) peak = v;
      }
      peaks.push(Number(peak.toFixed(3)));
    }

    const result = {
      source: relAudioPath,
      mtimeMs: stat.mtimeMs,
      durationSeconds: Number(durationSeconds.toFixed(3)),
      bins,
      peaks,
    };
    writeJsonAtomic(cachePath, result);
    return result;
  }

  const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.m4a': 'audio/mp4',
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.woff2': 'font/woff2',
  };

  function tryServeStatic(res, baseDir, relPath) {
    try {
      const cleanRel = relPath.replace(/^\/+/, '');
      const abs = resolveSafeSubpath(baseDir, cleanRel);
      if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) return false;
      const ext = path.extname(abs).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] ?? 'application/octet-stream',
      });
      fs.createReadStream(abs).pipe(res);
      return true;
    } catch {
      return false;
    }
  }

  function applyLocalCors(req, res) {
    const origin = req.headers?.origin;
    if (
      typeof origin === 'string' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
  }

  const server = http.createServer(async (req, res) => {
    try {
      applyLocalCors(req, res);
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);
      const method = req.method ?? 'GET';

      if (method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
      }

      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, { ok: true, service: 'geostudio-local-server' });
      }

      if (pathname === '/api/render-queue' && method === 'GET') {
        return sendJson(res, 200, { jobs: renderQueue.listJobs() });
      }

      if (pathname === '/api/render-queue' && method === 'POST') {
        const body = await readBodyJson(req);
        const projectId = String(body.projectId ?? '').trim();
        if (!isValidProjectId(projectId)) {
          return sendJson(res, 400, { error: 'Valid projectId is required.' });
        }
        const loaded = loadProject(projectId);
        const job = renderQueue.submitJob({
          projectId,
          profile: String(body.profile ?? '720p'),
          sceneId: body.sceneId ? String(body.sceneId) : null,
          compiledBundle: loaded.compiled,
        });
        return sendJson(res, 201, { job });
      }

      const rqAction = pathname.match(/^\/api\/render-queue\/([^/]+)\/(cancel|retry)$/);
      if (rqAction && method === 'POST') {
        const [, jobId, action] = rqAction;
        const job =
          action === 'cancel'
            ? renderQueue.cancelJob(jobId)
            : renderQueue.retryJob(jobId);
        return sendJson(res, 200, { job });
      }

      if (pathname === '/api/projects' && method === 'GET') {
        return sendJson(res, 200, { projects: listProjects() });
      }

      if (pathname === '/api/projects' && method === 'POST') {
        const body = await readBodyJson(req);
        const id = String(body.projectId ?? '').trim();
        if (!isValidProjectId(id)) {
          return sendJson(res, 400, {
            error: 'Invalid projectId. Use lowercase letters, numbers, and hyphens.',
          });
        }
        const args = [
          'create',
          id,
          `--title=${String(body.title ?? id)}`,
          `--region=${String(body.region ?? 'hormuz')}`,
          `--theme=${String(body.themeId ?? 'dark-documentary')}`,
        ];
        runCli(args);
        runCli(['compile', id]);
        return sendJson(res, 201, loadProject(id));
      }

      if (pathname === '/api/assets' && method === 'GET') {
        const registry = fs.existsSync(registryPath) ? readJson(registryPath) : { assets: [] };
        const assets = (registry.assets ?? []).map((a) => ({
          ...a,
          exists: fs.existsSync(path.join(rootDir, a.localPath)),
        }));
        return sendJson(res, 200, { assets });
      }

      if (pathname === '/api/assets/import-pack' && method === 'POST') {
        const body = await readBodyJson(req, 10 * 1024 * 1024);
        const packId = String(body.packId ?? '').trim();
        if (!isValidProjectId(packId)) {
          return sendJson(res, 400, { error: 'Invalid packId (use lowercase alphanumeric + hyphens).' });
        }
        if (!Array.isArray(body.assets) || body.assets.length === 0 || body.assets.length > 50) {
          return sendJson(res, 400, { error: 'Pack must contain 1..50 asset entries.' });
        }

        const registry = fs.existsSync(registryPath) ? readJson(registryPath) : { version: '1.0.0', assets: [] };
        const imported = [];
        for (const item of body.assets) {
          const filename = String(item.filename ?? '');
          if (!filename || filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
            return sendJson(res, 400, { error: `Invalid asset filename "${filename}".` });
          }
          const ext = path.extname(filename).toLowerCase();
          if (!ALLOWED_ASSET_EXTS.has(ext)) {
            return sendJson(res, 400, { error: `Unsupported file type "${ext}" for "${filename}".` });
          }
          if (ext === '.woff2' && (!item.license || !item.source)) {
            return sendJson(res, 400, { error: `Font "${filename}" requires license and source metadata.` });
          }
          if (!item.id || !item.license || !item.source) {
            return sendJson(res, 400, { error: `Asset "${filename}" requires id, source, and license.` });
          }

          let fileBuffer;
          if (ext === '.svg' && typeof item.svgContent === 'string') {
            if (!isSafeSvgContent(item.svgContent)) {
              return sendJson(res, 400, { error: `SVG "${filename}" failed safety validation (script/event handler rejected).` });
            }
            fileBuffer = Buffer.from(item.svgContent, 'utf8');
          } else if (typeof item.contentBase64 === 'string') {
            fileBuffer = Buffer.from(item.contentBase64, 'base64');
            if (ext === '.svg' && !isSafeSvgContent(fileBuffer.toString('utf8'))) {
              return sendJson(res, 400, { error: `SVG "${filename}" failed safety validation.` });
            }
          } else {
            return sendJson(res, 400, { error: `Asset "${filename}" missing contentBase64 or svgContent.` });
          }

          const destRel = path.join('public', 'packs', packId, filename);
          const destAbs = resolveSafeSubpath(publicDir, path.join('packs', packId, filename));
          fs.mkdirSync(path.dirname(destAbs), { recursive: true });
          fs.writeFileSync(destAbs, fileBuffer);

          const entry = {
            id: String(item.id),
            type: String(item.type ?? 'pack-asset'),
            localPath: destRel.replace(/\\/g, '/'),
            sourceUrl: String(item.source),
            upstreamData: String(item.notes ?? `Imported via pack ${packId}`),
            license: String(item.license),
            commercialUse: Boolean(item.commercialUse ?? true),
            attribution: String(item.attribution ?? item.source),
            verifiedDate: new Date().toISOString().slice(0, 10),
          };
          const existingIdx = registry.assets.findIndex((a) => a.id === entry.id);
          if (existingIdx >= 0) registry.assets[existingIdx] = entry;
          else registry.assets.push(entry);
          imported.push(entry);
        }

        writeJsonAtomic(registryPath, registry);
        return sendJson(res, 201, { packId, imported });
      }

      if (pathname === '/api/assets/replace' && method === 'POST') {
        const body = await readBodyJson(req, 8 * 1024 * 1024);
        const assetId = String(body.assetId ?? '');
        const registry = fs.existsSync(registryPath) ? readJson(registryPath) : { version: '1.0.0', assets: [] };
        const target = registry.assets.find((a) => a.id === assetId);
        if (!target) return sendJson(res, 404, { error: `Asset "${assetId}" not found in registry.` });

        const targetAbs = resolveSafeSubpath(rootDir, target.localPath);
        const ext = path.extname(targetAbs).toLowerCase();
        let nextBuf;
        if (ext === '.svg' && typeof body.svgContent === 'string') {
          if (!isSafeSvgContent(body.svgContent)) {
            return sendJson(res, 400, { error: 'Replacement SVG failed safety validation.' });
          }
          nextBuf = Buffer.from(body.svgContent, 'utf8');
        } else if (typeof body.contentBase64 === 'string') {
          nextBuf = Buffer.from(body.contentBase64, 'base64');
        } else {
          return sendJson(res, 400, { error: 'Missing contentBase64 or svgContent.' });
        }

        fs.mkdirSync(assetBackupsDir, { recursive: true });
        const backupPath = resolveSafeSubpath(assetBackupsDir, `${assetId.replace(/[^a-zA-Z0-9._-]/g, '_')}.bak`);
        if (fs.existsSync(targetAbs)) {
          fs.copyFileSync(targetAbs, backupPath);
        }
        fs.writeFileSync(targetAbs, nextBuf);
        return sendJson(res, 200, { replaced: true, assetId, backupAvailable: true });
      }

      if (pathname === '/api/assets/rollback' && method === 'POST') {
        const body = await readBodyJson(req);
        const assetId = String(body.assetId ?? '');
        const registry = fs.existsSync(registryPath) ? readJson(registryPath) : { version: '1.0.0', assets: [] };
        const target = registry.assets.find((a) => a.id === assetId);
        if (!target) return sendJson(res, 404, { error: `Asset "${assetId}" not found.` });
        const backupPath = resolveSafeSubpath(assetBackupsDir, `${assetId.replace(/[^a-zA-Z0-9._-]/g, '_')}.bak`);
        if (!fs.existsSync(backupPath)) {
          return sendJson(res, 404, { error: `No rollback backup found for "${assetId}".` });
        }
        const targetAbs = resolveSafeSubpath(rootDir, target.localPath);
        fs.copyFileSync(backupPath, targetAbs);
        return sendJson(res, 200, { rolledBack: true, assetId });
      }

      if (pathname === '/api/templates' && method === 'GET') {
        const data = fs.existsSync(templatesPath) ? readJson(templatesPath) : { templates: [] };
        return sendJson(res, 200, data);
      }

      if (pathname === '/api/templates' && method === 'POST') {
        const body = await readBodyJson(req);
        const name = String(body.name ?? '').trim();
        if (!name || !body.scene || typeof body.scene !== 'object') {
          return sendJson(res, 400, { error: 'Template requires name and scene data.' });
        }
        const data = fs.existsSync(templatesPath) ? readJson(templatesPath) : { templates: [] };
        const tpl = {
          id: `tpl-${Date.now().toString().slice(-6)}`,
          name,
          sceneType: body.scene.sceneType,
          createdAt: new Date().toISOString(),
          scene: body.scene,
        };
        data.templates.push(tpl);
        writeJsonAtomic(templatesPath, data);
        return sendJson(res, 201, { template: tpl, templates: data.templates });
      }

      // Project-specific routes: /api/projects/:id[/action]
      const projectMatch = pathname.match(/^\/api\/projects\/([^/]+)(?:\/(.*))?$/);
      if (projectMatch) {
        const id = projectMatch[1];
        const sub = projectMatch[2] ?? '';

        if (!isValidProjectId(id)) {
          return sendJson(res, 400, { error: 'Invalid project ID.' });
        }

        if (sub === '' && method === 'GET') {
          return sendJson(res, 200, loadProject(id));
        }

        if (sub === '' && method === 'PUT') {
          const body = await readBodyJson(req);
          const dir = resolveSafeSubpath(projectsRoot, id);
          const current = loadProject(id);

          // Optimistic concurrency check: detect external agent/CLI edits
          if (
            typeof body.expectedRevision === 'number' &&
            body.expectedRevision !== current.meta.revision
          ) {
            return sendJson(res, 409, {
              error: `Conflict: project "${id}" was modified externally (expected rev ${body.expectedRevision}, disk rev ${current.meta.revision}). Reload before saving.`,
              currentRevision: current.meta.revision,
            });
          }

          snapshotRevision(dir, {
            meta: current.meta,
            script: current.script,
            storyboard: current.storyboard,
            narration: current.narration,
            sources: current.sources,
          });

          const nextMeta = {
            ...current.meta,
            ...(body.meta ?? {}),
            projectId: id,
            revision: (current.meta.revision ?? 1) + 1,
            updatedAt: new Date().toISOString(),
          };
          writeJsonAtomic(path.join(dir, 'project.json'), nextMeta);

          if (typeof body.script === 'string') {
            writeTextAtomic(path.join(dir, 'script.md'), body.script);
          }
          if (body.storyboard) {
            writeJsonAtomic(path.join(dir, 'storyboard.json'), body.storyboard);
          }
          if (body.narration) {
            writeJsonAtomic(path.join(dir, 'narration.json'), body.narration);
          }
          if (body.sources) {
            writeJsonAtomic(path.join(dir, 'sources.json'), body.sources);
          }

          runCli(['compile', id]);
          return sendJson(res, 200, loadProject(id));
        }

        if (sub === 'rename' && method === 'POST') {
          const body = await readBodyJson(req);
          const newTitle = String(body.title ?? '').trim();
          if (!newTitle) return sendJson(res, 400, { error: 'Title is required.' });
          const dir = resolveSafeSubpath(projectsRoot, id);
          const current = loadProject(id);
          const nextMeta = {
            ...current.meta,
            title: newTitle,
            revision: (current.meta.revision ?? 1) + 1,
            updatedAt: new Date().toISOString(),
          };
          writeJsonAtomic(path.join(dir, 'project.json'), nextMeta);
          runCli(['compile', id]);
          return sendJson(res, 200, loadProject(id));
        }

        if (sub === 'duplicate' && method === 'POST') {
          const body = await readBodyJson(req);
          const targetId = String(body.newProjectId ?? `${id}-copy`).trim();
          if (!isValidProjectId(targetId)) {
            return sendJson(res, 400, { error: 'Invalid target project ID.' });
          }
          const srcDir = resolveSafeSubpath(projectsRoot, id);
          const dstDir = resolveSafeSubpath(projectsRoot, targetId);
          if (fs.existsSync(dstDir)) {
            return sendJson(res, 409, { error: `Project "${targetId}" already exists.` });
          }
          fs.cpSync(srcDir, dstDir, {
            recursive: true,
            filter: (p) => !p.includes(`${path.sep}out`) && !p.includes(`${path.sep}.revisions`),
          });
          const meta = readJson(path.join(dstDir, 'project.json'));
          meta.projectId = targetId;
          meta.title = body.title ? String(body.title) : `${meta.title} (Copy)`;
          meta.revision = 1;
          meta.updatedAt = new Date().toISOString();
          writeJsonAtomic(path.join(dstDir, 'project.json'), meta);
          runCli(['compile', targetId]);
          return sendJson(res, 201, loadProject(targetId));
        }

        if (sub === 'archive' && method === 'POST') {
          const body = await readBodyJson(req);
          const dir = resolveSafeSubpath(projectsRoot, id);
          const current = loadProject(id);
          const nextMeta = {
            ...current.meta,
            archived: typeof body.archived === 'boolean' ? body.archived : !current.meta.archived,
            revision: (current.meta.revision ?? 1) + 1,
            updatedAt: new Date().toISOString(),
          };
          writeJsonAtomic(path.join(dir, 'project.json'), nextMeta);
          return sendJson(res, 200, loadProject(id));
        }

        if (sub === 'import-script' && method === 'POST') {
          const body = await readBodyJson(req);
          const text = typeof body.text === 'string' ? body.text : '';
          if (!text.trim()) {
            return sendJson(res, 400, { error: 'Script text cannot be empty.' });
          }
          const dir = resolveSafeSubpath(projectsRoot, id);
          const current = loadProject(id);
          const originalPath = path.join(dir, 'script.original.md');
          if (!fs.existsSync(originalPath)) {
            writeTextAtomic(originalPath, current.script || text);
          }
          snapshotRevision(dir, {
            meta: current.meta,
            script: current.script,
            storyboard: current.storyboard,
            narration: current.narration,
            sources: current.sources,
          });
          writeTextAtomic(path.join(dir, 'script.md'), text);
          const nextMeta = {
            ...current.meta,
            revision: (current.meta.revision ?? 1) + 1,
            updatedAt: new Date().toISOString(),
          };
          writeJsonAtomic(path.join(dir, 'project.json'), nextMeta);
          return sendJson(res, 200, loadProject(id));
        }

        if (sub === 'import-subtitles' && method === 'POST') {
          const body = await readBodyJson(req);
          const srtText = typeof body.content === 'string' ? body.content : '';
          if (!srtText.trim()) {
            return sendJson(res, 400, { error: 'Subtitle content cannot be empty.' });
          }
          const dir = resolveSafeSubpath(projectsRoot, id);
          const tmpSrt = path.join(dir, '.tmp-import.srt');
          writeTextAtomic(tmpSrt, srtText);
          try {
            runCli(['import', id, `--srt=${tmpSrt}`]);
            runCli(['compile', id]);
          } finally {
            if (fs.existsSync(tmpSrt)) fs.unlinkSync(tmpSrt);
          }
          return sendJson(res, 200, loadProject(id));
        }

        if (sub === 'waveform' && method === 'GET') {
          const audioPath = url.searchParams.get('path') ?? '';
          if (!audioPath) {
            return sendJson(res, 400, { error: 'Missing ?path= query parameter.' });
          }
          const dir = resolveSafeSubpath(projectsRoot, id);
          const safeKey = audioPath.replace(/[^a-zA-Z0-9._-]/g, '_');
          const cachePath = path.join(dir, '.cache', `wf-${safeKey}.json`);
          const waveform = extractAudioWaveform(audioPath, cachePath, 96);
          return sendJson(res, 200, waveform);
        }

        if (sub === 'handoff' && method === 'POST') {
          runCli(['handoff', id]);
          const dir = resolveSafeSubpath(projectsRoot, id);
          const handoff = readJson(path.join(dir, 'handoff-storyboard.json'));
          return sendJson(res, 200, { handoff });
        }

        if (sub === 'proposals/validate' && method === 'POST') {
          const body = await readBodyJson(req);
          const current = loadProject(id);
          const result = validateAndDiffProposal(current, body.proposal);
          return sendJson(res, result.valid ? 200 : 400, {
            valid: result.valid,
            errors: result.errors,
            diff: result.diff,
          });
        }

        if (sub === 'proposals/apply' && method === 'POST') {
          const body = await readBodyJson(req);
          const dir = resolveSafeSubpath(projectsRoot, id);
          const current = loadProject(id);
          const result = validateAndDiffProposal(current, body.proposal);
          if (!result.valid) {
            return sendJson(res, 400, {
              valid: false,
              errors: result.errors,
              diff: result.diff,
            });
          }
          snapshotRevision(dir, {
            meta: current.meta,
            script: current.script,
            storyboard: current.storyboard,
            narration: current.narration,
            sources: current.sources,
          });
          const nextMeta = {
            ...current.meta,
            themeId: body.proposal.themeId ?? current.meta.themeId,
            revision: (current.meta.revision ?? 1) + 1,
            updatedAt: new Date().toISOString(),
          };
          writeJsonAtomic(path.join(dir, 'project.json'), nextMeta);
          writeJsonAtomic(path.join(dir, 'storyboard.json'), {
            ...current.storyboard,
            scenes: result.mergedScenes,
          });
          runCli(['compile', id]);
          return sendJson(res, 200, {
            applied: true,
            diff: result.diff,
            project: loadProject(id),
          });
        }

        const revMatch = sub.match(/^revisions\/(\d+)\/restore$/);
        if (revMatch && method === 'POST') {
          const revNum = Number(revMatch[1]);
          const dir = resolveSafeSubpath(projectsRoot, id);
          const revPath = resolveSafeSubpath(path.join(dir, '.revisions'), `rev-${revNum}.json`);
          if (!fs.existsSync(revPath)) {
            return sendJson(res, 404, { error: `Revision ${revNum} not found.` });
          }
          const snap = readJson(revPath);
          const current = loadProject(id);
          const restoredMeta = {
            ...snap.meta,
            revision: (current.meta.revision ?? 1) + 1,
            updatedAt: new Date().toISOString(),
          };
          writeJsonAtomic(path.join(dir, 'project.json'), restoredMeta);
          writeTextAtomic(path.join(dir, 'script.md'), snap.script ?? '');
          writeJsonAtomic(path.join(dir, 'storyboard.json'), snap.storyboard);
          writeJsonAtomic(path.join(dir, 'narration.json'), snap.narration);
          writeJsonAtomic(path.join(dir, 'sources.json'), snap.sources);
          runCli(['compile', id]);
          return sendJson(res, 200, loadProject(id));
        }
      }

      // Serve public/ assets (for Remotion Player staticFile() requests)
      if (method === 'GET' && pathname !== '/' && tryServeStatic(res, publicDir, pathname)) {
        return;
      }

      // Serve built app from dist-app/ if present
      if (method === 'GET' && fs.existsSync(distAppDir)) {
        if (tryServeStatic(res, distAppDir, pathname === '/' ? 'index.html' : pathname)) {
          return;
        }
        if (tryServeStatic(res, distAppDir, 'index.html')) {
          return;
        }
      }

      return sendJson(res, 404, { error: `Not found: ${method} ${pathname}` });
    } catch (err) {
      const status = err?.status ?? 500;
      return sendJson(res, status, { error: err?.message ?? 'Internal server error' });
    }
  });

  return server;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  const port = Number(process.env.GEOSTUDIO_API_PORT ?? 4174);
  const host = '127.0.0.1';
  const srv = createGeoStudioServer();
  srv.listen(port, host, () => {
    console.log(`[GeoStudio Local Server] Listening on http://${host}:${port}`);
  });
}

