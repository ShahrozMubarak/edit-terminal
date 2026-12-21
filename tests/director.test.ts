import { expect, it } from 'vitest';
import { buildRenderArgs } from '../server/render-queue.mjs';
import { getSceneCategory } from '../app/lib/workspaceLayout';
import { compileLiveProject } from '../app/lib/liveCompiler';
import meta from '../projects/hormuz-60/project.json';
import storyboard from '../projects/hormuz-60/storyboard.json';
import narration from '../projects/hormuz-60/narration.json';
import sources from '../projects/hormuz-60/sources.json';

it('uses the snapshot mix and exact frame range for scene exports', () => {
  const { args } = buildRenderArgs({
    rootDir: '.',
    renderScript: 'render',
    npxCmd: 'npx',
    job: {
      projectId: 'film',
      profile: 'scene-720p',
      sceneId: 'b',
      snapshotPath: 'job.json',
      propsSnapshotPath: 'props.json',
      outputPath: 'test.mp4',
    },
    snap: {
      manifest: {
        fps: 24,
        scenes: [
          { id: 'a', durationInFrames: 60 },
          { id: 'b', durationInFrames: 48 },
        ],
      },
      sceneStarts: [0, 55],
      audioPlan: { items: [{}] },
    },
  });
  expect(args).toEqual(
    expect.arrayContaining([
      '--fps=24',
      '--frames=55-102',
      '--snapshot=job.json',
    ]),
  );
});
it('opens the 60-second film in the browser compiler with its ledger', () => {
  const { bundle, error } = compileLiveProject({
    meta,
    storyboard,
    narration,
    sources,
  });
  expect(error).toBeNull();
  expect(bundle?.totalFrames).toBe(1800);
  expect(bundle?.sceneStarts).toEqual([0, 300, 615, 945, 1260, 1545]);
  expect(bundle?.diagnostics.valid).toBe(true);
  expect(bundle?.diagnostics.unresolvedFacts).toEqual([]);
  expect(getSceneCategory(storyboard.scenes[0].sceneType)).toBe('cinema');
});
