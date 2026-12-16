#!/usr/bin/env node
/**
 * Generates original offline Phase 4D sample archival/demonstration assets
 * (PNG with true alpha transparency, JPEG photo plate, WebP historical plate, SVG emblem)
 * and provides a reusable local import/resize/thumbnail CLI utility.
 *
 * Usage:
 *   node scripts/prepare-archival-assets.mjs
 *   node scripts/prepare-archival-assets.mjs --import=<srcPath> --out=<destPath> [--max-width=2048] [--thumb=<thumbPath>]
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'archival');
const THUMB_DIR = path.join(OUT_DIR, 'thumbs');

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

function encodePngRgba(width, height, pixelFn) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      const [r, g, b, a] = pixelFn(x, y, width, height);
      raw[idx] = Math.max(0, Math.min(255, Math.round(r)));
      raw[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      raw[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      raw[idx + 3] = Math.max(0, Math.min(255, Math.round(a)));
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function hash2d(x, y) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * 1) Transparent RGBA PNG cutout: stylized maritime cargo vessel silhouette with cranes & bridge.
 */
function writeVesselCutoutPng(destPath, width = 760, height = 420) {
  const buf = encodePngRgba(width, height, (x, y) => {
    // Hull polygon (y from 250..350)
    const inHull =
      y >= 250 &&
      y <= 350 &&
      x >= 70 + (y - 250) * 0.48 &&
      x <= 690 - (y - 250) * 0.32;
    const hullStripe = inHull && y >= 316 && y <= 340;
    const hullRim = inHull && (y <= 256 || y >= 344);

    // Bridge tower (x 510..625, y 120..250)
    const inBridge = x >= 510 && x <= 625 && y >= 120 && y <= 250;
    const inWindows =
      inBridge && y >= 142 && y <= 164 && ((x - 522) % 24) < 16 && x <= 614;
    const inFunnel = x >= 548 && x <= 582 && y >= 72 && y <= 122;
    const funnelBand = inFunnel && y >= 86 && y <= 98;

    // Stacked containers (x 150..492, y 178..250)
    const inContainers = x >= 150 && x <= 492 && y >= 178 && y <= 250;
    const containerCol = Math.floor((x - 150) / 57);
    const containerRow = Math.floor((y - 178) / 24);
    const containerGap = (x - 150) % 57 < 3 || (y - 178) % 24 < 2;

    // Mast / radar antenna
    const inMast = x >= 563 && x <= 569 && y >= 36 && y <= 74;
    const inCrossbar = x >= 544 && x <= 588 && y >= 48 && y <= 53;

    if (inHull) {
      if (hullRim) return [18, 30, 44, 255];
      if (hullStripe) return [188, 76, 68, 255];
      const shade = 1 - (y - 250) / 360;
      return [34 * shade, 54 * shade, 76 * shade, 255];
    }
    if (inWindows) return [229, 183, 91, 255];
    if (inBridge) {
      const edge = x <= 514 || x >= 621 || y <= 124;
      return edge ? [20, 32, 46, 255] : [224, 232, 240, 255];
    }
    if (inFunnel) {
      return funnelBand ? [229, 183, 91, 255] : [182, 72, 66, 255];
    }
    if (inContainers) {
      if (containerGap) return [18, 30, 44, 255];
      const palette = [
        [200, 92, 92],
        [49, 112, 143],
        [214, 168, 84],
        [72, 118, 102],
      ];
      const [cr, cg, cb] = palette[(containerCol + containerRow * 2) % palette.length];
      return [cr, cg, cb, 255];
    }
    if (inMast || inCrossbar) return [224, 232, 240, 255];
    return [0, 0, 0, 0];
  });
  fs.writeFileSync(destPath, buf);
}

/**
 * 2) Alternate cutout PNG (for data-only replacement test): maritime lighthouse / beacon tower.
 */
function writeBeaconCutoutPng(destPath, width = 520, height = 520) {
  const buf = encodePngRgba(width, height, (x, y) => {
    const cx = width / 2;
    const inBase = y >= 410 && y <= 470 && Math.abs(x - cx) <= 130;
    const t = (y - 140) / 270;
    const halfW = 36 + Math.max(0, t) * 44;
    const inTower = y >= 140 && y <= 410 && Math.abs(x - cx) <= halfW;
    const inLantern = y >= 86 && y <= 140 && Math.abs(x - cx) <= 44;
    const inRoof = y >= 50 && y <= 86 && Math.abs(x - cx) <= (y - 50) * 1.35;

    if (inBase) return [44, 62, 82, 255];
    if (inTower) {
      const band = Math.floor((y - 140) / 54) % 2 === 0;
      const border = Math.abs(x - cx) >= halfW - 4;
      if (border) return [16, 26, 38, 255];
      return band ? [236, 238, 240, 255] : [196, 86, 78, 255];
    }
    if (inLantern) {
      const frame = Math.abs(x - cx) >= 38 || y <= 92 || y >= 134;
      return frame ? [24, 38, 54, 255] : [242, 204, 114, 255];
    }
    if (inRoof) return [28, 44, 62, 255];
    return [0, 0, 0, 0];
  });
  fs.writeFileSync(destPath, buf);
}

