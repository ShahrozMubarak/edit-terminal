import { describe, expect, it } from 'vitest';
import {
  CINEMATIC_EASINGS,
  interpolateCinematic,
} from '../src/components/camera/CinematicRig';
import { SUPPORTED_FLAGS } from '../src/components/symbols/AnimatedFlag';
import { DOCUMENTARY_TRANSITIONS } from '../src/components/transitions/DocumentaryTransitions';
import { CAMERA_DEPTH_SHOWCASE_META } from '../src/compositions/showcases/CameraDepthShowcase';
import { CHARACTER_SHOWCASE_META } from '../src/compositions/showcases/CharacterShowcase';
import { CHARTS_TIMELINES_SHOWCASE_META } from '../src/compositions/showcases/ChartsTimelinesShowcase';
import { FLAGS_SYMBOLS_SHOWCASE_META } from '../src/compositions/showcases/FlagsSymbolsShowcase';
import { MAP_CAMERA_SHOWCASE_META } from '../src/compositions/showcases/MapCameraShowcase';
import { MAP_ROUTES_LABELS_SHOWCASE_META } from '../src/compositions/showcases/MapRoutesLabelsShowcase';
import { TITLES_LOWER_THIRDS_SHOWCASE_META } from '../src/compositions/showcases/TitlesLowerThirdsShowcase';
import {
  TRANSITION_SCENES,
  TRANSITIONS_SHOWCASE_META,
} from '../src/compositions/showcases/TransitionsShowcase';

describe('Phase 2B: Documentary Component Library & Showcases', () => {
  it('exposes all supported waving flag codes for corridor states', () => {
    expect(SUPPORTED_FLAGS.length).toBeGreaterThanOrEqual(9);
    for (const code of ['NL', 'EG', 'IN', 'ID', 'SG', 'EU'] as const) {
      expect(SUPPORTED_FLAGS).toContain(code);
    }
  });

  it('evaluates cinematic easing interpolation cleanly and clamps bounds', () => {
    expect(Object.keys(CINEMATIC_EASINGS)).toEqual([
      'editorialSettle',
      'cameraGlide',
      'routeDraw',
      'dramaticPush',
    ]);
    expect(interpolateCinematic(-10, [0, 100], [10, 110], 'editorialSettle')).toBe(10);
    expect(interpolateCinematic(150, [0, 100], [10, 110], 'cameraGlide')).toBe(110);
    const mid = interpolateCinematic(50, [0, 100], [0, 100], 'dramaticPush');
    expect(mid).toBeGreaterThan(50);
    expect(mid).toBeLessThan(100);
  });

  it('verifies custom and built-in documentary transition presentations', () => {
    const customSlate = DOCUMENTARY_TRANSITIONS.slateWipe('#E5B75B');
    expect(customSlate.props.accentColor).toBe('#E5B75B');
    expect(typeof customSlate.component).toBe('function');

    const total =
      TRANSITION_SCENES.reduce((acc, s) => acc + s.duration, 0) -
      (TRANSITION_SCENES.length - 1) * 18;
    expect(total).toBe(TRANSITIONS_SHOWCASE_META.durationInFrames);
  });

  it('registers all 8 individual Studio showcases at 1920x1080 30 FPS', () => {
    const metas = [
      MAP_CAMERA_SHOWCASE_META,
      MAP_ROUTES_LABELS_SHOWCASE_META,
      CHARACTER_SHOWCASE_META,
      FLAGS_SYMBOLS_SHOWCASE_META,
      TITLES_LOWER_THIRDS_SHOWCASE_META,
      CHARTS_TIMELINES_SHOWCASE_META,
      TRANSITIONS_SHOWCASE_META,
      CAMERA_DEPTH_SHOWCASE_META,
    ];
    for (const m of metas) {
      expect(m.width).toBe(1920);
      expect(m.height).toBe(1080);
      expect(m.fps).toBe(30);
      expect(m.durationInFrames).toBeGreaterThanOrEqual(240);
    }
  });
});
