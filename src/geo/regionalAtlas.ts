import { geoBounds, geoEquirectangular, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection, Geometry, LineString } from 'geojson';
import { feature } from 'topojson-client';
import type { Topology } from 'topojson-specification';
import countries10m from 'world-atlas/countries-10m.json';
import countries50m from 'world-atlas/countries-50m.json';
import land10m from 'world-atlas/land-10m.json';
import land50m from 'world-atlas/land-50m.json';
import {
  GeoBoundingBox,
  MAP_REGION_PRESETS,
  MapRegionConfig,
  normalizeBoundsToAspect,
  resolveMapRegion,
} from './regions';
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

export const HORMUZ_BOUNDS: GeoBoundingBox = MAP_REGION_PRESETS.hormuz.bounds;

export interface RegionalEquirectAtlas {
  bounds: GeoBoundingBox;
  countries: AtlasCountryPath[];
  countryById: Map<string, AtlasCountryPath>;
  landPath: string;
  projectPoint: (lonLat: [number, number]) => [number, number] | null;
  projectLine: (coords: readonly [number, number][]) => string;
}

const regionalAtlasCache = new Map<string, RegionalEquirectAtlas>();
let cachedWorldEquirectAtlas: RegionalEquirectAtlas | null = null;
let cachedCountries10m: FeatureCollection<Geometry, { name: string }> | null = null;
let cachedLand10m: FeatureCollection<Geometry> | null = null;

function getCountries10m(): FeatureCollection<Geometry, { name: string }> {
  if (!cachedCountries10m) {
    const topology = countries10m as unknown as Topology;
    cachedCountries10m = feature(
      topology,
      topology.objects.countries as Parameters<typeof feature>[1]
    ) as unknown as FeatureCollection<Geometry, { name: string }>;
  }
  return cachedCountries10m;
}

function getLand10m(): FeatureCollection<Geometry> {
  if (!cachedLand10m) {
    const topology = land10m as unknown as Topology;
    cachedLand10m = feature(
      topology,
      topology.objects.land as Parameters<typeof feature>[1]
    ) as unknown as FeatureCollection<Geometry>;
  }
  return cachedLand10m;
}

/**
 * Antimeridian-safe geoBounds intersection check for automatic country filtering.
 */
function boundsIntersect(
  featBounds: [[number, number], [number, number]],
  region: GeoBoundingBox,
  padDeg: number
): boolean {
  const [[fMinLon, fMinLat], [fMaxLon, fMaxLat]] = featBounds;
  if (
    !Number.isFinite(fMinLon) ||
    !Number.isFinite(fMinLat) ||
    !Number.isFinite(fMaxLon) ||
    !Number.isFinite(fMaxLat)
  ) {
    return false;
  }

  const rMinLat = region.minLat - padDeg;
  const rMaxLat = region.maxLat + padDeg;
  if (fMaxLat < rMinLat || fMinLat > rMaxLat) {
    return false;
  }

  const rMinLon = region.minLon - padDeg;
  const rMaxLon = region.maxLon + padDeg;

  // Features crossing the ±180° antimeridian (e.g. Russia '643', Fiji '242') have fMinLon > fMaxLon
  if (fMinLon > fMaxLon) {
    const overlapsEast = fMinLon <= rMaxLon && 180 >= rMinLon;
    const overlapsWest = -180 <= rMaxLon && fMaxLon >= rMinLon;
    return overlapsEast || overlapsWest;
  }

  return fMaxLon >= rMinLon && fMinLon <= rMaxLon;
}

export interface BuildRegionalAtlasOptions {
  isoIds?: readonly string[];
  padDeg?: number;
}

/**
 * Universal high-detail 1:10m regional equirectangular atlas aligned sub-pixel
 * to any 16:9 geographic bounding box on a 1920x1080 canvas.
 */