/**
 * 3) Archival demonstration photographic plate (full-bleed 1600x1000 harbor horizon with cranes & mist).
 */
function writeHarborPlatePng(destPath, width = 1600, height = 1000) {
  const buf = encodePngRgba(width, height, (x, y) => {
    const nx = x / width;
    const ny = y / height;
    const grain = (hash2d(x, y) - 0.5) * 12;

    // Sky gradient (ny < 0.56)
    if (ny < 0.56) {
      const skyT = ny / 0.56;
      let r = 32 + skyT * 88;
      let g = 46 + skyT * 82;
      let b = 64 + skyT * 74;

      // Distant mountain ridge
      const ridge =
        0.54 -
        0.09 * Math.sin(nx * 5.2 + 0.4) -
        0.04 * Math.sin(nx * 14.0 + 1.2) -
        0.025 * Math.cos(nx * 27.0);
      if (ny > ridge) {
        r = 42 + (ny - ridge) * 120;
        g = 52 + (ny - ridge) * 110;
        b = 64 + (ny - ridge) * 95;
      }

      // Port crane silhouettes on right half
      const crane1 =
        (Math.abs(nx - 0.68) < 0.006 && ny > 0.34) ||
        (Math.abs(ny - 0.35 - (nx - 0.68) * 0.4) < 0.005 && nx >= 0.62 && nx <= 0.76);
      const crane2 =
        (Math.abs(nx - 0.79) < 0.005 && ny > 0.38) ||
        (Math.abs(ny - 0.39 - (nx - 0.79) * 0.35) < 0.004 && nx >= 0.74 && nx <= 0.86);
      if (crane1 || crane2) {
        r = 22;
        g = 30;
        b = 40;
      }

      return [r + grain, g + grain, b + grain, 255];
    }

    // Water with subtle horizontal reflections (ny >= 0.56)
    const waterT = (ny - 0.56) / 0.44;
    const ripple = Math.sin(ny * 190 + nx * 18) * 6;
    const r = 20 + (1 - waterT) * 38 + ripple + grain;
    const g = 36 + (1 - waterT) * 46 + ripple + grain;
    const b = 56 + (1 - waterT) * 52 + ripple + grain;
    return [r, g, b, 255];
  });
  fs.writeFileSync(destPath, buf);
}

/**
 * 4) Modern high-contrast twilight port plate (for split comparison WebP).
 */
function writeModernPortPlatePng(destPath, width = 1600, height = 1000) {
  const buf = encodePngRgba(width, height, (x, y) => {
    const nx = x / width;
    const ny = y / height;
    const grain = (hash2d(x + 31, y + 17) - 0.5) * 8;

    if (ny < 0.56) {
      const skyT = ny / 0.56;
      let r = 10 + skyT * 36;
      let g = 22 + skyT * 52;
      let b = 44 + skyT * 68;

      const ridge =
        0.54 -
        0.09 * Math.sin(nx * 5.2 + 0.4) -
        0.04 * Math.sin(nx * 14.0 + 1.2) -
        0.025 * Math.cos(nx * 27.0);
      if (ny > ridge) {
        r = 16;
        g = 28;
        b = 44;
      }

      // Warm amber port lights along horizon
      const lightBand = ny > 0.52 && ny < 0.555 && Math.sin(nx * 240) > 0.72;
      if (lightBand) return [242, 198, 108, 255];
      return [r + grain, g + grain, b + grain, 255];
    }

    const waterT = (ny - 0.56) / 0.44;
    const glint =
      Math.sin(nx * 240) > 0.72 && Math.sin(ny * 260) > 0.2
        ? (1 - waterT) * 95
        : 0;
    const r = 10 + (1 - waterT) * 18 + glint + grain;
    const g = 24 + (1 - waterT) * 28 + glint * 0.75 + grain;
    const b = 46 + (1 - waterT) * 34 + glint * 0.25 + grain;
    return [r, g, b, 255];
  });
  fs.writeFileSync(destPath, buf);
}

/**
 * 5) Original SVG archival seal/stamp emblem.
 */
