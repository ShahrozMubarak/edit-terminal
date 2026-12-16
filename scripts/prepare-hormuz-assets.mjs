#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ffmpegBin = require('ffmpeg-static');
const ffprobeBin = require('ffprobe-static').path;

const ROOT = process.cwd();
const MAPS_DIR = path.join(ROOT, 'public', 'maps');
const AUDIO_DIR = path.join(ROOT, 'public', 'audio', 'hormuz');
const OUT_DIR = path.join(ROOT, 'out');
const TMP_DIR = path.join(OUT_DIR, 'tmp-hormuz-prep');

const NE_RASTER_URL =
  'https://naciscdn.org/naturalearth/50m/raster/GRAY_50M_SR_W.zip';

const SCENES = [
  {
    id: '01-hook-world-zoom',
    startMs: 350,
    maxSeconds: 9.4,
    rate: 170,
    text: 'Every day, nearly twenty million barrels of oil, roughly twenty percent of global petroleum consumption, squeeze through a single maritime bottleneck.',
  },
  {
    id: '02-geography-narrowest',
    startMs: 10350,
    maxSeconds: 9.9,
    rate: 172,
    text: 'This is the Strait of Hormuz. At its narrowest point, it measures twenty one miles wide, with shipping lanes only two miles across in each direction.',
  },
  {
    id: '03-infrastructure-tankers',
    startMs: 20850,
    maxSeconds: 10.4,
    rate: 170,
    text: 'Connecting the Persian Gulf to open ocean, tankers also carry roughly one fifth of the worlds liquefied natural gas past Iranian and Omani shores.',
  },
  {
    id: '04-global-dependency-stats',
    startMs: 31850,
    maxSeconds: 9.8,
    rate: 170,
    text: 'Roughly eighty four percent of crude passing here flows to Asian economies, led by China, India, Japan, and South Korea.',
  },
  {
    id: '05-bypass-pipelines',
    startMs: 42350,
    maxSeconds: 9.0,
    rate: 175,
    text: 'Because disruption threatens global supply, Saudi Arabias East West pipeline and the Emirates Fujairah terminal bypass the strait, yet capacity remains limited.',
  },
  {
    id: '06-analyst-conclusion',
    startMs: 51850,
    maxSeconds: 7.7,
    rate: 168,
    text: 'Until alternatives match its scale, the Strait of Hormuz remains energys most critical maritime chokepoint.',
  },
];

function run(cmd, args) {
  execFileSync(cmd, args, { stdio: 'inherit' });
}

function getDuration(filePath) {
  const out = execFileSync(
    ffprobeBin,
    [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      filePath,
    ],
    { encoding: 'utf8' }
  );
  return Number.parseFloat(out.trim());
}

function writePcmWav(filePath, sampleRate, left, right) {
  const numSamples = left.length;
  const dataBytes = numSamples * 4;
  const buf = Buffer.alloc(44 + dataBytes);

  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(filePath, buf);
}

function synthesizeMusicBed(wavPath, durationSec = 61) {
  const sr = 48000;
  const n = Math.floor(sr * durationSec);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  // D minor documentary ambient pad (D2=73.42, A2=110.0, D3=146.83, F3=174.61, A3=220.0)
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const fadeIn = Math.min(1, t / 1.5);
    const fadeOut = Math.min(1, Math.max(0, (durationSec - t) / 2.0));
    const env = fadeIn * fadeOut;

    const sub = Math.sin(2 * Math.PI * 73.42 * t) * 0.24;
    const fifth = Math.sin(2 * Math.PI * 110.0 * t + 0.3) * 0.14;
    const mid = Math.sin(2 * Math.PI * 146.83 * t + Math.sin(t * 0.25) * 0.4) * 0.1;
    // Shift subtly between F3 and E3 every 15 seconds for tension
    const chordFreq = Math.floor(t / 15) % 2 === 0 ? 174.61 : 164.81;
    const color = Math.sin(2 * Math.PI * chordFreq * t) * 0.06;

    // Gentle 1 Hz documentary pulse
    const beatFrac = t % 1.0;
    const pulseEnv = Math.exp(-beatFrac * 8.5);
    const pulse = Math.sin(2 * Math.PI * 55.0 * t) * pulseEnv * 0.16;

    const shimmerL = Math.sin(2 * Math.PI * 220.0 * t) * 0.025 * (0.5 + 0.5 * Math.sin(t * 0.4));
    const shimmerR = Math.sin(2 * Math.PI * 220.4 * t) * 0.025 * (0.5 + 0.5 * Math.cos(t * 0.4));

    const base = (sub + fifth + mid + color + pulse) * env;
    left[i] = (base + shimmerL * env) * 0.65;
    right[i] = (base + shimmerR * env) * 0.65;
  }
  writePcmWav(wavPath, sr, left, right);
}

