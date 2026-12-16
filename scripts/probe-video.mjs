#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const target = process.argv[2];

if (!target) {
  console.error('Usage: node scripts/probe-video.mjs <videoPath>');
  process.exit(1);
}

const ffprobeBin = require('ffprobe-static').path;
const resolved = path.resolve(target);

const stdout = execFileSync(
  ffprobeBin,
  [
    '-v',
    'error',
    '-show_entries',
    'format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,pix_fmt,sample_rate,channels',
    '-of',
    'json',
    resolved,
  ],
  { encoding: 'utf8' }
);

console.log(stdout.trim());
