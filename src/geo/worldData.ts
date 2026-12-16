import {
  geoGraticule10,
  geoInterpolate,
  geoLength,
  geoNaturalEarth1,
  geoPath,
} from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, LineString } from 'geojson';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import countries110m from 'world-atlas/countries-110m.json';
import countries50m from 'world-atlas/countries-50m.json';
import land110m from 'world-atlas/land-110m.json';
import land50m from 'world-atlas/land-50m.json';

const EARTH_RADIUS_KM = 6371;

export interface CountryFeature extends Feature<Geometry, { name: string }> {
  id?: string | number;
}

export interface Waypoint {
  id: string;
  label: string;
  role: 'hub' | 'chokepoint';
  coordinates: [number, number];
  labelOffset: [number, number];
}

export const HIGHLIGHTED_COUNTRIES = {
  hubIds: ['528', '356', '360'] as const, // Netherlands, India, Indonesia
  chokepointIds: ['818', '887'] as const, // Egypt, Yemen
};

export const MARITIME_WAYPOINTS: readonly Waypoint[] = [
  {
    id: 'rotterdam',
    label: 'Rotterdam',
    role: 'hub',
    coordinates: [4.48, 51.92],
    labelOffset: [-16, -22],
  },
  {
    id: 'gibraltar',
    label: 'Strait of Gibraltar',
    role: 'chokepoint',
    coordinates: [-5.35, 36.14],
    labelOffset: [-86, 22],
  },
  {
    id: 'suez',
    label: 'Suez Canal',
    role: 'chokepoint',
    coordinates: [32.3, 31.27],
    labelOffset: [16, -20],
  },
  {
    id: 'bab-el-mandeb',
    label: 'Bab el-Mandeb',
    role: 'chokepoint',
    coordinates: [43.33, 12.58],
    labelOffset: [-98, 22],
  },
  {
    id: 'mumbai',
    label: 'Mumbai',
    role: 'hub',
    coordinates: [72.88, 19.08],
    labelOffset: [16, -18],
  },
  {
    id: 'singapore',
    label: 'Singapore',
    role: 'hub',
    coordinates: [103.82, 1.35],
    labelOffset: [16, 18],
  },
];

// Intermediate verified sea-lane coordinates so the shipping corridor follows ocean lanes
// rather than cutting overland across Western Europe or the Arabian Peninsula.
export const MARITIME_ROUTE_COORDS: readonly [number, number][] = [
  [4.48, 51.92], // Rotterdam
  [1.4, 51.1], // Dover Strait
  [-5.2, 49.0], // Western Approaches (English Channel)
  [-9.8, 43.0], // Off Cape Finisterre
  [-9.6, 36.8], // Off Cape St. Vincent
  [-5.35, 36.14], // Strait of Gibraltar
  [11.5, 37.3], // Sicilian Strait (Mediterranean)
  [32.3, 31.27], // Port Said / Suez Canal
  [38.5, 21.5], // Central Red Sea
  [43.33, 12.58], // Bab el-Mandeb
  [51.5, 13.0], // Gulf of Aden
  [72.88, 19.08], // Mumbai
  [77.5, 7.6], // Off Cape Comorin (southern tip of India)
  [95.0, 6.0], // Northern Andaman Sea / Malacca approach
  [100.3, 3.8], // Strait of Malacca
  [103.82, 1.35], // Singapore
];

// Secondary verified maritime feeder corridor: Strait of Hormuz -> Arabian Sea -> Mumbai
export const HORMUZ_FEEDER_COORDS: readonly [number, number][] = [
  [56.3, 26.5], // Strait of Hormuz
  [59.8, 24.0], // Gulf of Oman
  [66.0, 21.2], // Arabian Sea
  [72.88, 19.08], // Mumbai
];

export type AtlasResolution = '110m' | '50m';

export function loadWorldCountries(
  resolution: AtlasResolution = '110m'
): FeatureCollection<Geometry, { name: string }> {
  const raw = resolution === '50m' ? countries50m : countries110m;
  const topology = raw as unknown as Topology;
  const countriesObj = topology.objects.countries;
  return feature(
    topology,
    countriesObj as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry, { name: string }>;
}

export function loadWorldLand(
  resolution: AtlasResolution = '50m'
): FeatureCollection<Geometry> {
  const raw = resolution === '50m' ? land50m : land110m;
  const topology = raw as unknown as Topology;
  const landObj = topology.objects.land;
  return feature(
    topology,
    landObj as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry>;
}

export function sampleGeodesicRoute(
  points: readonly ([number, number] | Waypoint)[],
  stepsPerSegment = 16
): [number, number][] {
  const raw: [number, number][] = points.map((p) =>
    Array.isArray(p) ? (p as [number, number]) : (p as Waypoint).coordinates
  );
  const coords: [number, number][] = [];
  for (let i = 0; i < raw.length - 1; i++) {
    const start = raw[i];
    const end = raw[i + 1];
    const interp = geoInterpolate(start, end);
    for (let s = 0; s < stepsPerSegment; s++) {
      coords.push(interp(s / stepsPerSegment));
    }
  }
  coords.push(raw[raw.length - 1]);
  return coords;
}

export function computeRouteDistanceKm(coords: [number, number][]): number {
  const lineFeature: Feature<LineString> = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: coords,
    },
  };
  return geoLength(lineFeature) * EARTH_RADIUS_KM;
}