function synthesizePingSfx(wavPath) {
  const sr = 48000;
  const dur = 0.9;
  const n = Math.floor(sr * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.01) * Math.exp(-t * 5.2);
    const tone =
      Math.sin(2 * Math.PI * 740 * t) * 0.45 +
      Math.sin(2 * Math.PI * 1110 * t) * 0.2;
    left[i] = tone * env * 0.5;
    right[i] = tone * env * 0.5;
  }
  writePcmWav(wavPath, sr, left, right);
}

function synthesizeSwellSfx(wavPath) {
  const sr = 48000;
  const dur = 1.6;
  const n = Math.floor(sr * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = Math.sin((t / dur) * Math.PI);
    const tone =
      Math.sin(2 * Math.PI * 146.83 * t) * 0.35 +
      Math.sin(2 * Math.PI * 220.0 * t) * 0.25;
    left[i] = tone * env * 0.45;
    right[i] = tone * env * 0.45;
  }
  writePcmWav(wavPath, sr, left, right);
}

function prepareTerrainRasters() {
  fs.mkdirSync(MAPS_DIR, { recursive: true });
  const worldOut = path.join(MAPS_DIR, 'world-relief.jpg');
  const hormuzOut = path.join(MAPS_DIR, 'hormuz-relief.jpg');

  if (fs.existsSync(worldOut) && fs.existsSync(hormuzOut)) {
    console.log('[GeoStudio] Terrain rasters already cached in public/maps/.');
    return;
  }

  const zipPath = path.join(TMP_DIR, 'GRAY_50M_SR_W.zip');
  console.log('[GeoStudio] Downloading Natural Earth 1:50m Grayscale Shaded Relief (Public Domain)...');
  run('curl', ['-fsSL', '-A', 'GeoStudio/1.0', NE_RASTER_URL, '-o', zipPath]);

  run('python3', [
    '-c',
    `import zipfile; z=zipfile.ZipFile(${JSON.stringify(zipPath)}); z.extractall(${JSON.stringify(TMP_DIR)})`,
  ]);

  const files = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (entry.name.toLowerCase().endsWith('.tif')) files.push(p);
    }
  };
  walk(TMP_DIR);
  if (files.length === 0) {
    throw new Error('Could not find extracted GRAY_50M_SR_W.tif');
  }
  const tifPath = files[0];
  const pngIntermediate = path.join(TMP_DIR, 'ne-50m-relief.png');

  // Convert TIFF via macOS sips if present, otherwise feed TIFF straight to ffmpeg
  let sourceImg = tifPath;
  if (process.platform === 'darwin') {
    run('sips', ['-s', 'format', 'png', tifPath, '--out', pngIntermediate]);
    sourceImg = pngIntermediate;
  }

  // Dark-navy documentary relief grading: compress highlights into slate blue-gray
  const gradeFilter =
    'format=rgb24,eq=contrast=1.35:brightness=-0.18,colorchannelmixer=rr=0.28:gg=0.39:bb=0.52';

  console.log('[GeoStudio] Generating public/maps/world-relief.jpg (2048x1024)...');
  run(ffmpegBin, [
    '-y',
    '-i',
    sourceImg,
    '-vf',
    `scale=2048:1024:flags=lanczos,${gradeFilter}`,
    '-q:v',
    '4',
    worldOut,
  ]);

  // Exact equirectangular crop for [32..74°E] x [10.375..34°N] on 10800x5400 grid
  console.log('[GeoStudio] Generating public/maps/hormuz-relief.jpg (1920x1080, 32..74E x 10.375..34N)...');
  run(ffmpegBin, [
    '-y',
    '-i',
    sourceImg,
    '-vf',
    `crop=1260:709:6360:1680,scale=1920:1080:flags=lanczos,${gradeFilter}`,
    '-q:v',
    '3',
    hormuzOut,
  ]);
}

