#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'public', 'cartoon');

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
 * Generates an original 160x160 transparent RGBA PNG stylized cutout head asset
 * demonstrating raster PNG replacement inside RiggedCharacter.
 */
function writeDemoCustomHeadPng(destPath, width = 160, height = 160) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  const cx = 80;
  const cy = 84;
  const rx = 44;
  const ry = 50;

  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const idx = rowStart + 1 + x * 4;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const d = Math.hypot(dx, dy);

      // Subtle shaded head oval + brimmed explorer cap/collar accent at top
      const capDist = Math.hypot((x - cx) / 48, (y - 42) / 22);
      const isBrim = y >= 48 && y <= 57 && Math.abs(x - cx) <= 56;
      const isEarL = Math.hypot((x - 35) / 9, (y - 84) / 13) <= 1.0;
      const isEarR = Math.hypot((x - 125) / 9, (y - 84) / 13) <= 1.0;

      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;

      if (capDist <= 1.0 && y <= 52) {
        const outline = capDist > 0.88;
        r = outline ? 20 : 42;
        g = outline ? 32 : 78;
        b = outline ? 48 : 112;
        a = 255;
      } else if (isBrim) {
        const outline = y === 48 || y === 57 || Math.abs(x - cx) >= 54;
        r = outline ? 20 : 229;
        g = outline ? 32 : 183;
        b = outline ? 48 : 91;
        a = 255;
      } else if (d <= 1.0) {
        const outline = d > 0.91;
        const shade = 1 - Math.max(0, (dx + 0.3) * 0.14);
        r = outline ? 24 : Math.round(234 * shade);
        g = outline ? 34 : Math.round(190 * shade);
        b = outline ? 48 : Math.round(156 * shade);
        a = 255;
      } else if (isEarL || isEarR) {
        r = 216;
        g = 170;
        b = 138;
        a = 255;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = a;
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

/**
 * Generates an original external SVG coat asset demonstrating vector SVG part replacement.
 */
function writeDemoCustomCoatSvg(destPath) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180" viewBox="0 0 160 180">
  <path d="M36 16 L60 8 L80 28 L100 8 L124 16 L134 152 L26 152 Z" fill="#1E3A5F" stroke="#081423" stroke-width="4" stroke-linejoin="round"/>
  <path d="M60 8 L80 58 L100 8" fill="#F1F5F9" stroke="#081423" stroke-width="3" stroke-linejoin="round"/>
  <path d="M74 26 L86 26 L84 82 L80 90 L76 82 Z" fill="#E5B75B" stroke="#081423" stroke-width="2.2"/>
  <circle cx="80" cy="108" r="4.5" fill="#E5B75B"/>
  <circle cx="80" cy="128" r="4.5" fill="#E5B75B"/>
  <rect x="28" y="136" width="104" height="14" rx="4" fill="#0F243D" stroke="#081423" stroke-width="2.5"/>
</svg>
`;
  fs.writeFileSync(destPath, svg, 'utf8');
}

/**
 * Generates an original rolled parchment treaty prop SVG.
 */
function writeDemoPropTreatySvg(destPath) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90" viewBox="0 0 120 90">
  <g transform="rotate(-12 60 45)">
    <rect x="16" y="28" width="88" height="32" rx="12" fill="#E9DAC0" stroke="#3A2A1B" stroke-width="3"/>
    <ellipse cx="24" cy="44" rx="7" ry="14" fill="#D4BE98" stroke="#3A2A1B" stroke-width="2.5"/>
    <rect x="52" y="27" width="14" height="34" fill="#C85C5C" stroke="#3A2A1B" stroke-width="2"/>
    <circle cx="59" cy="44" r="9" fill="#E5B75B" stroke="#3A2A1B" stroke-width="2"/>
  </g>
</svg>
`;
  fs.writeFileSync(destPath, svg, 'utf8');
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  writeDemoCustomHeadPng(path.join(OUT_DIR, 'demo-custom-head.png'));
  writeDemoCustomCoatSvg(path.join(OUT_DIR, 'demo-custom-coat.svg'));
  writeDemoPropTreatySvg(path.join(OUT_DIR, 'demo-prop-treaty.svg'));
  console.log('[GeoStudio Cartoon] Generated replaceable demo PNG/SVG assets in public/cartoon/.');
}

main();
