#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import zlib from 'node:zlib';

const require = createRequire(import.meta.url);
const ffmpegBin = require('ffmpeg-static');

const ROOT = process.cwd();
const OUT_V2_DIR = path.join(ROOT, 'public', 'maps', 'v2');
const CACHE_DIR = path.join(ROOT, '.cache', 'map-sources');
const PRESETS_PATH = path.join(ROOT, 'src', 'geo', 'regionPresets.json');

const NASA_BLUE_MARBLE_URL =
  'https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg';
const NE_RELIEF_URL =
  'https://naciscdn.org/naturalearth/50m/raster/GRAY_50M_SR_W.zip';

const ALL_STYLES = ['satellite', 'strategic-dark', 'historical-paper'];
const STYLE_PREFIX = {
  satellite: 'satellite',
  'strategic-dark': 'strategic',
  'historical-paper': 'parchment',
};

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function normalizeBoundsToAspect(bounds, aspect = 16 / 9) {
  const minLonIn = Math.min(bounds.minLon, bounds.maxLon);
  const maxLonIn = Math.max(bounds.minLon, bounds.maxLon);
  const minLatIn = Math.min(bounds.minLat, bounds.maxLat);
  const maxLatIn = Math.max(bounds.minLat, bounds.maxLat);

  const lonSpan = Math.max(0.25, maxLonIn - minLonIn);
  const latSpan = Math.max(0.25, maxLatIn - minLatIn);
  const centerLon = (minLonIn + maxLonIn) / 2;
  const centerLat = (minLatIn + maxLatIn) / 2;

  let targetLonSpan = lonSpan;
  let targetLatSpan = latSpan;
  if (lonSpan / latSpan < aspect) {
    targetLonSpan = latSpan * aspect;
  } else {
    targetLatSpan = lonSpan / aspect;
  }
  targetLonSpan = Math.min(360, targetLonSpan);
  targetLatSpan = Math.min(170, targetLatSpan);

  let minLon = centerLon - targetLonSpan / 2;
  let maxLon = centerLon + targetLonSpan / 2;
  if (minLon < -180) {
    maxLon = Math.min(180, maxLon + (-180 - minLon));
    minLon = -180;
  }
  if (maxLon > 180) {
    minLon = Math.max(-180, minLon - (maxLon - 180));
    maxLon = 180;
  }

  let minLat = centerLat - targetLatSpan / 2;
  let maxLat = centerLat + targetLatSpan / 2;
  if (minLat < -85) {
    maxLat = Math.min(85, maxLat + (-85 - minLat));
    minLat = -85;
  }
  if (maxLat > 85) {
    minLat = Math.max(-85, minLat - (maxLat - 85));
    maxLat = 85;
  }

  return {
    minLon: clamp(minLon, -180, 180),
    maxLon: clamp(maxLon, -180, 180),
    minLat: clamp(minLat, -85, 85),
    maxLat: clamp(maxLat, -85, 85),
  };
}

function computeEquirectCrop(bounds, srcWidth, srcHeight) {
  const rawX = Math.round(((bounds.minLon + 180) / 360) * srcWidth);
  const rawY = Math.round(((90 - bounds.maxLat) / 180) * srcHeight);
  const rawW = Math.round(((bounds.maxLon - bounds.minLon) / 360) * srcWidth);
  const rawH = Math.round(((bounds.maxLat - bounds.minLat) / 180) * srcHeight);

  const x = clamp(rawX, 0, Math.max(0, srcWidth - 2));
  const y = clamp(rawY, 0, Math.max(0, srcHeight - 2));
  const width = clamp(rawW, 2, srcWidth - x);
  const height = clamp(rawH, 2, srcHeight - y);
  return { x, y, width, height };
}

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: 'inherit' });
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
 * Generates a deterministic 256x256 RGBA monochrome film-grain PNG using pure Node stdlib.
 */
function writeDeterministicFilmGrainPng(destPath, size = 256) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  let seed = 133742;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const g = Math.floor((nextRand() + nextRand()) * 0.5 * 255);
      raw[idx] = g;
      raw[idx + 1] = g;
      raw[idx + 2] = g;
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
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

