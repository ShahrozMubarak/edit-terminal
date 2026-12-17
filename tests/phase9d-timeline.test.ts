import { describe, expect, it } from 'vitest';
import {
  framesToSeconds,
  pasteScenesAfter,
  reorderScenes,
  rippleDeleteScenes,
  secondsToFrames,
  snapFrame,
  splitSceneAtPlayhead,
  trimSceneFrames,
  type EditableSceneLike,
} from '../app/lib/timelineOps';
import { compileProject } from '../src/pipeline/compiler';

function makeScenes(): EditableSceneLike[] {
  return [
    {
      id: 's1',
      label: 'Opening',
      durationSeconds: 6,
      sceneType: 'graphics-scene',
      locked: false,
      narrationExcerpt: 'Scene one spoken text here.',
      overlays: { title: 'One', citation: 'Src', accent: 'gold', showSubtitles: true },
    },
    {
      id: 's2',
      label: 'Protected Map',
      durationSeconds: 8,
      sceneType: 'cinematic-map-v2',
      locked: true,
      narrationExcerpt: 'Scene two spoken text here.',
      overlays: { title: 'Two', citation: 'Src', accent: 'gold', showSubtitles: true },
    },
    {
      id: 's3',
      label: 'Cartoon Beat',
      durationSeconds: 5,
      sceneType: 'cartoon-scene',
      locked: false,
      narrationExcerpt: 'Scene three spoken text here.',
      overlays: { title: 'Three', citation: 'Src', accent: 'conflict', showSubtitles: true },
    },
  ];
}

describe('Phase 9D Advanced Multi-Track Timeline', () => {
  it('converts cleanly between seconds and integer frames', () => {
    expect(secondsToFrames(6.5, 30)).toBe(195);
    expect(framesToSeconds(195, 30)).toBe(6.5);
    expect(snapFrame(153, [0, 150, 300], 6)).toBe(150);
    expect(snapFrame(170, [0, 150, 300], 6)).toBe(170);
  });

  it('splits at exact playhead frame and protects locked scenes', () => {
    const scenes = makeScenes();
    const starts = [0, 180, 420];
    // Split scene 1 at frame 60 (2s of 6s -> 2s + 4s)
    const split1 = splitSceneAtPlayhead(scenes, starts, 60, 30, 0);
    expect(split1.error).toBeNull();
    expect(split1.scenes).toHaveLength(4);
    expect(split1.scenes[0].durationSeconds).toBe(2);
    expect(split1.scenes[1].durationSeconds).toBe(4);

    // Reject locked scene 2
    const splitLocked = splitSceneAtPlayhead(scenes, starts, 240, 30, 1);
    expect(splitLocked.error).toMatch(/locked/i);
    expect(splitLocked.scenes).toHaveLength(3);
  });

  it('supports drag reorder, integer trim, copy/paste, and locked-safe ripple delete', () => {
    const scenes = makeScenes();

    // Reorder s1 -> index 2
    const reordered = reorderScenes(scenes, 0, 2);
    expect(reordered.map((s) => s.id)).toEqual(['s2', 's3', 's1']);

    // Trim unlocked s1 to 270 frames (9s)
    const trimmed = trimSceneFrames(scenes, 0, 270, 30);
    expect(trimmed.error).toBeNull();
    expect(trimmed.scenes[0].durationSeconds).toBe(9);
    expect(trimSceneFrames(scenes, 1, 300, 30).error).toMatch(/locked/i);

    // Paste copy of s3 after s1
    const pasted = pasteScenesAfter(scenes, [scenes[2]], 0);
    expect(pasted).toHaveLength(4);
    expect(pasted[1].label).toBe('Cartoon Beat (Copy)');
    expect(pasted[1].locked).toBe(false);

    // Ripple delete [0, 1, 2]: s2 stays because locked, unlocked 0 & 2 delete cleanly
    const rip = rippleDeleteScenes(scenes, [0, 1, 2]);
    expect(rip.deletedCount).toBe(2);
    expect(rip.skippedLocked).toBe(1);
    expect(rip.scenes.map((s) => s.id)).toEqual(['s2']);
  });

  it('prevents crossfade caption overlaps in compileProject', () => {
    const bundle = compileProject({
      meta: {
        schemaVersion: '1.0.0',
        projectId: 'crossfade-cap-test',
        title: 'Crossfade Caption Test',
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
            id: 'a',
            label: 'Scene A',
            durationSeconds: 5,
            narrationExcerpt: 'First sentence during fade out.',
            visualInstructions: 'A',
            sceneType: 'graphics-scene',
            locked: false,
            audioDelayFrames: 8,
            audioSourceOffsetSeconds: 0,
            sfxDelayFrames: 0,
            overlays: { title: 'A', citation: 'S', accent: 'gold', showSubtitles: true },
            requiredAssets: ['geostudio-theme-tokens'],
            sourceIds: [],
            transitionOut: { type: 'fade', durationInFrames: 15 },
          },
          {
            id: 'b',
            label: 'Scene B',
            durationSeconds: 5,
            narrationExcerpt: 'Second sentence after fade in.',
            visualInstructions: 'B',
            sceneType: 'graphics-scene',
            locked: false,
            audioDelayFrames: 8,
            audioSourceOffsetSeconds: 0,
            sfxDelayFrames: 0,
            overlays: { title: 'B', citation: 'S', accent: 'gold', showSubtitles: true },
            requiredAssets: ['geostudio-theme-tokens'],
            sourceIds: [],
          },
        ],
      },
      narration: {
        schemaVersion: '1.0.0',
        voiceType: 'none',
        voiceNotes: '',
        musicGain: 0.18,
        musicDuckGain: 0.08,
        timingSource: 'manual',
        cues: [],
      },
      sources: { schemaVersion: '1.0.0', records: [] },
    });

    expect(bundle.captions).toHaveLength(2);
    expect(bundle.captions[0].endSeconds).toBeLessThanOrEqual(bundle.captions[1].startSeconds);
  });
});
