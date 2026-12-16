import regionPresetsJson from './regionPresets.json';

export type MapStyleMode = 'satellite' | 'strategic-dark' | 'historical-paper';

export interface GeoBoundingBox {
  minLon: number;
  maxLon: number;
  minLat: number;
  maxLat: number;
}

export interface MapRegionConfig {
  id: string;
  name?: string;
  bounds: GeoBoundingBox;
  defaultCenter?: [number, number];
  defaultZoom?: number;
  isoIds?: readonly string[];
}

export interface WorldRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface EquirectCropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type MapRegionId = keyof typeof regionPresetsJson;

export const MAP_REGION_PRESETS: Record<MapRegionId, MapRegionConfig> =
  regionPresetsJson as Record<MapRegionId, MapRegionConfig>;

const clamp = (val: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, val));

/**
 * Expands the shorter axis symmetrically (clamped to valid equirectangular globe limits)
 * so any custom geographic bounding box matches a 16:9 (1920x1080) equirectangular canvas.
 */
export function normalizeBoundsToAspect(
  bounds: GeoBoundingBox,
  aspect = 16 / 9
): GeoBoundingBox {
  const minLonIn = Math.min(bounds.minLon, bounds.maxLon);
  const maxLonIn = Math.max(bounds.minLon, bounds.maxLon);
  const minLatIn = Math.min(bounds.minLat, bounds.maxLat);
  const maxLatIn = Math.max(bounds.minLat, bounds.maxLat);

  const lonSpan = Math.max(0.25, maxLonIn - minLonIn);
  const latSpan = Math.max(0.25, maxLatIn - minLatIn);
  const centerLon = (minLonIn + maxLonIn) / 2;
  const centerLat = (minLatIn + maxLatIn) / 2;

  let targetLonSpan = lonSpan;
  let targetLatSpan = latSpan;

  if (lonSpan / latSpan < aspect) {
    targetLonSpan = latSpan * aspect;
  } else {
    targetLatSpan = lonSpan / aspect;
  }

  targetLonSpan = Math.min(360, targetLonSpan);
  targetLatSpan = Math.min(170, targetLatSpan);

  let minLon = centerLon - targetLonSpan / 2;
  let maxLon = centerLon + targetLonSpan / 2;
  if (minLon < -180) {
    const shift = -180 - minLon;
    minLon = -180;
    maxLon = Math.min(180, maxLon + shift);
  }
  if (maxLon > 180) {
    const shift = maxLon - 180;
    maxLon = 180;
    minLon = Math.max(-180, minLon - shift);
  }

  let minLat = centerLat - targetLatSpan / 2;
  let maxLat = centerLat + targetLatSpan / 2;
  if (minLat < -85) {
    const shift = -85 - minLat;
    minLat = -85;
    maxLat = Math.min(85, maxLat + shift);
  }
  if (maxLat > 85) {
    const shift = maxLat - 85;
    maxLat = 85;
    minLat = Math.max(-85, minLat - shift);
  }

  return {
    minLon: clamp(minLon, -180, 180),
    maxLon: clamp(maxLon, -180, 180),
    minLat: clamp(minLat, -85, 85),
    maxLat: clamp(maxLat, -85, 85),
  };
}

/**
 * Resolves a region preset ID (e.g. 'taiwan-strait') or normalizes an inline MapRegionConfig.
 * Defaults to 'hormuz' when omitted.
 */
export function resolveMapRegion(region?: string | MapRegionConfig): MapRegionConfig {
  if (!region) {
    return MAP_REGION_PRESETS.hormuz;
  }

  if (typeof region === 'string') {
    if (region in MAP_REGION_PRESETS) {
      return MAP_REGION_PRESETS[region as MapRegionId];
    }
    throw new Error(
      `Unknown region preset "${region}". Provide an inline MapRegionConfig with bounds or use one of: ${Object.keys(MAP_REGION_PRESETS).join(', ')}`
    );
  }

  const normalized = normalizeBoundsToAspect(region.bounds);
  return {
    ...region,
    bounds: normalized,
    defaultCenter: region.defaultCenter ?? [
      (normalized.minLon + normalized.maxLon) / 2,
      (normalized.minLat + normalized.maxLat) / 2,
    ],
    defaultZoom: region.defaultZoom ?? 1.35,
  };
}

