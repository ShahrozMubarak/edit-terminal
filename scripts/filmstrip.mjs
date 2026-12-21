import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import ffmpeg from 'ffmpeg-static';

/** Sample the middle of each shot from the completed movie, without loading it into memory. */
export function filmstrip(movie, bundle) {
  if (!fs.existsSync(movie))
    throw new Error('Render the episode before generating thumbnails.');
  const { manifest, sceneStarts, revision } = bundle;
  const frames = manifest.scenes.map((scene, i) => {
    const frame = sceneStarts[i] + Math.floor(scene.durationInFrames / 2);
    const bytes = execFileSync(ffmpeg, [
      '-loglevel',
      'error',
      '-ss',
      String(frame / manifest.fps),
      '-i',
      movie,
      '-frames:v',
      '1',
      '-vf',
      'scale=240:136:force_original_aspect_ratio=decrease,pad=240:136:(ow-iw)/2:(oh-ih)/2',
      '-c:v',
      'mjpeg',
      '-q:v',
      '4',
      '-f',
      'image2pipe',
      'pipe:1',
    ]);
    if (!bytes.length) throw new Error('No thumbnail for ' + scene.id);
    return [scene.id, 'data:image/jpeg;base64,' + bytes.toString('base64')];
  });
  return { revision, images: Object.fromEntries(frames) };
}
