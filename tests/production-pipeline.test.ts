import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { compileProject } from '../src/pipeline/compiler';
import {
  NarrationTrackSchema,
  ProjectMetaSchema,
  SourcesLedgerSchema,
  StoryboardSchema,
} from '../src/pipeline/projectSchema';

const ROOT = process.cwd();

function loadDiskProject(projectId: string) {
  const dir = path.join(ROOT, 'projects', projectId);
  return {
    meta: ProjectMetaSchema.parse(
      JSON.parse(fs.readFileSync(path.join(dir, 'project.json'), 'utf8'))
    ),
    storyboard: StoryboardSchema.parse(
      JSON.parse(fs.readFileSync(path.join(dir, 'storyboard.json'), 'utf8'))
    ),
    narration: NarrationTrackSchema.parse(
      JSON.parse(fs.readFileSync(path.join(dir, 'narration.json'), 'utf8'))
    ),
    sources: SourcesLedgerSchema.parse(
      JSON.parse(fs.readFileSync(path.join(dir, 'sources.json'), 'utf8'))
    ),
  };
}

describe('Phase 5: Reusable Production Pipeline', () => {
  it('compiles both real disk projects (96s Hormuz/Taiwan & 25s Mediterranean) with valid timelines & audio plans', () => {
    const p1 = loadDiskProject('maritime-chokepoints-demo');
    const c1 = compileProject(p1);
    expect(c1.diagnostics.valid).toBe(true);
    expect(c1.manifest.scenes).toHaveLength(7);
    // 11+15+15+15+15+15+12.5 = 98.5s -> 2955 frames - (5*15 + 0[cut]) = 2880 frames (96.0s)
    expect(c1.totalFrames).toBe(2880);
    expect(c1.totalDurationSeconds).toBe(96);
    expect(c1.audioPlan.items.length).toBe(7);
    expect(c1.srt).toContain('00:00:');
    expect(c1.vtt.startsWith('WEBVTT')).toBe(true);

    const p2 = loadDiskProject('mediterranean-brief-demo');
    const c2 = compileProject(p2);
    expect(c2.diagnostics.valid).toBe(true);
    expect(c2.manifest.themeId).toBe('historical-paper');
    expect(c2.totalFrames).toBe(750);
    expect(c2.totalDurationSeconds).toBe(25);
  });

  it('preserves unaffected scene IDs, hashes, and audio timings when editing a single scene', () => {
    const p2 = loadDiskProject('mediterranean-brief-demo');
    const before = compileProject(p2);

    const editedStoryboard = structuredClone(p2.storyboard);
    editedStoryboard.scenes[0].overlays.title = 'Mediterranean Sea Lanes (Edited)';
    const after = compileProject({ ...p2, storyboard: editedStoryboard });

    expect(after.sceneHashes['med-01-opening']).not.toBe(
      before.sceneHashes['med-01-opening']
    );
    expect(after.sceneHashes['med-02-map']).toBe(before.sceneHashes['med-02-map']);
    expect(after.sceneHashes['med-03-closing']).toBe(
      before.sceneHashes['med-03-closing']
    );
    expect(after.sceneStarts).toEqual(before.sceneStarts);
    expect(after.audioPlan.items).toEqual(before.audioPlan.items);
  });

  it('rejects missing assets and incomplete scene payloads with structured diagnostics', () => {
    const p2 = loadDiskProject('mediterranean-brief-demo');
    const broken = structuredClone(p2.storyboard);
    broken.scenes[0].requiredAssets.push('non-existent-raster-xyz');
    broken.scenes[1].geo = undefined;

    const compiled = compileProject({
      ...p2,
      storyboard: broken,
      assetExists: (id) => id !== 'non-existent-raster-xyz',
    });

    expect(compiled.diagnostics.valid).toBe(false);
    expect(compiled.diagnostics.missingAssets).toHaveLength(1);
    expect(compiled.diagnostics.missingAssets[0].assetId).toBe(
      'non-existent-raster-xyz'
    );
    expect(compiled.diagnostics.unsupportedFields.length).toBeGreaterThanOrEqual(1);
  });
});

