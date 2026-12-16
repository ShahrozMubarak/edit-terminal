import { geoInterpolate } from 'd3-geo';
import type {
  Feature,
  FeatureCollection,
  Geometry,
  MultiPolygon,
  Polygon,
} from 'geojson';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import countries50m from 'world-atlas/countries-50m.json';
import countries110m from 'world-atlas/countries-110m.json';
import land50m from 'world-atlas/land-50m.json';
import land110m from 'world-atlas/land-110m.json';
import { MapRegionConfig, resolveMapRegion } from './regions';

export const EARTH_RADIUS = 2.0;

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

/**
 * Converts geographic (lat, lon) in degrees to Three.js SphereGeometry Cartesian coordinates
 * aligned sub-pixel to equirectangular UV textures (u = (lon+180)/360, v = 0.5 + lat/180).
 */
export function latLonToCartesian(
  lat: number,
  lon: number,
  radius = EARTH_RADIUS
): [number, number, number] {
  const latRad = lat * DEG_TO_RAD;
  const lonRad = lon * DEG_TO_RAD;
  const cosLat = Math.cos(latRad);
  return [
    radius * cosLat * Math.cos(lonRad),
    radius * Math.sin(latRad),
    -radius * cosLat * Math.sin(lonRad),
  ];
}

/**
 * Exact inverse of latLonToCartesian(): converts Cartesian [x, y, z] back to { lat, lon } degrees.
 */
export function cartesianToLatLon(
  x: number,
  y: number,
  z: number
): { lat: number; lon: number } {
  const r = Math.hypot(x, y, z);
  if (r < 1e-12) return { lat: 0, lon: 0 };
  const clampedY = Math.max(-1, Math.min(1, y / r));
  const lat = Math.asin(clampedY) * RAD_TO_DEG;
  const lon = Math.atan2(-z, x) * RAD_TO_DEG;
  return { lat, lon };
}

/**
 * Maps geographic (lat, lon) degrees to equirectangular [u, v] in [0, 1]^2
 * (u: 0=-180°..1=+180°, v: 0=South Pole..1=North Pole).
 */
export function latLonToEquirectUV(lat: number, lon: number): [number, number] {
  const wrappedLon = ((((lon + 180) % 360) + 360) % 360) - 180;
  return [(wrappedLon + 180) / 360, (lat + 90) / 180];
}

/**
 * Inverse mapping from equirectangular [u, v] in [0, 1]^2 to { lat, lon } degrees.
 */
export function equirectUVToLatLon(
  u: number,
  v: number
): { lat: number; lon: number } {
  return {
    lon: u * 360 - 180,
    lat: v * 180 - 90,
  };
}

/**
 * Shortest angular delta across ±180° longitude / antimeridian wrap in [-180, 180].
 */
export function shortestAngleDeltaDeg(fromDeg: number, toDeg: number): number {
  return ((((toDeg - fromDeg + 180) % 360) + 360) % 360) - 180;
}

/**
 * Samples an elevated illustrative great-circle / aviation arc between two [lon, lat] endpoints.
 * Uses d3-geo geoInterpolate so antimeridian-crossing routes (e.g. Tokyo <-> Los Angeles)
 * follow the true shortest Pacific spherical path.
 */
export function sampleGreatCircleArc(
  from: [number, number],
  to: [number, number],
  options: {
    steps?: number;
    radius?: number;
    maxAltitude?: number;
  } = {}
): [number, number, number][] {
  const steps = Math.max(8, options.steps ?? 64);
  const radius = options.radius ?? EARTH_RADIUS;
  const maxAltitude = options.maxAltitude ?? 0.24;
  const interp = geoInterpolate(from, to);
  const pts: [number, number, number][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [lon, lat] = interp(t);
    const elevation = Math.sin(t * Math.PI) * maxAltitude;
    pts.push(latLonToCartesian(lat, lon, radius + 0.015 + elevation));
  }
  return pts;
}

/**
 * Samples a navigable maritime shipping corridor across explicit sea-lane [lon, lat] waypoints,
 * hugging the ocean surface cleanly without synthetic ballistic altitude.
 */
export function sampleMaritimeSurfaceRoute(
  waypoints: readonly [number, number][],
  options: {
    samplesPerSegment?: number;
    radius?: number;
    surfaceOffset?: number;
  } = {}
): [number, number, number][] {
  if (waypoints.length < 2) return [];
  const samplesPerSegment = Math.max(3, options.samplesPerSegment ?? 12);
  const radius = options.radius ?? EARTH_RADIUS;
  const surfaceOffset = options.surfaceOffset ?? 0.014;
  const pts: [number, number, number][] = [];

  for (let s = 0; s < waypoints.length - 1; s++) {
    const interp = geoInterpolate(waypoints[s], waypoints[s + 1]);
    const startIdx = s === 0 ? 0 : 1;
    for (let i = startIdx; i <= samplesPerSegment; i++) {
      const [lon, lat] = interp(i / samplesPerSegment);
      pts.push(latLonToCartesian(lat, lon, radius + surfaceOffset));
    }
  }
  return pts;
}

