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
  const distAppDir = path.join(rootDir, 'dist-app');
  const publicDir = path.join(rootDir, 'public');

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
    if (!fs.existsSync(compiledPath)) {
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

    return { meta, script, storyboard, narration, sources, compiled, revisions };
  }

  function snapshotRevision(dir, snapshot) {
    const revDir = path.join(dir, '.revisions');
    fs.mkdirSync(revDir, { recursive: true });
    const revPath = path.join(revDir, `rev-${snapshot.meta.revision}.json`);
    writeJsonAtomic(revPath, snapshot);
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

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url ?? '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(url.pathname);
      const method = req.method ?? 'GET';

      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, { ok: true, service: 'geostudio-local-server' });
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

