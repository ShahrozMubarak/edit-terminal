import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { once } from 'node:events';
import { createScene, fps, frames } from './scene.mjs';

const [palette = 'cobalt', mode = 'full'] = process.argv.slice(2);
if (!['full', 'preview', 'stills'].includes(mode)) throw Error('Use full, preview or stills.');
const { render, width, height } = createScene(palette, mode === 'preview' ? 540 : 1080);
const root = fileURLToPath(new URL('.', import.meta.url));
const output = root + 'out/' + palette;
mkdirSync(output, { recursive: true });
if (mode === 'stills') {
  for (const f of [
    37, 89, 95, 129, 165, 193, 199, 247, 278, 295, 307, 353, 376, 406, 428, 447, 453, 471, 481, 571,
  ]) {
    writeFileSync(output + '/' + f + '.png', render(f).toBuffer('image/png'));
  }
} else {
  const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
  const score = spawnSync(python, [root + 'score.py'], { cwd: output, stdio: 'inherit' });
  if (score.error || score.status !== 0)
    throw score.error || Error('Score synthesis failed. Install requirements.txt.');
  const file = mode === 'preview' ? 'preview.mp4' : 'Shary-Velocity-' + palette + '.mp4';
  const child = spawn(
    'ffmpeg',
    [
      '-y',
      '-loglevel',
      'error',
      '-f',
      'rawvideo',
      '-video_size',
      width + 'x' + height,
      '-framerate',
      String(fps),
      '-pix_fmt',
      'rgba',
      '-i',
      'pipe:0',
      '-i',
      'score.wav',
      '-vf',
      'scale=out_color_matrix=bt709,format=yuv420p,noise=c0s=6:c0f=t+u:c0_seed=50',
      '-color_primaries',
      'bt709',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-af',
      'volume=-4.6dB',
      '-c:v',
      'libx264',
      '-threads',
      '5',
      '-preset',
      'veryfast',
      '-crf',
      '16',
      '-movflags',
      '+faststart',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-ar',
      '48000',
      file,
    ],
    { cwd: output, stdio: ['pipe', 'inherit', 'inherit'] },
  );
  function* pictures() {
    for (let f = 0; f < frames; f++) {
      if (f % 60 === 0) console.log('Frame', f, 'of', frames);
      // Copy before the next draw reuses the backing canvas.
      yield Buffer.from(render(f).data());
    }
  }
  const [[code]] = await Promise.all([
    once(child, 'close'),
    pipeline(Readable.from(pictures()), child.stdin),
  ]);
  if (code !== 0) throw Error('FFmpeg exited with ' + code);
  console.log(output + '/' + file);
}
