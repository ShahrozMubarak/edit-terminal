#!/usr/bin/env node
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
    else if (arg.startsWith('--concurrency=')) opts.concurrency = arg.slice('--concurrency='.length);
    else if (arg.startsWith('--fps=')) opts.fps = arg.slice('--fps='.length);
    else if (arg.startsWith('--audio=')) opts.audio = arg.slice('--audio='.length);
    else if (arg.startsWith('--gl=')) opts.gl = arg.slice('--gl='.length);
    else if (arg.startsWith('--props=')) opts.props = arg.slice('--props='.length);
    else if (arg.startsWith('--frames=')) opts.frames = arg.slice('--frames='.length);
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
    process.exit(1);
  }
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function detectSequencePattern(dir) {
  const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort();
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
      'Usage: node scripts/render-video.mjs <compositionId> <outputMp4> [--scale=...] [--crf=18] [--concurrency=2] [--fps=30] [--audio=<wavOrM4a>]'
    );
    process.exit(1);
  }

  const outDir = path.dirname(path.resolve(outputPath));
  fs.mkdirSync(outDir, { recursive: true });

  const darwinMajor =
    process.platform === 'darwin' ? Number(os.release().split('.')[0]) : 99;
  const isLegacyMac = process.platform === 'darwin' && darwinMajor < 24;

  const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

  if (!isLegacyMac) {
    const args = [
      'remotion',
      'render',
      compositionId,
      outputPath,
      `--concurrency=${opts.concurrency}`,
      `--crf=${opts.crf}`,
    ];
    if (opts.scale) args.push(`--scale=${opts.scale}`);
    if (opts.gl) args.push(`--gl=${opts.gl}`);
    if (opts.props) args.push(`--props=${path.resolve(opts.props)}`);
    if (opts.frames) args.push(`--frames=${opts.frames}`);
    runOrExit(npxCmd, args);
    return;
  }

  const ffmpegBin = require('ffmpeg-static');
  if (!ffmpegBin) {
    console.error('ffmpeg-static binary unavailable on this platform.');
    process.exit(1);
  }

  const hasAudio = Boolean(opts.audio && fs.existsSync(path.resolve(opts.audio)));
  if (opts.audio && !hasAudio) {
    console.error(`Audio track not found: ${opts.audio}`);
    process.exit(1);
  }

  const tmpFramesDir = path.join(outDir, `frames-${Date.now()}`);
  fs.mkdirSync(tmpFramesDir, { recursive: true });

  try {
    console.log(
      `[GeoStudio] macOS Darwin ${os.release()} detected (<15): rendering frame sequence via Remotion and encoding H.264 MP4 via ffmpeg-static...`
    );
    const seqArgs = [
      'remotion',
      'render',
      compositionId,
      tmpFramesDir,
      '--sequence',
      '--muted',
      '--image-format=jpeg',
      `--concurrency=${opts.concurrency}`,
    ];
    if (opts.scale) seqArgs.push(`--scale=${opts.scale}`);
    if (opts.gl) seqArgs.push(`--gl=${opts.gl}`);
    if (opts.props) seqArgs.push(`--props=${path.resolve(opts.props)}`);
    if (opts.frames) seqArgs.push(`--frames=${opts.frames}`);
    runOrExit(npxCmd, seqArgs);

    const { pattern, startNumber, count } = detectSequencePattern(tmpFramesDir);
    console.log(
      `[GeoStudio] Encoding ${count} frames${hasAudio ? ' + synced audio' : ''} -> ${outputPath}`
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
      ffArgs.push('-i', path.resolve(opts.audio));
    }
    ffArgs.push(
      '-vf',
      'scale=trunc(iw/2)*2:trunc(ih/2)*2',
      '-c:v',
      'libx264',
      '-pix_fmt',
      'yuv420p',
      '-crf',
      opts.crf
    );
    if (hasAudio) {
      ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
    }
    ffArgs.push('-movflags', '+faststart', outputPath);

    runOrExit(ffmpegBin, ffArgs);
    console.log(`[GeoStudio] Rendered ${outputPath}`);
  } finally {
    fs.rmSync(tmpFramesDir, { recursive: true, force: true });
  }
}

main();