function prepareAudioAssets() {
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
  const voTempWavs = [];

  for (let i = 0; i < SCENES.length; i++) {
    const s = SCENES[i];
    const num = String(i + 1).padStart(2, '0');
    const aiffPath = path.join(TMP_DIR, `vo-${num}.aiff`);
    const normWav = path.join(TMP_DIR, `vo-${num}-norm.wav`);
    const m4aOut = path.join(AUDIO_DIR, `vo-${num}.m4a`);

    let rate = s.rate;
    let dur = 0;
    for (let attempt = 0; attempt < 3; attempt++) {
      run('say', ['-v', 'Daniel', '-r', String(rate), '-o', aiffPath, s.text]);
      run(ffmpegBin, [
        '-y',
        '-i',
        aiffPath,
        '-af',
        'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,loudnorm=I=-14:TP=-1.0:LRA=7',
        '-ar',
        '48000',
        '-ac',
        '2',
        normWav,
      ]);
      dur = getDuration(normWav);
      if (dur <= s.maxSeconds) break;
      rate += 16;
    }

    run(ffmpegBin, [
      '-y',
      '-i',
      normWav,
      '-c:a',
      'aac',
      '-b:a',
      '160k',
      '-ar',
      '48000',
      '-ac',
      '2',
      m4aOut,
    ]);
    console.log(`[GeoStudio] VO ${num} (${s.id}): ${dur.toFixed(2)}s (limit ${s.maxSeconds}s)`);
    voTempWavs.push({ path: normWav, startMs: s.startMs, dur });
  }

  // Synthesize original music & SFX
  const musicWav = path.join(TMP_DIR, 'music-bed.wav');
  const pingWav = path.join(TMP_DIR, 'sfx-ping.wav');
  const swellWav = path.join(TMP_DIR, 'sfx-swell.wav');

  synthesizeMusicBed(musicWav, 61);
  synthesizePingSfx(pingWav);
  synthesizeSwellSfx(swellWav);

  run(ffmpegBin, ['-y', '-i', musicWav, '-c:a', 'aac', '-b:a', '160k', path.join(AUDIO_DIR, 'music-bed.m4a')]);
  run(ffmpegBin, ['-y', '-i', pingWav, '-c:a', 'aac', '-b:a', '160k', path.join(AUDIO_DIR, 'sfx-ping.m4a')]);
  run(ffmpegBin, ['-y', '-i', swellWav, '-c:a', 'aac', '-b:a', '160k', path.join(AUDIO_DIR, 'sfx-swell.m4a')]);

  // Build synchronized 60.0s master WAV in out/hormuz-master-audio.wav for ffmpeg-static muxing
  const duckRanges = voTempWavs
    .map((v) => {
      const sSec = (v.startMs / 1000).toFixed(2);
      const eSec = (v.startMs / 1000 + v.dur + 0.15).toFixed(2);
      return `between(t,${sSec},${eSec})`;
    })
    .join('+');

  const inputs = [
    '-i', musicWav,
    ...voTempWavs.flatMap((v) => ['-i', v.path]),
    '-i', pingWav,
    '-i', swellWav,
  ];

  const filterParts = [
    `[0:a]volume='if(${duckRanges},0.14,0.34)':eval=frame[music]`,
    ...voTempWavs.map((v, idx) => `[${idx + 1}:a]adelay=${v.startMs}|${v.startMs},volume=1.05[vo${idx}]`),
    `[7:a]adelay=10200|10200,volume=0.45[p1]`,
    `[7:a]adelay=20700|20700,volume=0.45[p2]`,
    `[7:a]adelay=42200|42200,volume=0.45[p3]`,
    `[8:a]adelay=0|0,volume=0.4[sw1]`,
    `[8:a]adelay=51450|51450,volume=0.4[sw2]`,
    `[music]${voTempWavs.map((_, i) => `[vo${i}]`).join('')}[p1][p2][p3][sw1][sw2]amix=inputs=12:normalize=0,loudnorm=I=-14:TP=-1.0:LRA=9[out]`,
  ].join(';');

  const masterOut = path.join(OUT_DIR, 'hormuz-master-audio.wav');
  run(ffmpegBin, [
    '-y',
    ...inputs,
    '-filter_complex',
    filterParts,
    '-map',
    '[out]',
    '-t',
    '60',
    '-ar',
    '48000',
    '-ac',
    '2',
    masterOut,
  ]);
  console.log(`[GeoStudio] Built 60.0s master audio track -> ${masterOut} (${getDuration(masterOut).toFixed(2)}s)`);
}

function main() {
  fs.mkdirSync(TMP_DIR, { recursive: true });
  try {
    prepareTerrainRasters();
    prepareAudioAssets();
  } finally {
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }
}

main();
