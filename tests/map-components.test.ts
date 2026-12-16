import { describe, expect, it } from 'vitest';
import { Easing } from 'remotion';
import { MAP_SHOWCASE_META } from '../src/compositions/MapShowcase';
import { evaluateCameraKeyframes, evaluateCameraShake } from '../src/geo/camera';
import { MapLabelInput, resolveMapLabels } from '../src/geo/labels';
import {
  buildWorldMapAtlas,
  computeRouteDistanceKm,
  HORMUZ_FEEDER_COORDS,
  sampleGeodesicRoute,
} from '../src/geo/worldData';

describe('Phase 2A: Cinematic Map Component Library', () => {
  it('loads Natural Earth 50m countries (241) and land silhouette with all showcased ISO IDs', () => {
    const atlas = buildWorldMapAtlas('50m', 1920, 1080);
    expect(atlas.countries.length).toBeGreaterThanOrEqual(240);
    expect(atlas.landPath.length).toBeGreaterThan(500);

    const showcasedIds = [
      '528', // Netherlands
      '724', // Spain
      '504', // Morocco
      '818', // Egypt
      '682', // Saudi Arabia
      '887', // Yemen
      '262', // Djibouti
      '512', // Oman
      '356', // India
      '144', // Sri Lanka
      '360', // Indonesia
      '702', // Singapore
    ];
    for (const id of showcasedIds) {
      const country = atlas.countryById.get(id);
      expect(country, `Missing ISO ${id} in 50m atlas`).toBeDefined();
      expect(country?.d.length).toBeGreaterThan(10);
    }
  });

  it('computes finite, deterministic multi-keyframe camera states and harmonic shake', () => {
    const kfs = [
      { frame: 0, focus: [960, 540] as [number, number], zoom: 1.0, rotationDeg: 0 },
      { frame: 100, focus: [1200, 420] as [number, number], zoom: 2.5, rotationDeg: 0.5, easing: Easing.inOut(Easing.cubic) },
    ];

    const start = evaluateCameraKeyframes(-10, kfs);
    expect(start.zoom).toBe(1.0);
    expect(start.focusX).toBe(960);

    const mid = evaluateCameraKeyframes(50, kfs);
    expect(mid.zoom).toBeGreaterThan(1.0);
    expect(mid.zoom).toBeLessThan(2.5);
    expect(Number.isFinite(mid.focusX)).toBe(true);

    const end = evaluateCameraKeyframes(150, kfs);
    expect(end.zoom).toBe(2.5);
    expect(end.focusX).toBe(1200);

    const shakeActive = evaluateCameraShake(25, {
      startFrame: 20,
      durationFrames: 20,
      intensity: 6,
      mode: 'impact',
    });
    expect(Number.isFinite(shakeActive.x)).toBe(true);
    expect(Math.abs(shakeActive.x) + Math.abs(shakeActive.y)).toBeGreaterThan(0);

    const shakeIdle = evaluateCameraShake(50, {
      startFrame: 20,
      durationFrames: 20,
      intensity: 6,
      mode: 'impact',
    });
    expect(shakeIdle).toEqual({ x: 0, y: 0, rotationDeg: 0 });
  });

  it('resolves clustered Red Sea labels without bounding-box overlap', () => {
    const atlas = buildWorldMapAtlas('50m', 1920, 1080);
    const p = (c: [number, number]) => atlas.projectPoint(c) ?? [960, 540];

    const clustered: MapLabelInput[] = [
      { id: 'cairo', text: 'Cairo', x: p([31.24, 30.04])[0], y: p([31.24, 30.04])[1], priority: 7 },
      { id: 'suez', text: 'Suez Canal', x: p([32.3, 31.27])[0], y: p([32.3, 31.27])[1], priority: 10 },
      { id: 'bab', text: 'Bab el-Mandeb', x: p([43.33, 12.58])[0], y: p([43.33, 12.58])[1], priority: 10 },
      { id: 'djibouti', text: 'Djibouti', x: p([43.14, 11.59])[0], y: p([43.14, 11.59])[1], priority: 7 },
    ];

    const placed = resolveMapLabels(clustered, { width: 1920, height: 1080 }, 2.55);
    expect(placed).toHaveLength(clustered.length);

    for (let i = 0; i < placed.length; i++) {
      for (let j = i + 1; j < placed.length; j++) {
        const a = placed[i].box;
        const b = placed[j].box;
        const overlaps = !(
          a.right < b.left ||
          a.left > b.right ||
          a.bottom < b.top ||
          a.top > b.bottom
        );
        expect(overlaps, `${placed[i].id} overlaps ${placed[j].id}`).toBe(false);
      }
    }
  });

  it('computes plausible Hormuz feeder distance and 30-second MapShowcase metadata', () => {
    const hormuzKm = computeRouteDistanceKm(sampleGeodesicRoute(HORMUZ_FEEDER_COORDS, 16));
    expect(hormuzKm).toBeGreaterThan(1500);
    expect(hormuzKm).toBeLessThan(2600);

    expect(MAP_SHOWCASE_META.durationInFrames).toBe(900);
    expect(MAP_SHOWCASE_META.fps).toBe(30);
    expect(MAP_SHOWCASE_META.width).toBe(1920);
    expect(MAP_SHOWCASE_META.height).toBe(1080);
  });
});
