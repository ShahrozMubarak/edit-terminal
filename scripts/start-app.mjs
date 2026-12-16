#!/usr/bin/env node
/**
 * Starts the GeoStudio Local Application:
 *  - Local Node API Server on http://127.0.0.1:4174
 *  - Vite Frontend Dev Server on http://127.0.0.1:4173 (proxying /api -> 4174)
 * Press Ctrl+C to stop both cleanly.
 */
import { spawn } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const NPX_CMD = process.platform === 'win32' ? 'npx.cmd' : 'npx';

const apiProc = spawn(process.execPath, [path.join(ROOT, 'server', 'geostudio-server.mjs')], {
  stdio: 'inherit',
  env: { ...process.env, GEOSTUDIO_API_PORT: process.env.GEOSTUDIO_API_PORT ?? '4174' },
});

const viteProc = spawn(NPX_CMD, ['vite', '--host', '127.0.0.1', '--port', '4173'], {
  stdio: 'inherit',
});

function shutdown() {
  apiProc.kill('SIGTERM');
  viteProc.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

viteProc.on('exit', (code) => {
  apiProc.kill('SIGTERM');
  process.exit(code ?? 0);
});

