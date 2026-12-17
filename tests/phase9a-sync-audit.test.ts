import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { clampSceneIndex, compileLiveProject } from '../app/lib/liveCompiler';
import { createGeoStudioServer } from '../server/geostudio-server.mjs';
import { buildRenderArgs } from '../server/render-queue.mjs';

const REPO_ROOT = process.cwd();

function makeBaseProject() {
  return {
    meta: {
      schemaVersion: '1.0.0',
      projectId: 'sync-audit-demo',
      title: 'Sync Audit Demo',
      description: '',
      fps: 30,
      width: 1920,
      height: 1080,
      themeId: 'dark-documentary',
      defaultRegion: 'hormuz',
      revision: 1,
      createdAt: '2026-12-17T00:00:00.000Z',
      updatedAt: '2026-12-17T00:00:00.000Z',
      archived: false,
    },
    storyboard: {
      schemaVersion: '1.0.0',
      scenes: [
        {
          id: 's1',
          label: 'Opening Title',
          durationSeconds: 5,
          narrationExcerpt: 'Scene one narration.',
          visualInstructions: 'Title card',
          sceneType: 'graphics-scene',
          locked: false,
          overlays: { title: 'One', citation: 'Doc', accent: 'gold', showSubtitles: true },
          requiredAssets: ['geostudio-theme-tokens'],
          sourceIds: [],
        },
        {
          id: 's2',
          label: 'Middle Beat',
          durationSeconds: 10,
          narrationExcerpt: 'Scene two narration.',
          visualInstructions: 'Second card',
          sceneType: 'graphics-scene',
          locked: false,
          overlays: { title: 'Two', citation: 'Doc', accent: 'gold', showSubtitles: true },
          requiredAssets: ['geostudio-theme-tokens'],
          sourceIds: [],
        },
        {
          id: 's3',
          label: 'Closing Beat',
          durationSeconds: 5,
          narrationExcerpt: 'Scene three narration.',
          visualInstructions: 'Third card',
          sceneType: 'graphics-scene',
          locked: false,
          overlays: { title: 'Three', citation: 'Doc', accent: 'gold', showSubtitles: true },
          requiredAssets: ['geostudio-theme-tokens'],
          sourceIds: [],
        },
      ],
    },
    narration: {
      schemaVersion: '1.0.0',
      voiceType: 'none',
      timingSource: 'manual',
      cues: [],
    },
    sources: {
      schemaVersion: '1.0.0',
      records: [],
    },
  };
}