/**
 * Computes pixel rectangle of any bounding box inside global equirectangular
 * space (1920x960 image centered vertically at y=60 on a 1920x1080 frame).
 */
export function computeRegionWorldRect(
  bounds: GeoBoundingBox,
  worldWidth = 1920,
  worldHeight = 960,
  worldOffsetY = 60
): WorldRect {
  const x = ((bounds.minLon + 180) / 360) * worldWidth;
  const y = worldOffsetY + ((90 - bounds.maxLat) / 180) * worldHeight;
  const width = ((bounds.maxLon - bounds.minLon) / 360) * worldWidth;
  const height = ((bounds.maxLat - bounds.minLat) / 180) * worldHeight;
  return { x, y, width, height };
}

/**
 * Computes integer FFmpeg crop pixel rectangle inside a full-globe equirectangular raster
 * (e.g. Blue Marble 4096x2048 or Natural Earth 10800x5400).
 */
export function computeEquirectCrop(
  bounds: GeoBoundingBox,
  srcWidth: number,
  srcHeight: number
): EquirectCropRect {
  const rawX = Math.round(((bounds.minLon + 180) / 360) * srcWidth);
  const rawY = Math.round(((90 - bounds.maxLat) / 180) * srcHeight);
  const rawW = Math.round(((bounds.maxLon - bounds.minLon) / 360) * srcWidth);
  const rawH = Math.round(((bounds.maxLat - bounds.minLat) / 180) * srcHeight);

  const x = clamp(rawX, 0, Math.max(0, srcWidth - 2));
  const y = clamp(rawY, 0, Math.max(0, srcHeight - 2));
  const width = clamp(rawW, 2, srcWidth - x);
  const height = clamp(rawH, 2, srcHeight - y);
  return { x, y, width, height };
}

/**
 * Maps styleMode + regionId to its cached public/maps/v2/ relative staticFile path.
 */
export function resolveRegionRasterPath(
  styleMode: MapStyleMode,
  regionId: string
): string {
  const prefix =
    styleMode === 'satellite'
      ? 'satellite'
      : styleMode === 'strategic-dark'
        ? 'strategic'
        : 'parchment';
  return `maps/v2/${prefix}-${regionId}.jpg`;
}

/**
 * Automatically computes camera focus point (pixel space) and zoom level to frame
 * a list of [lon, lat] coordinates with safe viewport padding.
 */
export function computeCameraFraming(
  points: readonly [number, number][],
  projectPoint: (lonLat: [number, number]) => [number, number] | null,
  viewport: { width: number; height: number } = { width: 1920, height: 1080 },
  padding = 0.16
): { focus: [number, number]; zoom: number } {
  const projected = points
    .map((p) => projectPoint(p))
    .filter((pt): pt is [number, number] => Boolean(pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1])));

  if (projected.length === 0) {
    return { focus: [viewport.width / 2, viewport.height / 2], zoom: 1 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const [x, y] of projected) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  const focus: [number, number] = [(minX + maxX) / 2, (minY + maxY) / 2];
  if (projected.length === 1) {
    return { focus, zoom: 1.5 };
  }

  const availW = viewport.width * Math.max(0.2, 1 - padding * 2);
  const availH = viewport.height * Math.max(0.2, 1 - padding * 2);
  const boxW = Math.max(40, maxX - minX);
  const boxH = Math.max(40, maxY - minY);
  const zoom = clamp(Math.min(availW / boxW, availH / boxH), 1, 8);

  return { focus, zoom };
}
