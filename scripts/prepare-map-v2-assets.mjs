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
const TMP_DIR = path.join(ROOT, 'out', 'tmp-map-v2');

const NASA_BLUE_MARBLE_URL =
  'https://raw.githubusercontent.com/turban/webgl-earth/master/images/2_no_clouds_4k.jpg';
const NE_RELIEF_URL =
  'https://naciscdn.org/naturalearth/50m/raster/GRAY_50M_SR_W.zip';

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
    raw[rowStart] = 0; // filter type None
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
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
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

function generateMapRasters() {
  fs.mkdirSync(OUT_V2_DIR, { recursive: true });

  const targets = [
    'satellite-world.jpg',
    'satellite-hormuz.jpg',
    'strategic-world.jpg',
    'strategic-hormuz.jpg',
    'parchment-world.jpg',
    'parchment-hormuz.jpg',
  ];

  const allPresent = targets.every((t) => fs.existsSync(path.join(OUT_V2_DIR, t)));
  if (allPresent) {
    console.log('[GeoStudio V2] All 6 map rasters already cached in public/maps/v2/.');
    return;
  }

  const bmPath = path.join(TMP_DIR, 'blue-marble-4k.jpg');
  const srZipPath = path.join(TMP_DIR, 'GRAY_50M_SR_W.zip');

  console.log('[GeoStudio V2] Downloading NASA Blue Marble 4K (Public Domain)...');
  run('curl', ['-fsSL', '-A', 'GeoStudio/1.0', NASA_BLUE_MARBLE_URL, '-o', bmPath]);

  console.log('[GeoStudio V2] Downloading Natural Earth 1:50m Shaded Relief (Public Domain)...');
  run('curl', ['-fsSL', '-A', 'GeoStudio/1.0', NE_RELIEF_URL, '-o', srZipPath]);

  run('python3', [
    '-c',
    `import zipfile; z=zipfile.ZipFile(${JSON.stringify(srZipPath)}); z.extractall(${JSON.stringify(TMP_DIR)})`,
  ]);

  let tifPath = '';
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.name.toLowerCase().endsWith('.tif')) tifPath = p;
    }
  };
  walk(TMP_DIR);
  if (!tifPath) throw new Error('GRAY_50M_SR_W.tif not found after extraction');

  let reliefSrc = tifPath;
  if (process.platform === 'darwin') {
    const pngTmp = path.join(TMP_DIR, 'ne-relief.png');
    run('sips', ['-s', 'format', 'png', tifPath, '--out', pngTmp]);
    reliefSrc = pngTmp;
  }

  // Exact equirectangular crop params:
  // Blue Marble 4096x2048 -> [32..74E, 10.375..34N] => x=2412, y=637, w=478, h=269
  // Natural Earth 10800x5400 -> [32..74E, 10.375..34N] => x=6360, y=1680, w=1260, h=709
  const bmHormuzCrop = 'crop=478:269:2412:637,scale=1920:1080:flags=lanczos';
  const srHormuzCrop = 'crop=1260:709:6360:1680,scale=1920:1080:flags=lanczos';
  const bmWorldScale = 'scale=2048:1024:flags=lanczos';
  const srWorldScale = 'scale=2048:1024:flags=lanczos';

  // 1. SATELLITE STYLE (NASA Blue Marble + Natural Earth relief overlay + muted documentary grade)
  const satFilter = (bmVf, srVf) =>
    `[0:v]${bmVf},format=rgb24[bm];[1:v]${srVf},format=rgb24,eq=contrast=1.25[sr];[bm][sr]blend=all_mode=overlay:all_opacity=0.38,eq=saturation=0.72:contrast=1.15:brightness=-0.03,curves=b='0/0 0.5/0.54 1/0.96'[out]`;

  console.log('[GeoStudio V2] Generating satellite rasters...');
  run(ffmpegBin, [
    '-y', '-i', bmPath, '-i', reliefSrc,
    '-filter_complex', satFilter(bmWorldScale, srWorldScale),
    '-map', '[out]', '-q:v', '3', path.join(OUT_V2_DIR, 'satellite-world.jpg'),
  ]);
  run(ffmpegBin, [
    '-y', '-i', bmPath, '-i', reliefSrc,
    '-filter_complex', satFilter(bmHormuzCrop, srHormuzCrop),
    '-map', '[out]', '-q:v', '3', path.join(OUT_V2_DIR, 'satellite-hormuz.jpg'),
  ]);

  // 2. DARK STRATEGIC GEOPOLITICAL STYLE (Midnight ocean + sculpted slate mountain relief)
  // Note: in GRAY_50M_SR_W, ocean is flat ~35 while land relief spans ~90..230.
  const darkFilter = (srVf) =>
    `${srVf},format=rgb24,curves=all='0/0 0.16/0.02 0.35/0.22 0.7/0.56 1/0.86',colorchannelmixer=rr=0.22:gg=0.35:bb=0.52`;

  console.log('[GeoStudio V2] Generating strategic-dark rasters...');
  run(ffmpegBin, [
    '-y', '-i', reliefSrc,
    '-vf', darkFilter(srWorldScale),
    '-q:v', '3', path.join(OUT_V2_DIR, 'strategic-world.jpg'),
  ]);
  run(ffmpegBin, [
    '-y', '-i', reliefSrc,
    '-vf', darkFilter(srHormuzCrop),
    '-q:v', '3', path.join(OUT_V2_DIR, 'strategic-hormuz.jpg'),
  ]);

  // 3. HISTORICAL PAPER MAP STYLE (Warm aged vellum land + sepia relief + muted antique ocean + paper grain)
  // Using GRAY_50M_SR_W: map dark flat ocean (<46) to pale sea-slate (#BAC6BA) and relief land (>=46) to warm vellum (#E9DAC0) shaded by elevation.
  const paperFilter = (srVf) =>
    `${srVf},format=rgb24,lutrgb=` +
    `r='if(lt(val,46),186,clip(118+val*0.50,0,255))':` +
    `g='if(lt(val,46),198,clip(96+val*0.46,0,255))':` +
    `b='if(lt(val,46),190,clip(68+val*0.39,0,255))',` +
    `noise=alls=7:allf=t`;

  console.log('[GeoStudio V2] Generating historical-paper rasters...');
  run(ffmpegBin, [
    '-y', '-i', reliefSrc,
    '-vf', paperFilter(srWorldScale),
    '-q:v', '3', path.join(OUT_V2_DIR, 'parchment-world.jpg'),
  ]);
  run(ffmpegBin, [
    '-y', '-i', reliefSrc,
    '-vf', paperFilter(srHormuzCrop),
    '-q:v', '3', path.join(OUT_V2_DIR, 'parchment-hormuz.jpg'),
  ]);
}

function main() {
  fs.mkdirSync(OUT_V2_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });
  try {
    const grainPath = path.join(OUT_V2_DIR, 'film-grain-tile.png');
    if (!fs.existsSync(grainPath)) {
      console.log('[GeoStudio V2] Synthesizing deterministic film-grain-tile.png...');
      writeDeterministicFilmGrainPng(grainPath, 256);
    }
    generateMapRasters();
  } finally {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main();