function appendRingsAsSegments(
  rings: number[][][],
  radius: number,
  out: number[]
): void {
  for (const ring of rings) {
    for (let i = 0; i < ring.length - 1; i++) {
      const [lonA, latA] = ring[i];
      const [lonB, latB] = ring[i + 1];
      if (
        !Number.isFinite(lonA) ||
        !Number.isFinite(latA) ||
        !Number.isFinite(lonB) ||
        !Number.isFinite(latB)
      ) {
        continue;
      }
      // Skip pathological antimeridian wrap chords if any appear unclipped
      if (Math.abs(lonB - lonA) > 180) continue;
      const a = latLonToCartesian(latA, lonA, radius);
      const b = latLonToCartesian(latB, lonB, radius);
      out.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
  }
}

function appendGeometrySegments(
  geom: Geometry | null | undefined,
  radius: number,
  out: number[]
): void {
  if (!geom) return;
  if (geom.type === 'Polygon') {
    appendRingsAsSegments((geom as Polygon).coordinates, radius, out);
  } else if (geom.type === 'MultiPolygon') {
    for (const poly of (geom as MultiPolygon).coordinates) {
      appendRingsAsSegments(poly, radius, out);
    }
  } else if (geom.type === 'GeometryCollection') {
    for (const g of geom.geometries) {
      appendGeometrySegments(g, radius, out);
    }
  }
}

const sphericalBorderCache = new Map<string, Float32Array>();
const countryBorderCache = new Map<string, Float32Array>();

/**
 * Extracts paired XYZ vertex segments [x1,y1,z1, x2,y2,z2, ...] on the 3D sphere from
 * offline Natural Earth TopoJSON. Supports 'modern' country borders or 'coastline-only' land outlines.
 */
export function extractSphericalBorders(
  detail: '50m' | '110m' = '50m',
  mode: 'modern' | 'coastline-only' = 'modern',
  radius = EARTH_RADIUS * 1.003
): Float32Array {
  const cacheKey = `${detail}_${mode}_${radius.toFixed(4)}`;
  const cached = sphericalBorderCache.get(cacheKey);
  if (cached) return cached;

  const verts: number[] = [];

  if (mode === 'modern') {
    const topo = (detail === '50m' ? countries50m : countries110m) as unknown as Topology;
    const fc = feature(
      topo,
      topo.objects.countries as Parameters<typeof feature>[1]
    ) as unknown as FeatureCollection<Geometry>;
    for (const feat of fc.features) {
      appendGeometrySegments(feat.geometry, radius, verts);
    }
  } else {
    const topo = (detail === '50m' ? land50m : land110m) as unknown as Topology;
    const fc = feature(
      topo,
      topo.objects.land as Parameters<typeof feature>[1]
    ) as unknown as FeatureCollection<Geometry>;
    for (const feat of fc.features) {
      appendGeometrySegments(feat.geometry, radius, verts);
    }
  }

  const result = new Float32Array(verts);
  sphericalBorderCache.set(cacheKey, result);
  return result;
}

/**
 * Extracts 3D spherical outline segments for a specific ISO 3166-1 numeric country ID.
 */
export function extractCountryBorderPositions(
  isoId: string,
  detail: '50m' | '110m' = '50m',
  radius = EARTH_RADIUS * 1.005
): Float32Array {
  const cacheKey = `${isoId}_${detail}_${radius.toFixed(4)}`;
  const cached = countryBorderCache.get(cacheKey);
  if (cached) return cached;

  const topo = (detail === '50m' ? countries50m : countries110m) as unknown as Topology;
  const fc = feature(
    topo,
    topo.objects.countries as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry>;

  const verts: number[] = [];
  for (const feat of fc.features) {
    const id = String((feat as Feature & { id?: string | number }).id ?? '');
    if (id === isoId) {
      appendGeometrySegments(feat.geometry, radius, verts);
    }
  }

  const result = new Float32Array(verts);
  countryBorderCache.set(cacheKey, result);
  return result;
}

/**
 * Derives 3D globe targeting parameters from any Phase 4A.1 preset ID or MapRegionConfig.
 */
export function computeGlobeTargetForRegion(region: string | MapRegionConfig): {
  lon: number;
  lat: number;
  approachDistance: number;
  spanLon: number;
  spanLat: number;
} {
  const cfg = resolveMapRegion(region);
  const centerLon = (cfg.bounds.minLon + cfg.bounds.maxLon) / 2;
  const centerLat = (cfg.bounds.minLat + cfg.bounds.maxLat) / 2;
  const spanLon = cfg.bounds.maxLon - cfg.bounds.minLon;
  const spanLat = cfg.bounds.maxLat - cfg.bounds.minLat;

  // Match camera distance smoothly to the regional bounding span so Earth-to-Map handoffs align
  const angularHalfLatRad = (Math.max(8, spanLat) * 0.5) * DEG_TO_RAD;
  const rawDist = EARTH_RADIUS + (EARTH_RADIUS * Math.sin(angularHalfLatRad)) / Math.tan(18 * DEG_TO_RAD);
  const approachDistance = Math.max(2.9, Math.min(5.2, rawDist));

  return {
    lon: centerLon,
    lat: centerLat,
    approachDistance,
    spanLon,
    spanLat,
  };
}