function writeArchivalStampSvg(destPath) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
  <circle cx="120" cy="120" r="106" fill="none" stroke="#C85C5C" stroke-width="6" stroke-dasharray="10 5"/>
  <circle cx="120" cy="120" r="88" fill="rgba(200,92,92,0.08)" stroke="#C85C5C" stroke-width="3"/>
  <line x1="36" y1="100" x2="204" y2="100" stroke="#C85C5C" stroke-width="2.5"/>
  <line x1="36" y1="142" x2="204" y2="142" stroke="#C85C5C" stroke-width="2.5"/>
  <text x="120" y="88" text-anchor="middle" font-family="Georgia, serif" font-size="18" font-weight="700" fill="#C85C5C" letter-spacing="2">GEOSTUDIO</text>
  <text x="120" y="128" text-anchor="middle" font-family="monospace" font-size="20" font-weight="700" fill="#C85C5C" letter-spacing="2">DEMO PLATE</text>
  <text x="120" y="168" text-anchor="middle" font-family="monospace" font-size="13" font-weight="700" fill="#C85C5C" letter-spacing="1.5">MARITIME ARCHIVE</text>
</svg>
`;
  fs.writeFileSync(destPath, svg, 'utf8');
}

/**
 * Reusable local image import / resize / thumbnail converter powered by bundled ffmpeg-static.
 */
function importAndConvertImage(srcPath, destPath, maxWidth = 2048, thumbPath = null) {
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  const scaleFilter = `scale='min(${maxWidth},iw)':-2`;
  const ext = path.extname(destPath).toLowerCase();
  const args = ['-y', '-i', srcPath, '-vf', scaleFilter];
  if (ext === '.jpg' || ext === '.jpeg') {
    args.push('-q:v', '3');
  } else if (ext === '.webp') {
    args.push('-quality', '84');
  }
  args.push(destPath);
  execFileSync(ffmpegPath, args, { stdio: 'pipe' });

  if (thumbPath) {
    fs.mkdirSync(path.dirname(thumbPath), { recursive: true });
    execFileSync(
      ffmpegPath,
      ['-y', '-i', destPath, '-vf', "scale='min(360,iw)':-2", thumbPath],
      { stdio: 'pipe' }
    );
  }
}

function parseCliArgs(argv) {
  const opts = {};
  for (const arg of argv) {
    if (arg.startsWith('--')) {
      const [k, v] = arg.slice(2).split('=');
      opts[k] = v ?? true;
    }
  }
  return opts;
}

function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.import && opts.out) {
    const maxWidth = opts['max-width'] ? Number(opts['max-width']) : 2048;
    importAndConvertImage(
      path.resolve(opts.import),
      path.resolve(opts.out),
      maxWidth,
      opts.thumb ? path.resolve(opts.thumb) : null
    );
    console.log(`Imported & processed archival asset -> ${opts.out}`);
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  const vesselPng = path.join(OUT_DIR, 'demo-vessel-cutout.png');
  const beaconPng = path.join(OUT_DIR, 'demo-beacon-cutout.png');
  const harborTmpPng = path.join(OUT_DIR, '_tmp-harbor-plate.png');
  const modernTmpPng = path.join(OUT_DIR, '_tmp-modern-plate.png');
  const harborJpg = path.join(OUT_DIR, 'demo-harbor-plate.jpg');
  const modernWebp = path.join(OUT_DIR, 'demo-modern-port.webp');
  const stampSvg = path.join(OUT_DIR, 'demo-archival-stamp.svg');

  writeVesselCutoutPng(vesselPng);
  writeBeaconCutoutPng(beaconPng);
  writeHarborPlatePng(harborTmpPng);
  writeModernPortPlatePng(modernTmpPng);
  writeArchivalStampSvg(stampSvg);

  importAndConvertImage(
    harborTmpPng,
    harborJpg,
    1600,
    path.join(THUMB_DIR, 'demo-harbor-plate-thumb.jpg')
  );
  importAndConvertImage(
    modernTmpPng,
    modernWebp,
    1600,
    path.join(THUMB_DIR, 'demo-modern-port-thumb.webp')
  );

  // Also create thumbnails for PNG cutouts
  execFileSync(
    ffmpegPath,
    ['-y', '-i', vesselPng, '-vf', "scale='min(320,iw)':-1", path.join(THUMB_DIR, 'demo-vessel-cutout-thumb.png')],
    { stdio: 'pipe' }
  );

  fs.unlinkSync(harborTmpPng);
  fs.unlinkSync(modernTmpPng);

  console.log('Generated Phase 4D sample archival assets in public/archival/:');
  console.log(' - demo-vessel-cutout.png (RGBA transparent PNG)');
  console.log(' - demo-beacon-cutout.png (RGBA transparent PNG replacement)');
  console.log(' - demo-harbor-plate.jpg (1600x1000 JPEG plate)');
  console.log(' - demo-modern-port.webp (1600x1000 WebP plate)');
  console.log(' - demo-archival-stamp.svg (vector SVG emblem)');
}

main();

