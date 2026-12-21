#!/usr/bin/env node
import { mixAudioPlan } from './audio-mix.mjs';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';

const require = createRequire(import.meta.url);

function parseArgs(argv) {
  const positional = [];
  const opts = {
    scale: undefined,
    crf: '18',
    concurrency: '2',
    fps: '30',
    audio: undefined,
    gl: undefined,
    props: undefined,
    frames: undefined,
  };
  for (const arg of argv) {
    if (arg.startsWith('--scale=')) opts.scale = arg.slice('--scale='.length);
    else if (arg.startsWith('--crf=')) opts.crf = arg.slice('--crf='.length);
    else if (arg.startsWith('--concurrency='))
      opts.concurrency = arg.slice('--concurrency='.length);
    else if (arg.startsWith('--fps=')) opts.fps = arg.slice('--fps='.length);
    else if (arg.startsWith('--snapshot='))
      opts.snapshot = arg.slice('--snapshot='.length);
    else if (arg.startsWith('--audio='))
      opts.audio = arg.slice('--audio='.length);
    else if (arg.startsWith('--gl=')) opts.gl = arg.slice('--gl='.length);
    else if (arg.startsWith('--props='))
      opts.props = arg.slice('--props='.length);
    else if (arg.startsWith('--frames='))
      opts.frames = arg.slice('--frames='.length);
    else positional.push(arg);
  }
  return {
    compositionId: positional[0],
    outputPath: positional[1],
    opts,
  };
}

function runOrExit(cmd, args) {
  const res = spawnSync(cmd, args, { stdio: 'inherit', shell: false });
  if (res.error) {
    console.error(`Failed to execute ${cmd}:`, res.error.message);
    throw res.error;
  }
  if (res.status !== 0) {
    throw new Error('Render process failed with status ' + res.status);
  }
}

function detectSequencePattern(dir) {
  const files = fs
    .readdirSync(dir)
    .filter((f) => /\.(jpe?g|png)$/i.test(f))
    .sort();
  if (files.length === 0) {
    throw new Error(`No rendered frame images found in ${dir}`);
  }
  const match = files[0].match(/^(.*?)(\d+)(\.[a-zA-Z0-9]+)$/);
  if (!match) {
    throw new Error(`Unexpected frame filename format: ${files[0]}`);
  }
  const [, prefix, digits, ext] = match;
  return {
    pattern: path.join(dir, `${prefix}%0${digits.length}d${ext}`),
    startNumber: String(Number.parseInt(digits, 10)),
    count: files.length,
  };
}

function main() {
  const { compositionId, outputPath, opts } = parseArgs(process.argv.slice(2));
  if (!compositionId || !outputPath) {
    console.error(
      'Usage: node scripts/render-video.mjs <compositionId> <outputMp4> [--scale=...] [--crf=18] [--concurrency=2] [--fps=30] [--audio=<wavOrM4a>]',
    );
    process.exit(1);
  }

  const outDir = path.dirname(path.resolve(outputPath));
  fs.mkdirSync(outDir, { recursive: true });

  const tmpMix = opts.snapshot
    ? fs.mkdtempSync(path.join(outDir, 'audio-'))
    : null;
  try {
    if (tmpMix) {
      const snapshot = JSON.parse(fs.readFileSync(opts.snapshot, 'utf8'));
      opts.audio = mixAudioPlan(
        snapshot.audioPlan,
        path.join(tmpMix, 'master.wav'),
      );
    }
    render(compositionId, outputPath, outDir, opts);
  } finally {
    if (tmpMix) fs.rmSync(tmpMix, { recursive: true, force: true });
  }
}
function render(compositionId, outputPath, outDir, opts) {
  const darwinMajor =
    process.platform === 'darwin' ? Number(os.release().split('.')[0]) : 99;
  const isLegacyMac = process.platform === 'darwin' && darwinMajor < 24;

  const cli = path.join(
    path.dirname(require.resolve('@remotion/cli/package.json')),
    'remotion-cli.js',
  );
  const ffmpegBin = require('ffmpeg-static');
  const hasAudio = Boolean(opts.audio);
  if (hasAudio && !fs.existsSync(opts.audio))
    throw new Error('Missing master: ' + opts.audio);
  const start = Number(opts.frames?.split('-')[0] ?? 0);
  const audioInput = hasAudio
    ? ['-ss', String(start / Number(opts.fps)), '-i', path.resolve(opts.audio)]
    : [];
  const audioOutput = [
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-af',
    'apad',
    '-c:a',
    'aac',
    '-b:a',
    '192k',
    '-ar',
    '48000',
    '-shortest',
  ];
  const flags = ['scale', 'gl', 'props', 'frames', 'concurrency'].flatMap(
    (k) => (opts[k] ? ['--' + k + '=' + opts[k]] : []),
  );
  if (process.env.REMOTION_BROWSER_EXECUTABLE)
    flags.push(
      '--browser-executable=' + process.env.REMOTION_BROWSER_EXECUTABLE,
    );

  if (!isLegacyMac) {
    const tmp = hasAudio ? fs.mkdtempSync(path.join(outDir, 'mix-')) : null;
    const target = tmp ? path.join(tmp, 'silent.mp4') : outputPath;
    try {
      runOrExit(process.execPath, [
        cli,
        'render',
        compositionId,
        target,
        ...flags,
        '--crf=' + opts.crf,
        ...(tmp ? ['--muted'] : []),
      ]);
      if (tmp)
        runOrExit(ffmpegBin, [
          '-loglevel',
          'error',
          '-y',
          '-i',
          target,
          ...audioInput,
          '-c:v',
          'copy',
          ...audioOutput,
          '-movflags',
          '+faststart',
          outputPath,
        ]);
    } finally {
      if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
    }
    return;
  }

  const tmpFramesDir = path.join(outDir, `frames-${Date.now()}`);
  fs.mkdirSync(tmpFramesDir, { recursive: true });

  try {
    console.log(
      `[GeoStudio] macOS Darwin ${os.release()} detected (<15): rendering frame sequence via Remotion and encoding H.264 MP4 via ffmpeg-static...`,
    );
    runOrExit(process.execPath, [
      cli,
      'render',
      compositionId,
      tmpFramesDir,
      '--sequence',
      '--muted',
      '--image-format=jpeg',
      ...flags,
    ]);

    const { pattern, startNumber, count } = detectSequencePattern(tmpFramesDir);
    console.log(
      `[GeoStudio] Encoding ${count} frames${hasAudio ? ' + synced audio' : ''} -> ${outputPath}`,
    );

    const ffArgs = [
      '-y',
      '-framerate',
      opts.fps,
      '-start_number',
      startNumber,
      '-i',
      pattern,
    ];
    if (hasAudio) {
      ffArgs.push(...audioInput);
    }
    ffArgs.push(
      '-vf',
      'scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      opts.crf,
    );
    if (hasAudio) {
      ffArgs.push(...audioOutput);
    }
    ffArgs.push('-movflags', '+faststart', outputPath);

    runOrExit(ffmpegBin, ffArgs);
    console.log(`[GeoStudio] Rendered ${outputPath}`);
  } finally {
    fs.rmSync(tmpFramesDir, { recursive: true, force: true });
  }
}

main();