function parseCliArgs(argv) {
  const opts = {
    region: null,
    bounds: null,
    styles: [...ALL_STYLES],
    force: false,
    includeWorld: true,
  };

  for (const arg of argv) {
    if (arg === '--force') {
      opts.force = true;
    } else if (arg.startsWith('--region=')) {
      opts.region = arg.slice('--region='.length).trim();
    } else if (arg.startsWith('--bounds=')) {
      const parts = arg
        .slice('--bounds='.length)
        .split(',')
        .map((n) => Number(n.trim()));
      if (parts.length !== 4 || parts.some((n) => !Number.isFinite(n))) {
        throw new Error('Invalid --bounds. Expected --bounds=minLon,minLat,maxLon,maxLat');
      }
      opts.bounds = normalizeBoundsToAspect({
        minLon: parts[0],
        minLat: parts[1],
        maxLon: parts[2],
        maxLat: parts[3],
      });
    } else if (arg.startsWith('--styles=')) {
      opts.styles = arg
        .slice('--styles='.length)
        .split(',')
        .map((s) => s.trim())
        .filter((s) => ALL_STYLES.includes(s));
      if (opts.styles.length === 0) {
        throw new Error(`Invalid --styles. Supported: ${ALL_STYLES.join(', ')}`);
      }
    }
  }

  return opts;
}

function ensureCachedSources(needBlueMarble) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const bmPath = path.join(CACHE_DIR, 'blue-marble-4k.jpg');
  const srZipPath = path.join(CACHE_DIR, 'GRAY_50M_SR_W.zip');
  const reliefPngPath = path.join(CACHE_DIR, 'ne-relief.png');

  if (needBlueMarble && !fs.existsSync(bmPath)) {
    console.log('[GeoStudio V2] Downloading NASA Blue Marble 4K into .cache/map-sources/ (Public Domain)...');
    run('curl', ['-fsSL', '-A', 'GeoStudio/1.0', NASA_BLUE_MARBLE_URL, '-o', bmPath]);
  }

  let tifPath = '';
  const findTif = (d) => {
    if (!fs.existsSync(d)) return;
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) findTif(p);
      else if (entry.name.toLowerCase().endsWith('.tif')) tifPath = p;
    }
  };
  findTif(CACHE_DIR);

  if (!fs.existsSync(reliefPngPath) && !tifPath) {
    if (!fs.existsSync(srZipPath)) {
      console.log('[GeoStudio V2] Downloading Natural Earth 1:50m Shaded Relief into .cache/map-sources/ (Public Domain)...');
      run('curl', ['-fsSL', '-A', 'GeoStudio/1.0', NE_RELIEF_URL, '-o', srZipPath]);
    }
    run('python3', [
      '-c',
      `import zipfile; z=zipfile.ZipFile(${JSON.stringify(srZipPath)}); z.extractall(${JSON.stringify(CACHE_DIR)})`,
    ]);
    findTif(CACHE_DIR);
  }

  if (!fs.existsSync(reliefPngPath)) {
    if (!tifPath) throw new Error('GRAY_50M_SR_W.tif not found in .cache/map-sources/');
    if (process.platform === 'darwin') {
      console.log('[GeoStudio V2] Converting Natural Earth GeoTIFF to cached PNG via sips...');
      run('sips', ['-s', 'format', 'png', tifPath, '--out', reliefPngPath]);
    } else {
      return { bmPath, reliefSrc: tifPath };
    }
  }

  return { bmPath, reliefSrc: reliefPngPath };
}

function buildFilterForStyle(styleMode, bmVf, srVf, bmPath, reliefSrc, outPath) {
  if (styleMode === 'satellite') {
    const fc = `[0:v]${bmVf},format=rgb24[bm];[1:v]${srVf},format=rgb24,eq=contrast=1.25[sr];[bm][sr]blend=all_mode=overlay:all_opacity=0.38,eq=saturation=0.72:contrast=1.15:brightness=-0.03,curves=b='0/0 0.5/0.54 1/0.96'[out]`;
    run(ffmpegBin, ['-y', '-i', bmPath, '-i', reliefSrc, '-filter_complex', fc, '-map', '[out]', '-q:v', '3', outPath]);
    return;
  }

  if (styleMode === 'strategic-dark') {
    const vf = `${srVf},format=rgb24,curves=all='0/0 0.16/0.02 0.35/0.22 0.7/0.56 1/0.86',colorchannelmixer=rr=0.22:gg=0.35:bb=0.52`;
    run(ffmpegBin, ['-y', '-i', reliefSrc, '-vf', vf, '-q:v', '3', outPath]);
    return;
  }

  if (styleMode === 'historical-paper') {
    const vf =
      `${srVf},format=rgb24,lutrgb=` +
      `r='if(lt(val,46),186,clip(118+val*0.50,0,255))':` +
      `g='if(lt(val,46),198,clip(96+val*0.46,0,255))':` +
      `b='if(lt(val,46),190,clip(68+val*0.39,0,255))',` +
      `noise=alls=7:allf=t`;
    run(ffmpegBin, ['-y', '-i', reliefSrc, '-vf', vf, '-q:v', '3', outPath]);
  }
}