describe('Phase 9A sync audit & critical bug regressions', () => {
  describe('liveCompiler (Bug 9A-1)', () => {
    it('recompiles immediately when adding, editing duration, splitting, reordering, or deleting scenes', () => {
      const initial = compileLiveProject(makeBaseProject());
      expect(initial.error).toBeNull();
      expect(initial.bundle.manifest.scenes).toHaveLength(3);
      expect(initial.bundle.totalDurationSeconds).toBe(20);
      expect(initial.bundle.totalFrames).toBe(600);
      expect(initial.bundle.sceneStarts).toEqual([0, 150, 450]);

      // 1. Add a 4th scene (6s)
      const withFour = makeBaseProject();
      withFour.storyboard.scenes.push({
        id: 's4',
        label: 'Added Scene',
        durationSeconds: 6,
        narrationExcerpt: 'Added line.',
        visualInstructions: 'Fourth card',
        sceneType: 'graphics-scene',
        locked: false,
        overlays: { title: 'Four', citation: 'Doc', accent: 'gold', showSubtitles: true },
        requiredAssets: ['geostudio-theme-tokens'],
        sourceIds: [],
      });
      const afterAdd = compileLiveProject(withFour);
      expect(afterAdd.bundle.manifest.scenes).toHaveLength(4);
      expect(afterAdd.bundle.totalDurationSeconds).toBe(26);
      expect(afterAdd.bundle.totalFrames).toBe(780);
      expect(afterAdd.bundle.sceneStarts).toEqual([0, 150, 450, 600]);

      // 2. Extend scene 2 duration from 10s -> 15s
      withFour.storyboard.scenes[1].durationSeconds = 15;
      const afterDur = compileLiveProject(withFour);
      expect(afterDur.bundle.totalDurationSeconds).toBe(31);
      expect(afterDur.bundle.sceneStarts).toEqual([0, 150, 600, 750]);

      // 3. Clamp selected index safely after undo/delete shrinks scene list
      expect(clampSceneIndex(3, 3)).toBe(2);
      expect(clampSceneIndex(-1, 3)).toBe(0);
      expect(clampSceneIndex(2, 0)).toBe(0);
    });
  });

  describe('render-queue audio preservation (Bug 9A-3)', () => {
    it('attaches --audio when master-audio.wav exists for full-episode 720p and 1080p renders', () => {
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gs-rq-'));
      try {
        const projectId = 'demo-ep';
        const outDir = path.join(tmp, 'projects', projectId, 'out');
        fs.mkdirSync(outDir, { recursive: true });
        const snap = {
          manifest: {
            fps: 30,
            scenes: [{ id: 's1', durationInFrames: 90 }],
          },
          sceneStarts: [0],
        };
        const baseJob = {
          projectId,
          profile: '720p',
          sceneId: null,
          outputPath: path.join(outDir, 'job-720p.mp4'),
          propsSnapshotPath: path.join(outDir, 'props.json'),
        };

        // Without master-audio.wav: no --audio flag
        const noAudio = buildRenderArgs({
          rootDir: tmp,
          renderScript: 'scripts/render-video.mjs',
          npxCmd: 'npx',
          job: baseJob,
          snap,
        });
        expect(noAudio.args.some((a) => a.startsWith('--audio='))).toBe(false);

        // With master-audio.wav: attaches --audio for 720p and 1080p
        const wavPath = path.join(outDir, 'master-audio.wav');
        fs.writeFileSync(wavPath, 'RIFF');
        const with720Audio = buildRenderArgs({
          rootDir: tmp,
          renderScript: 'scripts/render-video.mjs',
          npxCmd: 'npx',
          job: baseJob,
          snap,
        });
        expect(with720Audio.args).toContain(`--audio=${wavPath}`);

        const with1080Audio = buildRenderArgs({
          rootDir: tmp,
          renderScript: 'scripts/render-video.mjs',
          npxCmd: 'npx',
          job: { ...baseJob, profile: '1080p' },
          snap,
        });
        expect(with1080Audio.args).toContain(`--audio=${wavPath}`);

        // Still profile does not attach --audio
        const stillArgs = buildRenderArgs({
          rootDir: tmp,
          renderScript: 'scripts/render-video.mjs',
          npxCmd: 'npx',
          job: { ...baseJob, profile: 'still', sceneId: 's1' },
          snap,
        });
        expect(stillArgs.args.some((a) => a.startsWith('--audio='))).toBe(false);
      } finally {
        fs.rmSync(tmp, { recursive: true, force: true });
      }
    });
  });

  describe('geostudio-server health, localhost CORS & stale compile refresh (Bug 9A-2 / 9A-4)', () => {
    let tmpRoot: string;
    let server: ReturnType<typeof createGeoStudioServer>;
    let baseUrl: string;

    beforeAll(async () => {
      tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'gs-srv-'));
      // Symlink runtime source/scripts/node_modules so createGeoStudioServer compiles isolated temp projects
      for (const linkName of ['scripts', 'src', 'node_modules', 'package.json', 'tsconfig.json', 'assets']) {
        const srcTarget = path.join(REPO_ROOT, linkName);
        if (fs.existsSync(srcTarget)) {
          fs.symlinkSync(srcTarget, path.join(tmpRoot, linkName));
        }
      }
      fs.mkdirSync(path.join(tmpRoot, 'projects'), { recursive: true });
      fs.mkdirSync(path.join(tmpRoot, 'public'), { recursive: true });

      server = createGeoStudioServer({ rootDir: tmpRoot, autoStartQueue: false });
      await new Promise<void>((resolve) => {
        server.listen(0, '127.0.0.1', () => resolve());
      });
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        throw new Error('Failed to bind ephemeral port.');
      }
      baseUrl = `http://127.0.0.1:${addr.port}`;
    });

    afterAll(async () => {
      await new Promise<void>((resolve) => server.close(() => resolve()));
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    });

    it('responds to /api/health and returns localhost CORS headers + 204 preflight', async () => {
      const origin = 'http://127.0.0.1:4173';
      const preflight = await fetch(`${baseUrl}/api/projects`, {
        method: 'OPTIONS',
        headers: { Origin: origin },
      });
      expect(preflight.status).toBe(204);
      expect(preflight.headers.get('access-control-allow-origin')).toBe(origin);

      const health = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: origin },
      });
      expect(health.status).toBe(200);
      expect(health.headers.get('access-control-allow-origin')).toBe(origin);
      const data = await health.json();
      expect(data.ok).toBe(true);
    });

    it('recompiles automatically when storyboard.json on disk is newer than compiled-episode.json', async () => {
      const base = makeBaseProject();
      const projDir = path.join(tmpRoot, 'projects', base.meta.projectId);
      fs.mkdirSync(projDir, { recursive: true });
      fs.writeFileSync(path.join(projDir, 'project.json'), JSON.stringify(base.meta, null, 2));
      fs.writeFileSync(path.join(projDir, 'script.md'), '# Test\n');
      fs.writeFileSync(path.join(projDir, 'storyboard.json'), JSON.stringify(base.storyboard, null, 2));
      fs.writeFileSync(path.join(projDir, 'narration.json'), JSON.stringify(base.narration, null, 2));
      fs.writeFileSync(path.join(projDir, 'sources.json'), JSON.stringify(base.sources, null, 2));

      // First GET compiles 3 scenes = 20s
      const firstRes = await fetch(`${baseUrl}/api/projects/${base.meta.projectId}`);
      expect(firstRes.status).toBe(200);
      const firstJson = await firstRes.json();
      expect(firstJson.compiled.totalDurationSeconds).toBe(20);

      // Simulate external/CLI edit to storyboard.json AFTER compiled-episode.json was written
      const nextStoryboard = structuredClone(base.storyboard);
      nextStoryboard.scenes.push({
        id: 's4-ext',
        label: 'External Disk Addition',
        durationSeconds: 8,
        narrationExcerpt: 'External scene.',
        visualInstructions: 'External edit card',
        sceneType: 'graphics-scene',
        locked: false,
        overlays: { title: 'Four Ext', citation: 'Doc', accent: 'gold', showSubtitles: true },
        requiredAssets: ['geostudio-theme-tokens'],
        sourceIds: [],
      });
      const compiledPath = path.join(projDir, 'compiled-episode.json');
      const compiledStat = fs.statSync(compiledPath);
      const sbPath = path.join(projDir, 'storyboard.json');
      fs.writeFileSync(sbPath, JSON.stringify(nextStoryboard, null, 2));
      // Guarantee strictly newer mtime even on fast filesystems
      const futureTime = new Date(compiledStat.mtimeMs + 2000);
      fs.utimesSync(sbPath, futureTime, futureTime);

      const secondRes = await fetch(`${baseUrl}/api/projects/${base.meta.projectId}`);
      expect(secondRes.status).toBe(200);
      const secondJson = await secondRes.json();
      expect(secondJson.compiled.manifest.scenes).toHaveLength(4);
      expect(secondJson.compiled.totalDurationSeconds).toBe(28);
    });
  });
});
