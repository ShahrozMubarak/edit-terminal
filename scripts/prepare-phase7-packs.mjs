#!/usr/bin/env node
/**
 * Generates Phase 7B (hand-drawn editorial vector SVG narrator parts & props)
 * and Phase 7C (3 wide-bleed 2200x1240 editorial backgrounds) under public/packs/
 * and registers them cleanly in assets/registry.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CHAR_DIR = path.join(ROOT, 'public', 'packs', 'editorial-narrator-v1');
const ENV_DIR = path.join(ROOT, 'public', 'packs', 'editorial-environments-v1');
const REGISTRY_PATH = path.join(ROOT, 'assets', 'registry.json');

fs.mkdirSync(CHAR_DIR, { recursive: true });
fs.mkdirSync(ENV_DIR, { recursive: true });

// Phase 7B: Genuine editable vector SVGs with organic ink contours and cel shading
const FILES = [
  {
    id: 'editorial-narrator-head-svg',
    type: 'cartoon-part-svg',
    dir: CHAR_DIR,
    filename: 'narrator-head.svg',
    desc: 'Phase 7B hand-drawn editorial narrator head SVG (160x160, tapered ink contour, shaded cheek, spectacles)',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <!-- Neck overlap for FK rotation -->
  <path d="M64 118 C64 142 96 142 96 118 Z" fill="#D49E7A" stroke="#141E2B" stroke-width="3.5" stroke-linejoin="round"/>
  <!-- Ears -->
  <ellipse cx="36" cy="84" rx="9" ry="14" fill="#E2AF8A" stroke="#141E2B" stroke-width="3.2"/>
  <ellipse cx="124" cy="84" rx="9" ry="14" fill="#D49E7A" stroke="#141E2B" stroke-width="3.2"/>
  <!-- Organic caricature head contour -->
  <path d="M40 62 C38 30 122 30 120 62 C121 96 112 126 80 130 C48 126 39 96 40 62 Z" fill="#F0C19B" stroke="#141E2B" stroke-width="4" stroke-linejoin="round"/>
  <!-- Warm editorial cheek shadow plane -->
  <path d="M96 44 C115 52 118 86 112 110 C104 123 92 128 80 128 C98 118 104 94 102 68 Z" fill="#D9A37B" opacity="0.55"/>
  <!-- Expressive nose bridge -->
  <path d="M79 74 C76 86 75 92 84 95" fill="none" stroke="#141E2B" stroke-width="3" stroke-linecap="round"/>
  <!-- Round editorial spectacles -->
  <circle cx="63" cy="78" r="14" fill="rgba(241,245,249,0.22)" stroke="#141E2B" stroke-width="3.2"/>
  <circle cx="97" cy="78" r="14" fill="rgba(241,245,249,0.22)" stroke="#141E2B" stroke-width="3.2"/>
  <path d="M77 78 Q80 75 83 78" fill="none" stroke="#141E2B" stroke-width="3"/>
</svg>
`,
  },
  {
    id: 'editorial-narrator-hair-svg',
    type: 'cartoon-part-svg',
    dir: CHAR_DIR,
    filename: 'narrator-hair.svg',
    desc: 'Phase 7B hand-drawn editorial narrator hair SVG (160x120)',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120">
  <path d="M35 66 C32 28 58 14 86 16 C114 18 130 34 126 66 C118 46 102 40 82 42 C62 44 46 50 35 66 Z" fill="#2B3646" stroke="#141E2B" stroke-width="4" stroke-linejoin="round"/>
  <path d="M56 26 C72 22 92 22 106 30" fill="none" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
</svg>
`,
  },
  {
    id: 'editorial-narrator-coat-svg',
    type: 'cartoon-part-svg',
    dir: CHAR_DIR,
    filename: 'narrator-coat.svg',
    desc: 'Phase 7B hand-drawn editorial tailored blazer SVG (160x180)',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180" viewBox="0 0 160 180">
  <path d="M30 22 C44 12 62 10 80 26 C98 10 116 12 130 22 L138 158 C100 166 60 166 22 158 Z" fill="#1B314C" stroke="#141E2B" stroke-width="4.2" stroke-linejoin="round"/>
  <path d="M96 20 L128 24 L135 156 L98 160 Z" fill="#101F33" opacity="0.45"/>
  <!-- Ivory shirt V -->
  <path d="M60 14 L80 68 L100 14 Z" fill="#F3EBDC" stroke="#141E2B" stroke-width="3" stroke-linejoin="round"/>
  <!-- Gold tie -->
  <path d="M74 26 L86 26 L84 86 L80 96 L76 86 Z" fill="#E5B75B" stroke="#141E2B" stroke-width="2.6" stroke-linejoin="round"/>
  <!-- Lapels & pocket square -->
  <path d="M58 16 L46 52 L66 64 L80 68" fill="none" stroke="#141E2B" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M102 16 L114 52 L94 64 L80 68" fill="none" stroke="#141E2B" stroke-width="3.2" stroke-linejoin="round"/>
  <path d="M102 74 L120 74 L116 64 L106 68 Z" fill="#E5B75B" stroke="#141E2B" stroke-width="2"/>
</svg>
`,
  },
  {
    id: 'editorial-prop-tanker-svg',
    type: 'cartoon-prop-svg',
    dir: CHAR_DIR,
    filename: 'prop-tanker.svg',
    desc: 'Phase 7B hand-drawn editorial supertanker SVG (760x420)',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="420" viewBox="0 0 760 420">
  <path d="M56 262 L696 262 L662 346 L108 346 Z" fill="#1B3046" stroke="#141E2B" stroke-width="6" stroke-linejoin="round"/>
  <path d="M92 316 L674 316 L662 346 L108 346 Z" fill="#C85C5C" stroke="#141E2B" stroke-width="4"/>
  <!-- Deck manifold & pipes -->
  <rect x="160" y="232" width="340" height="30" rx="4" fill="#34495E" stroke="#141E2B" stroke-width="4"/>
  <line x1="180" y1="244" x2="480" y2="244" stroke="#E5B75B" stroke-width="4"/>
  <!-- Bridge superstructure -->
  <path d="M524 128 L632 128 L638 262 L518 262 Z" fill="#F3EBDC" stroke="#141E2B" stroke-width="5" stroke-linejoin="round"/>
  <rect x="536" y="148" width="84" height="20" rx="2" fill="#E5B75B" stroke="#141E2B" stroke-width="3"/>
  <path d="M560 74 L594 74 L598 128 L556 128 Z" fill="#C85C5C" stroke="#141E2B" stroke-width="4"/>
  <rect x="558" y="92" width="38" height="12" fill="#E5B75B"/>
</svg>
`,
  },
  {
    id: 'editorial-prop-port-building-svg',
    type: 'cartoon-prop-svg',
    dir: CHAR_DIR,
    filename: 'prop-port-building.svg',
    desc: 'Phase 7B hand-drawn editorial maritime customs building SVG (360x260)',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="260" viewBox="0 0 360 260">
  <polygon points="24,96 180,32 336,96" fill="#A63A3A" stroke="#141E2B" stroke-width="5" stroke-linejoin="round"/>
  <rect x="44" y="96" width="272" height="146" fill="#EFE6D5" stroke="#141E2B" stroke-width="5"/>
  <rect x="148" y="162" width="64" height="80" rx="28" fill="#1B3046" stroke="#141E2B" stroke-width="4"/>
  <rect x="74" y="124" width="44" height="52" rx="6" fill="#2A4A6B" stroke="#141E2B" stroke-width="3.5"/>
  <rect x="242" y="124" width="44" height="52" rx="6" fill="#2A4A6B" stroke="#141E2B" stroke-width="3.5"/>
</svg>
`,
  },
  // Phase 7C: 3 wide-bleed 2200x1240 editorial backgrounds (no baked characters)
  {
    id: 'editorial-env-historical-harbor-svg',
    type: 'environment-bg-svg',
    dir: ENV_DIR,
    filename: 'env-historical-harbor.svg',
    desc: 'Phase 7C wide-bleed 2200x1240 historical parchment harbor background',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="1240" viewBox="0 0 2200 1240">
  <defs>
    <linearGradient id="hsky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E7DAC2"/>
      <stop offset="100%" stop-color="#F5EDE0"/>
    </linearGradient>
  </defs>
  <rect width="2200" height="1240" fill="url(#hsky)"/>
  <path d="M0 640 Q420 510 860 610 T1720 580 T2200 620 L2200 760 L0 760 Z" fill="#C9B79B" stroke="#6E5D46" stroke-width="3"/>
  <rect x="0" y="740" width="2200" height="500" fill="#B5C4CC"/>
  <path d="M0 840 Q550 820 1100 845 T2200 835" fill="none" stroke="#8FA4B0" stroke-width="4"/>
  <path d="M0 960 Q550 940 1100 965 T2200 955" fill="none" stroke="#8FA4B0" stroke-width="4"/>
</svg>
`,
  },
  {
    id: 'editorial-env-modern-port-svg',
    type: 'environment-bg-svg',
    dir: ENV_DIR,
    filename: 'env-modern-strait-port.svg',
    desc: 'Phase 7C wide-bleed 2200x1240 modern strategic dark port background',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="1240" viewBox="0 0 2200 1240">
  <defs>
    <linearGradient id="msky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#081423"/>
      <stop offset="100%" stop-color="#1A324D"/>
    </linearGradient>
  </defs>
  <rect width="2200" height="1240" fill="url(#msky)"/>
  <path d="M0 680 L420 590 L980 650 L1580 560 L2200 660 L2200 760 L0 760 Z" fill="#101F33"/>
  <rect x="0" y="750" width="2200" height="490" fill="#0B1D33"/>
  <rect x="0" y="742" width="2200" height="14" fill="#34495E"/>
  <line x1="1460" y1="440" x2="1460" y2="742" stroke="#E5B75B" stroke-width="10"/>
  <line x1="1320" y1="470" x2="1620" y2="410" stroke="#E5B75B" stroke-width="8"/>
  <line x1="1760" y1="480" x2="1760" y2="742" stroke="#E5B75B" stroke-width="8"/>
  <line x1="1640" y1="505" x2="1900" y2="455" stroke="#E5B75B" stroke-width="7"/>
</svg>
`,
  },
  {
    id: 'editorial-env-natural-cliffs-svg',
    type: 'environment-bg-svg',
    dir: ENV_DIR,
    filename: 'env-natural-coastal-cliffs.svg',
    desc: 'Phase 7C wide-bleed 2200x1240 natural coastal cliffs background',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="1240" viewBox="0 0 2200 1240">
  <defs>
    <linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1E3A5A"/>
      <stop offset="100%" stop-color="#6A8CA8"/>
    </linearGradient>
  </defs>
  <rect width="2200" height="1240" fill="url(#nsky)"/>
  <path d="M0 720 L380 460 L780 640 L1260 420 L1760 610 L2200 490 L2200 780 L0 780 Z" fill="#4B5D6B" stroke="#1E2C38" stroke-width="4"/>
  <rect x="0" y="770" width="2200" height="470" fill="#183852"/>
</svg>
`,
  },
];

const registry = fs.existsSync(REGISTRY_PATH)
  ? JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'))
  : { version: '1.0.0', assets: [] };

for (const f of FILES) {
  const abs = path.join(f.dir, f.filename);
  fs.writeFileSync(abs, f.svg, 'utf8');
  const rel = path.relative(ROOT, abs).replace(/\\/g, '/');
  const entry = {
    id: f.id,
    type: f.type,
    localPath: rel,
    sourceUrl: 'local://synthesized-original-phase7',
    upstreamData: f.desc,
    license: 'Project Original (MIT)',
    commercialUse: true,
    attribution: 'Original GeoStudio Phase 7 Editorial Vector Pack (MIT)',
    verifiedDate: '2026-12-17',
  };
  const idx = registry.assets.findIndex((a) => a.id === entry.id);
  if (idx >= 0) registry.assets[idx] = entry;
  else registry.assets.push(entry);
}

fs.writeFileSync(REGISTRY_PATH, `${JSON.stringify(registry, null, 2)}\n`, 'utf8');
console.log(`Generated & registered ${FILES.length} Phase 7B/7C editorial vector assets.`);

