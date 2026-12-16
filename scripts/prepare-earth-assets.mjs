#!/usr/bin/env node
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import zlib from 'node:zlib';

const require = createRequire(import.meta.url);
const ffmpegBin = require('ffmpeg-static');

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'earth');
const LOW_DIR = path.join(OUT_DIR, 'low');
const MAP_V2_DIR = path.join(ROOT, 'public', 'maps', 'v2');
const CACHE_EARTH_DIR = path.join(ROOT, '.cache', 'earth-sources');
const CACHE_MAP_DIR = path.join(ROOT, '.cache', 'map-sources');

const EARTH_NIGHT_URL =
  'https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg';
const EARTH_CLOUDS_URL =
  'https://raw.githubusercontent.com/turban/webgl-earth/master/images/fair_clouds_4k.png';
const NE_RELIEF_URL =
  'https://naciscdn.org/naturalearth/50m/raster/GRAY_50M_SR_W.zip';

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: 'inherit' });
}

function tryCurl(url, destPath) {
  const res = spawnSync('curl', ['-fsSL', '-A', 'GeoStudio/1.0', url, '-o', destPath], {
    stdio: 'inherit',
  });
  return res.status === 0 && fs.existsSync(destPath) && fs.statSync(destPath).size > 10_000;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

/**
 * Deterministic fallback soft-wispy cloud PNG if remote cloud image is unavailable.
 */
function writeFallbackCloudsPng(destPath, width, height) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  const hash = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const smoothNoise = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash(ix, iy);
    const b = hash(ix + 1, iy);
    const c = hash(ix, iy + 1);
    const d = hash(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };

  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    const lat = (0.5 - y / height) * Math.PI;
    const latBand = 0.72 + 0.28 * Math.cos(lat * 2.2);
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      const nx = (x / width) * 14;
      const ny = (y / height) * 7;
      const fbm =
        smoothNoise(nx, ny) * 0.55 +
        smoothNoise(nx * 2.1, ny * 2.1) * 0.3 +
        smoothNoise(nx * 4.3, ny * 4.3) * 0.15;
      const density = Math.max(0, Math.min(1, (fbm * latBand - 0.52) * 3.1));
      raw[idx] = 246;
      raw[idx + 1] = 250;
      raw[idx + 2] = 255;
      raw[idx + 3] = Math.round(density * 195);
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 6 });
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(destPath, png);
}

function ensureReliefPng() {
  const reliefPng = path.join(CACHE_MAP_DIR, 'ne-relief.png');
  if (fs.existsSync(reliefPng)) return reliefPng;

  fs.mkdirSync(CACHE_MAP_DIR, { recursive: true });
  const zipPath = path.join(CACHE_MAP_DIR, 'GRAY_50M_SR_W.zip');
  if (!fs.existsSync(zipPath)) {
    console.log('[GeoStudio Earth] Downloading Natural Earth 1:50m Shaded Relief...');
    run('curl', ['-fsSL', '-A', 'GeoStudio/1.0', NE_RELIEF_URL, '-o', zipPath]);
  }
  run('python3', [
    '-c',
    `import zipfile; z=zipfile.ZipFile(${JSON.stringify(zipPath)}); z.extractall(${JSON.stringify(CACHE_MAP_DIR)})`,
  ]);
  let tifPath = '';
  for (const f of fs.readdirSync(CACHE_MAP_DIR)) {
    if (f.toLowerCase().endsWith('.tif')) tifPath = path.join(CACHE_MAP_DIR, f);
  }
  if (!tifPath) throw new Error('GRAY_50M_SR_W.tif not found');
  if (process.platform === 'darwin') {
    run('sips', ['-s', 'format', 'png', tifPath, '--out', reliefPng]);
    return reliefPng;
  }
  return tifPath;
}

