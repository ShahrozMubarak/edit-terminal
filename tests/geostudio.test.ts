import { describe, expect, it } from 'vitest';
import {
  buildProjectedWorldMap,
  computeRouteDistanceKm,
  HIGHLIGHTED_COUNTRIES,
  loadWorldCountries,
  MARITIME_ROUTE_COORDS,
  MARITIME_WAYPOINTS,
  sampleGeodesicRoute,
} from '../src/geo/worldData';
import { BRAND, DEMO_VIDEO } from '../src/theme/brand';

describe('GeoStudio environment & GIS integrity', () => {
  it('loads offline Natural Earth world-atlas with all highlighted ISO IDs', () => {
    const world = loadWorldCountries();
    expect(world.features.length).toBeGreaterThan(150);

    const ids = new Set(world.features.map((f) => String(f.id ?? '')));
    for (const id of [
      ...HIGHLIGHTED_COUNTRIES.hubIds,
      ...HIGHLIGHTED_COUNTRIES.chokepointIds,
    ]) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it('generates valid geodesic maritime route and plausible corridor distance', () => {
    const coords = sampleGeodesicRoute(MARITIME_ROUTE_COORDS, 16);
    expect(coords.length).toBeGreaterThan(100);
    for (const [lon, lat] of coords) {
      expect(Number.isFinite(lon)).toBe(true);
      expect(Number.isFinite(lat)).toBe(true);
    }

    const distanceKm = computeRouteDistanceKm(coords);
    expect(distanceKm).toBeGreaterThan(14000);
    expect(distanceKm).toBeLessThan(24000);

    const projected = buildProjectedWorldMap(1920, 1080);
    expect(projected.routePath.length).toBeGreaterThan(100);
    expect(projected.waypoints.length).toBe(MARITIME_WAYPOINTS.length);
  });

  it('enforces the exact centralized GeoStudio brand hex tokens', () => {
    expect(BRAND.colors.background).toBe('#081423');
    expect(BRAND.colors.secondaryBackground).toBe('#101F33');
    expect(BRAND.colors.land).toBe('#34495E');
    expect(BRAND.colors.primaryText).toBe('#F1F5F9');
    expect(BRAND.colors.goldAccent).toBe('#E5B75B');
    expect(BRAND.colors.conflictAccent).toBe('#C85C5C');
  });

  it('computes exact 15s (450 frames @ 30 FPS) TransitionSeries total duration', () => {
    const { overviewFrames, corridorFrames, briefingFrames, transitionFrames } =
      DEMO_VIDEO.scenes;
    const computedTotal =
      overviewFrames + corridorFrames + briefingFrames - transitionFrames * 2;
    expect(computedTotal).toBe(450);
    expect(DEMO_VIDEO.totalFrames).toBe(450);
    expect(DEMO_VIDEO.fps).toBe(30);
    expect(DEMO_VIDEO.width).toBe(1920);
    expect(DEMO_VIDEO.height).toBe(1080);
  });
});
