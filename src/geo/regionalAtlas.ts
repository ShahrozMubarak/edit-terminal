import { geoEquirectangular, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, LineString } from 'geojson';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import countries10m from 'world-atlas/countries-10m.json';
import countries50m from 'world-atlas/countries-50m.json';
import type { AtlasCountryPath } from './worldData';

// Regional Middle East / Persian Gulf / Arabian Sea / Horn of Africa ISO codes
export const HORMUZ_REGIONAL_ISO_IDS = new Set<string>([
  '364', // Iran
  '512', // Oman
  '784', // UAE
  '682', // Saudi Arabia
  '634', // Qatar
  '048', // Bahrain
  '414', // Kuwait
  '368', // Iraq
  '887', // Yemen
  '586', // Pakistan
  '356', // India
  '262', // Djibouti
  '232', // Eritrea
  '706', // Somalia
  '231', // Ethiopia
  '818', // Egypt
  '400', // Jordan
  '760', // Syria
  '422', // Lebanon
  '376', // Israel
  '275', // Palestine
  '792', // Turkey
  '004', // Afghanistan
  '795', // Turkmenistan
]);

export const HORMUZ_BOUNDS = {
  minLon: 32,
  maxLon: 74,
  minLat: 10.375,
  maxLat: 34,
} as const;

export interface RegionalEquirectAtlas {
  countries: AtlasCountryPath[];
  countryById: Map<string, AtlasCountryPath>;
  projectPoint: (lonLat: [number, number]) => [number, number] | null;
  projectLine: (coords: readonly [number, number][]) => string;
}

let cachedHormuzAtlas: RegionalEquirectAtlas | null = null;
let cachedWorldEquirectAtlas: RegionalEquirectAtlas | null = null;

/**
 * High-detail 1:10m regional atlas aligned sub-pixel to public/maps/hormuz-relief.jpg
 * (lon 32..74E, lat 10.375..34N on 1920x1080).
 */
export function buildHormuzRegionalAtlas(): RegionalEquirectAtlas {
  if (cachedHormuzAtlas) return cachedHormuzAtlas;

  const topology = countries10m as unknown as Topology;
  const countriesGeo = feature(
    topology,
    topology.objects.countries as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry, { name: string }>;

  const centerLon = (HORMUZ_BOUNDS.minLon + HORMUZ_BOUNDS.maxLon) / 2; // 53
  const centerLat = (HORMUZ_BOUNDS.minLat + HORMUZ_BOUNDS.maxLat) / 2; // 22.1875
  const spanLonRad =
    ((HORMUZ_BOUNDS.maxLon - HORMUZ_BOUNDS.minLon) * Math.PI) / 180;

  const projection = geoEquirectangular()
    .center([centerLon, centerLat])
    .translate([960, 540])
    .scale(1920 / spanLonRad);

  const pathGen = geoPath(projection);
  const countries: AtlasCountryPath[] = [];
  const countryById = new Map<string, AtlasCountryPath>();

  for (const feat of countriesGeo.features) {
    const id = String((feat as Feature & { id?: string | number }).id ?? '');
    if (!HORMUZ_REGIONAL_ISO_IDS.has(id)) continue;
    const name = feat.properties?.name ?? '';
    const d = pathGen(feat) ?? '';
    const rawCentroid = pathGen.centroid(feat);
    const centroid: [number, number] =
      Number.isFinite(rawCentroid[0]) && Number.isFinite(rawCentroid[1])
        ? [rawCentroid[0], rawCentroid[1]]
        : [960, 540];
    const item = { id, name, d, centroid };
    countries.push(item);
    countryById.set(id, item);
  }

  cachedHormuzAtlas = {
    countries,
    countryById,
    projectPoint: (lonLat) => projection(lonLat),
    projectLine: (coords) => {
      const line: Feature<LineString> = {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: coords as [number, number][] },
      };
      return pathGen(line) ?? '';
    },
  };
  return cachedHormuzAtlas;
}

/**
 * Global 1:50m equirectangular atlas aligned sub-pixel to public/maps/world-relief.jpg
 * rendered at [0, 60, 1920, 960].
 */
export function buildWorldEquirectAtlas(): RegionalEquirectAtlas {
  if (cachedWorldEquirectAtlas) return cachedWorldEquirectAtlas;

  const topology = countries50m as unknown as Topology;
  const countriesGeo = feature(
    topology,
    topology.objects.countries as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry, { name: string }>;

  const projection = geoEquirectangular()
    .center([0, 0])
    .translate([960, 540])
    .scale(1920 / (2 * Math.PI));

  const pathGen = geoPath(projection);
  const countries: AtlasCountryPath[] = [];
  const countryById = new Map<string, AtlasCountryPath>();

  for (const feat of countriesGeo.features) {
    const id = String((feat as Feature & { id?: string | number }).id ?? '');
    const name = feat.properties?.name ?? '';
    const d = pathGen(feat) ?? '';
    const rawCentroid = pathGen.centroid(feat);
    const centroid: [number, number] =
      Number.isFinite(rawCentroid[0]) && Number.isFinite(rawCentroid[1])
        ? [rawCentroid[0], rawCentroid[1]]
        : [960, 540];
    const item = { id, name, d, centroid };
    countries.push(item);
    if (id && !countryById.has(id)) countryById.set(id, item);
  }

  cachedWorldEquirectAtlas = {
    countries,
    countryById,
    projectPoint: (lonLat) => projection(lonLat),
    projectLine: (coords) => {
      const line: Feature<LineString> = {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: coords as [number, number][] },
      };
      return pathGen(line) ?? '';
    },
  };
  return cachedWorldEquirectAtlas;
}