function main() {
  const force = process.argv.includes('--force');
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(LOW_DIR, { recursive: true });
  fs.mkdirSync(CACHE_EARTH_DIR, { recursive: true });

  const nightSrc = path.join(CACHE_EARTH_DIR, 'earth-night.jpg');
  const cloudsSrc = path.join(CACHE_EARTH_DIR, 'fair_clouds_4k.png');

  const night2k = path.join(OUT_DIR, 'earth-night-2k.jpg');
  const night1k = path.join(LOW_DIR, 'earth-night-1k.jpg');
  const bump2k = path.join(OUT_DIR, 'earth-bump-2k.jpg');
  const bump1k = path.join(LOW_DIR, 'earth-bump-1k.jpg');
  const spec2k = path.join(OUT_DIR, 'earth-specular-2k.jpg');
  const spec1k = path.join(LOW_DIR, 'earth-specular-1k.jpg');
  const clouds2k = path.join(OUT_DIR, 'earth-clouds-2k.png');
  const clouds1k = path.join(LOW_DIR, 'earth-clouds-1k.png');

  const sat1k = path.join(LOW_DIR, 'satellite-world-1k.jpg');
  const strat1k = path.join(LOW_DIR, 'strategic-world-1k.jpg');
  const parch1k = path.join(LOW_DIR, 'parchment-world-1k.jpg');

  if (force || !fs.existsSync(night2k) || !fs.existsSync(night1k)) {
    if (!fs.existsSync(nightSrc)) {
      console.log('[GeoStudio Earth] Downloading NASA Earth at Night (Public Domain)...');
      if (!tryCurl(EARTH_NIGHT_URL, nightSrc)) {
        throw new Error(`Failed to fetch ${EARTH_NIGHT_URL}`);
      }
    }
    run(ffmpegBin, ['-y', '-i', nightSrc, '-vf', 'scale=2048:1024:flags=lanczos', '-q:v', '3', night2k]);
    run(ffmpegBin, ['-y', '-i', nightSrc, '-vf', 'scale=1024:512:flags=lanczos', '-q:v', '4', night1k]);
  }

  if (
    force ||
    !fs.existsSync(bump2k) ||
    !fs.existsSync(bump1k) ||
    !fs.existsSync(spec2k) ||
    !fs.existsSync(spec1k)
  ) {
    const reliefSrc = ensureReliefPng();
    if (force || !fs.existsSync(bump2k)) {
      console.log('[GeoStudio Earth] Generating bump textures...');
      run(ffmpegBin, [
        '-y',
        '-i',
        reliefSrc,
        '-vf',
        'scale=2048:1024:flags=lanczos,format=rgb24,eq=contrast=1.35:brightness=-0.04',
        '-q:v',
        '3',
        bump2k,
      ]);
    }
    if (force || !fs.existsSync(bump1k)) {
      run(ffmpegBin, [
        '-y',
        '-i',
        bump2k,
        '-vf',
        'scale=1024:512:flags=lanczos',
        '-q:v',
        '4',
        bump1k,
      ]);
    }

    // Ocean is flat <46 in GRAY_50M_SR_W -> crisp specular mask (water bright, land matte)
    if (force || !fs.existsSync(spec2k)) {
      console.log('[GeoStudio Earth] Generating water specular mask...');
      run(ffmpegBin, [
        '-y',
        '-i',
        reliefSrc,
        '-vf',
        "scale=2048:1024:flags=lanczos,format=rgb24,lutrgb=r='if(lt(val,46),220,18)':g='if(lt(val,46),220,18)':b='if(lt(val,46),220,18)'",
        '-q:v',
        '3',
        spec2k,
      ]);
    }
    if (force || !fs.existsSync(spec1k)) {
      run(ffmpegBin, [
        '-y',
        '-i',
        spec2k,
        '-vf',
        'scale=1024:512:flags=lanczos',
        '-q:v',
        '4',
        spec1k,
      ]);
    }
  }

  if (force || !fs.existsSync(clouds2k) || !fs.existsSync(clouds1k)) {
    if (!fs.existsSync(cloudsSrc)) {
      console.log('[GeoStudio Earth] Downloading NASA Fair Clouds texture (Public Domain)...');
      tryCurl(EARTH_CLOUDS_URL, cloudsSrc);
    }
    if (fs.existsSync(cloudsSrc) && fs.statSync(cloudsSrc).size > 50_000) {
      run(ffmpegBin, [
        '-y',
        '-i',
        cloudsSrc,
        '-vf',
        'scale=2048:1024:flags=lanczos,format=rgba',
        clouds2k,
      ]);
      run(ffmpegBin, [
        '-y',
        '-i',
        clouds2k,
        '-vf',
        'scale=1024:512:flags=lanczos,format=rgba',
        clouds1k,
      ]);
    } else {
      console.log('[GeoStudio Earth] Synthesizing deterministic fallback cloud layer...');
      writeFallbackCloudsPng(clouds2k, 2048, 1024);
      writeFallbackCloudsPng(clouds1k, 1024, 512);
    }
  }

  // Downscaled 1K world textures for low-profile 16 GB development previews
  const lowWorldPairs = [
    ['satellite-world.jpg', sat1k],
    ['strategic-world.jpg', strat1k],
    ['parchment-world.jpg', parch1k],
  ];
  for (const [srcName, dest] of lowWorldPairs) {
    const src = path.join(MAP_V2_DIR, srcName);
    if ((force || !fs.existsSync(dest)) && fs.existsSync(src)) {
      run(ffmpegBin, [
        '-y',
        '-i',
        src,
        '-vf',
        'scale=1024:512:flags=lanczos',
        '-q:v',
        '4',
        dest,
      ]);
    }
  }

  console.log('[GeoStudio Earth] All 2K & 1K Earth textures cached in public/earth/.');
}

main();