function main() {
  fs.mkdirSync(OUT_V2_DIR, { recursive: true });
  const opts = parseCliArgs(process.argv.slice(2));
  const presets = JSON.parse(fs.readFileSync(PRESETS_PATH, 'utf8'));

  const grainPath = path.join(OUT_V2_DIR, 'film-grain-tile.png');
  if (opts.force || !fs.existsSync(grainPath)) {
    console.log('[GeoStudio V2] Synthesizing deterministic film-grain-tile.png...');
    writeDeterministicFilmGrainPng(grainPath, 256);
  }

  const regionsToBuild = [];
  if (opts.region) {
    if (opts.bounds) {
      regionsToBuild.push({ id: opts.region, bounds: opts.bounds });
    } else if (presets[opts.region]) {
      regionsToBuild.push(presets[opts.region]);
    } else {
      throw new Error(
        `Unknown preset "${opts.region}". Pass --bounds=minLon,minLat,maxLon,maxLat for custom regions.`
      );
    }
  } else {
    for (const key of Object.keys(presets)) {
      regionsToBuild.push(presets[key]);
    }
  }

  const jobs = [];
  if (opts.includeWorld && !opts.region) {
    for (const styleMode of opts.styles) {
      const outPath = path.join(OUT_V2_DIR, `${STYLE_PREFIX[styleMode]}-world.jpg`);
      if (opts.force || !fs.existsSync(outPath)) {
        jobs.push({
          label: `${STYLE_PREFIX[styleMode]}-world.jpg`,
          styleMode,
          bmVf: 'scale=2048:1024:flags=lanczos',
          srVf: 'scale=2048:1024:flags=lanczos',
          outPath,
        });
      }
    }
  }

  for (const reg of regionsToBuild) {
    const normBounds = normalizeBoundsToAspect(reg.bounds);
    const bmCrop = computeEquirectCrop(normBounds, 4096, 2048);
    const srCrop = computeEquirectCrop(normBounds, 10800, 5400);
    for (const styleMode of opts.styles) {
      const fileName = `${STYLE_PREFIX[styleMode]}-${reg.id}.jpg`;
      const outPath = path.join(OUT_V2_DIR, fileName);
      if (opts.force || !fs.existsSync(outPath)) {
        jobs.push({
          label: fileName,
          styleMode,
          bmVf: `crop=${bmCrop.width}:${bmCrop.height}:${bmCrop.x}:${bmCrop.y},scale=1920:1080:flags=lanczos`,
          srVf: `crop=${srCrop.width}:${srCrop.height}:${srCrop.x}:${srCrop.y},scale=1920:1080:flags=lanczos`,
          outPath,
        });
      }
    }
  }

  if (jobs.length === 0) {
    console.log('[GeoStudio V2] All requested map rasters already cached in public/maps/v2/.');
  } else {
    const needBlueMarble = jobs.some((j) => j.styleMode === 'satellite');
    const { bmPath, reliefSrc } = ensureCachedSources(needBlueMarble);
    for (const job of jobs) {
      console.log(`[GeoStudio V2] Generating ${job.label}...`);
      buildFilterForStyle(job.styleMode, job.bmVf, job.srVf, bmPath, reliefSrc, job.outPath);
    }
  }

  if (opts.region && opts.bounds) {
    console.log('\n[GeoStudio V2] Ready-to-use region config for EpisodeManifest / CinematicMapV2:');
    console.log(
      JSON.stringify(
        {
          id: opts.region,
          bounds: opts.bounds,
        },
        null,
        2
      )
    );
  }
}

main();
