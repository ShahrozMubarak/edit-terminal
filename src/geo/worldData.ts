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

export function loadWorldCountries(): FeatureCollection<Geometry, { name: string }> {
  const topology = countries110m as unknown as Topology;
  const countriesObj = topology.objects.countries;
  return feature(
    topology,
    countriesObj as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry, { name: string }>;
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