export function buildRegionalEquirectAtlas(
  regionOrBounds: string | MapRegionConfig | GeoBoundingBox,
  options: BuildRegionalAtlasOptions = {}
): RegionalEquirectAtlas {
  const resolvedBounds: GeoBoundingBox =
    typeof regionOrBounds === 'string'
      ? resolveMapRegion(regionOrBounds).bounds
      : 'bounds' in regionOrBounds
        ? normalizeBoundsToAspect(regionOrBounds.bounds)
        : normalizeBoundsToAspect(regionOrBounds);

  const explicitIsoList =
    options.isoIds ??
    (typeof regionOrBounds !== 'string' && 'isoIds' in regionOrBounds
      ? regionOrBounds.isoIds
      : undefined);

  const padDeg = options.padDeg ?? 4;
  const isoKey = explicitIsoList ? [...explicitIsoList].sort().join(',') : 'auto';
  const cacheKey = `${resolvedBounds.minLon.toFixed(4)}_${resolvedBounds.minLat.toFixed(4)}_${resolvedBounds.maxLon.toFixed(4)}_${resolvedBounds.maxLat.toFixed(4)}_${padDeg}_${isoKey}`;

  const existing = regionalAtlasCache.get(cacheKey);
  if (existing) return existing;

  const countriesGeo = getCountries10m();
  const landGeo = getLand10m();

  const centerLon = (resolvedBounds.minLon + resolvedBounds.maxLon) / 2;
  const centerLat = (resolvedBounds.minLat + resolvedBounds.maxLat) / 2;
  const spanLonRad = ((resolvedBounds.maxLon - resolvedBounds.minLon) * Math.PI) / 180;
  const scale = 1920 / spanLonRad;

  const projection = geoEquirectangular()
    .center([centerLon, centerLat])
    .translate([960, 540])
    .scale(scale);

  const landProjection = geoEquirectangular()
    .center([centerLon, centerLat])
    .translate([960, 540])
    .scale(scale)
    .clipExtent([
      [-120, -120],
      [2040, 1200],
    ]);

  const clippedCountriesProjection = geoEquirectangular()
    .center([centerLon, centerLat])
    .translate([960, 540])
    .scale(scale)
    .clipExtent([
      [-240, -240],
      [2160, 1320],
    ]);

  const countryPathGen = geoPath(clippedCountriesProjection);
  const routePathGen = geoPath(projection);
  const landPathGen = geoPath(landProjection);

  const isoFilter = explicitIsoList ? new Set(explicitIsoList) : null;
  const countries: AtlasCountryPath[] = [];
  const countryById = new Map<string, AtlasCountryPath>();

  for (const feat of countriesGeo.features) {
    const id = String((feat as Feature & { id?: string | number }).id ?? '');
    if (isoFilter) {
      if (!isoFilter.has(id)) continue;
    } else {
      const b = geoBounds(feat);
      if (!boundsIntersect(b, resolvedBounds, padDeg)) continue;
    }

    const name = feat.properties?.name ?? '';
    const d = countryPathGen(feat) ?? '';
    if (!d) continue;

    const rawCentroid = countryPathGen.centroid(feat);
    const centroid: [number, number] =
      Number.isFinite(rawCentroid[0]) && Number.isFinite(rawCentroid[1])
        ? [rawCentroid[0], rawCentroid[1]]
        : [960, 540];
    const item = { id, name, d, centroid };
    countries.push(item);
    if (id && !countryById.has(id)) countryById.set(id, item);
  }

  const landPath = landPathGen(landGeo) ?? '';

  const atlas: RegionalEquirectAtlas = {
    bounds: resolvedBounds,
    countries,
    countryById,
    landPath,
    projectPoint: (lonLat) => projection(lonLat),
    projectLine: (coords) => {
      const line: Feature<LineString> = {
        type: 'Feature',
        properties: {},
        geometry: { type: 'LineString', coordinates: coords as [number, number][] },
      };
      return routePathGen(line) ?? '';
    },
  };

  regionalAtlasCache.set(cacheKey, atlas);
  return atlas;
}

/**
 * High-detail 1:10m regional atlas aligned sub-pixel to public/maps/hormuz-relief.jpg
 * (lon 32..74E, lat 10.375..34N on 1920x1080). Preserved for Phase 3 backwards compatibility.
 */
export function buildHormuzRegionalAtlas(): RegionalEquirectAtlas {
  return buildRegionalEquirectAtlas('hormuz', {
    isoIds: [...HORMUZ_REGIONAL_ISO_IDS],
  });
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

  const landTopology = land50m as unknown as Topology;
  const landGeo = feature(
    landTopology,
    landTopology.objects.land as Parameters<typeof feature>[1]
  ) as unknown as FeatureCollection<Geometry>;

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
    bounds: { minLon: -180, maxLon: 180, minLat: -90, maxLat: 90 },
    countries,
    countryById,
    landPath: pathGen(landGeo) ?? '',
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
