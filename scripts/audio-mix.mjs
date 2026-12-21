import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ffmpegPath from 'ffmpeg-static';
const ROOT = process.cwd();
function resolveMediaPath(relPath) {
  if (
    !relPath ||
    path.isAbsolute(relPath) ||
    relPath.split(/[\\/]/).includes('..')
  )
    return null;
  const pub = path.join(ROOT, 'public', relPath);
  if (fs.existsSync(pub)) return pub;
  const direct = path.join(ROOT, relPath);
  if (fs.existsSync(direct)) return direct;
  return null;
}

/**
 * Builds one FFmpeg master WAV mix from audio-plan.json for full and scene exports
 */
export function mixAudioPlan(audioPlan, outWav) {
  const validItems = audioPlan.items
    .map((item) => ({ ...item, absPath: resolveMediaPath(item.path) }))
    .filter((item) => item.absPath);

  if (validItems.length !== audioPlan.items.length) {
    throw new Error(
      'Missing audio: ' +
        audioPlan.items
          .filter((i) => !resolveMediaPath(i.path))
          .map((i) => i.path)
          .join(', '),
    );
  }
  if (validItems.length === 0) return null;

  fs.mkdirSync(path.dirname(outWav), { recursive: true });

  const args = ['-y'];
  const filterParts = [];
  const mixInputs = [];

  validItems.forEach((item, idx) => {
    args.push('-i', item.absPath);
    const delayMs = Math.round(item.startSeconds * 1000);
    const label = `a${idx}`;
    const filters = [
      `atrim=start=${item.sourceOffsetSeconds}:duration=${item.durationSeconds}`,
      'asetpts=PTS-STARTPTS',
      `volume=${item.gain}`,
      ...(item.fadeInSeconds ? ['afade=t=in:d=' + item.fadeInSeconds] : []),
      ...(item.fadeOutSeconds
        ? [
            'afade=t=out:st=' +
              Math.max(0, item.durationSeconds - item.fadeOutSeconds) +
              ':d=' +
              item.fadeOutSeconds,
          ]
        : []),
      'aformat=sample_rates=48000:channel_layouts=stereo',
      `adelay=${delayMs}|${delayMs}`,
    ];
    filterParts.push(`[${idx}:a]${filters.join(',')}[${label}]`);
    mixInputs.push(`[${label}]`);
  });

  filterParts.push(
    `${mixInputs.join('')}amix=inputs=${mixInputs.length}:duration=longest:normalize=0,alimiter=limit=0.87:level=false,apad=whole_dur=${audioPlan.totalDurationSeconds}[outa]`,
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[outa]',
    '-t',
    String(audioPlan.totalDurationSeconds),
    '-ar',
    '48000',
    '-ac',
    '2',
    outWav,
  );

  execFileSync(ffmpegPath, args, { stdio: 'pipe' });
  return outWav;
}
