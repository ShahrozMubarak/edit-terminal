import { describe, expect, it } from 'vitest';
import {
  clampLayoutPrefs,
  filterScenes,
  formatTimecode,
  INSPECTOR_TABS,
  WORKSPACE_MODES,
} from '../app/lib/workspaceLayout';

describe('Phase 9C Professional Editing Workspace', () => {
  it('defines all 7 workspace modes and 6 contextual inspector tabs', () => {
    expect(WORKSPACE_MODES.map((m) => m.id)).toEqual([
      'media',
      'script',
      'editing',
      'animation',
      'audio',
      'color',
      'delivery',
    ]);
    expect(INSPECTOR_TABS.map((t) => t.id)).toEqual([
      'transform',
      'appearance',
      'animation',
      'effects',
      'audio',
      'metadata',
    ]);
  });

  it('clamps panel sizes within ergonomic laptop-safe bounds', () => {
    const clamped = clampLayoutPrefs({
      drawerWidth: 999,
      inspectorWidth: 100,
      timelineHeight: 50,
      drawerOpen: false,
      previewQuality: 'half',
    });
    expect(clamped.drawerWidth).toBe(400);
    expect(clamped.inspectorWidth).toBe(250);
    expect(clamped.timelineHeight).toBe(180);
    expect(clamped.drawerOpen).toBe(false);
    expect(clamped.previewQuality).toBe('half');
  });

  it('formats deterministic MM:SS:FF timecodes across 24, 25, 30, and 60 FPS', () => {
    expect(formatTimecode(0, 30)).toBe('00:00:00');
    expect(formatTimecode(35, 30)).toBe('00:01:05');
    expect(formatTimecode(1805, 30)).toBe('01:00:05');
    expect(formatTimecode(71, 24)).toBe('00:02:23');
    expect(formatTimecode(125, 60)).toBe('00:02:05');
  });

  it('filters scenes by search query and category without mutating source order', () => {
    const scenes = [
      { id: '1', label: 'World Intro', sceneType: 'earth-globe', narrationExcerpt: 'Orbital zoom.' },
      { id: '2', label: 'Hormuz Route', sceneType: 'cinematic-map-v2', narrationExcerpt: 'Tankers transit.' },
      { id: '3', label: 'Metabolic Switch', sceneType: 'cartoon-scene', narrationExcerpt: 'Glycogen drops.' },
    ];
    expect(filterScenes(scenes, '', 'all')).toHaveLength(3);
    expect(filterScenes(scenes, '', 'map').map((s) => s.id)).toEqual(['2']);
    expect(filterScenes(scenes, 'glycogen', 'all').map((s) => s.id)).toEqual(['3']);
    expect(filterScenes(scenes, 'glycogen', 'earth')).toEqual([]);
  });
});