export interface ProjectedMapData {
  countries: CountryFeature[];
  graticulePath: string;
  routePath: string;
  routeDistanceKm: number;
  waypoints: Array<Waypoint & { x: number; y: number }>;
  corridorCenter: { x: number; y: number };
  projectPoint: (lonLat: [number, number]) => [number, number] | null;
}

export function buildProjectedWorldMap(
  width = 1920,
  height = 1080
): ProjectedMapData {
  const world = loadWorldCountries();
  const projection = geoNaturalEarth1().fitExtent(
    [
      [50, 70],
      [width - 50, height - 60],
    ],
    world
  );
  const pathGenerator = geoPath(projection);
  const graticulePath = pathGenerator(geoGraticule10()) ?? '';

  const routeCoords = sampleGeodesicRoute(MARITIME_ROUTE_COORDS, 16);
  const routeFeature: Feature<LineString> = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: routeCoords,
    },
  };
  const routePath = pathGenerator(routeFeature) ?? '';
  const routeDistanceKm = Math.round(computeRouteDistanceKm(routeCoords));

  const projectedWaypoints = MARITIME_WAYPOINTS.map((wp) => {
    const pt = projection(wp.coordinates) ?? [0, 0];
    return {
      ...wp,
      x: pt[0],
      y: pt[1],
    };
  });

  // Focus camera around the Suez / Red Sea / Arabian Sea corridor ([45, 22])
  const focus = projection([48, 22]) ?? [width / 2, height / 2];

  return {
    countries: world.features as CountryFeature[],
    graticulePath,
    routePath,
    routeDistanceKm,
    waypoints: projectedWaypoints,
    corridorCenter: { x: focus[0], y: focus[1] },
    projectPoint: (lonLat: [number, number]) => projection(lonLat),
  };
}

export interface AtlasCountryPath {
  id: string;
  name: string;
  d: string;
  centroid: [number, number];
}

export interface WorldMapAtlas {
  resolution: AtlasResolution;
  width: number;
  height: number;
  countries: AtlasCountryPath[];
  countryById: Map<string, AtlasCountryPath>;
  landPath: string;
  graticulePath: string;
  projectPoint: (lonLat: [number, number]) => [number, number] | null;
  projectLine: (coords: readonly [number, number][]) => string;
}

const atlasCache = new Map<string, WorldMapAtlas>();

/**
 * Builds and caches projected SVG paths for Natural Earth countries and landmass.
 * Caching keeps frame evaluations fast on 16 GB RAM machines.
 */
export function buildWorldMapAtlas(
  resolution: AtlasResolution = '50m',
  width = 1920,
  height = 1080
): WorldMapAtlas {
  const cacheKey = `${resolution}:${width}x${height}`;
  const cached = atlasCache.get(cacheKey);
  if (cached) return cached;

  const countriesGeo = loadWorldCountries(resolution);
  const landGeo = loadWorldLand(resolution);

  const projection = geoNaturalEarth1().fitExtent(
    [
      [50, 70],
      [width - 50, height - 60],
    ],
    { type: 'Sphere' }
  );
  const pathGenerator = geoPath(projection);
  const graticulePath = pathGenerator(geoGraticule10()) ?? '';
  const landPath = pathGenerator(landGeo) ?? '';

  const countries: AtlasCountryPath[] = [];
  const countryById = new Map<string, AtlasCountryPath>();

  for (const feat of countriesGeo.features as CountryFeature[]) {
    const id = String(feat.id ?? '');
    const name = feat.properties?.name ?? '';
    const d = pathGenerator(feat) ?? '';
    const rawCentroid = pathGenerator.centroid(feat);
    const centroid: [number, number] =
      Number.isFinite(rawCentroid[0]) && Number.isFinite(rawCentroid[1])
        ? [rawCentroid[0], rawCentroid[1]]
        : [width / 2, height / 2];
    const item = { id, name, d, centroid };
    countries.push(item);
    if (id && !countryById.has(id)) {
      countryById.set(id, item);
    }
  }

  const atlas: WorldMapAtlas = {
    resolution,
    width,
    height,
    countries,
    countryById,
    landPath,
    graticulePath,
    projectPoint: (lonLat: [number, number]) => projection(lonLat),
    projectLine: (coords: readonly [number, number][]) => {
      const lineFeature: Feature<LineString> = {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'LineString',
          coordinates: coords as [number, number][],
        },
      };
      return pathGenerator(lineFeature) ?? '';
    },
  };

  atlasCache.set(cacheKey, atlas);
  return atlas;
}
