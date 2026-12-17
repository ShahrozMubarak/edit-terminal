import type { CanvasLayer } from '../../src/schemas/episode';

export interface CompPoint {
  x: number;
  y: number;
}

export interface SnapGuide {
  axis: 'x' | 'y';
  pos: number;
}

export type CanvasAlignment =
  | 'left'
  | 'center-x'
  | 'right'
  | 'top'
  | 'center-y'
  | 'bottom'
  | 'distribute-x'
  | 'distribute-y';

/** Convert browser client coordinates inside a rendered 16:9 stage rect into composition pixels. */
export function viewportToComposition(
  clientX: number,
  clientY: number,
  rect: { left: number; top: number; width: number; height: number },
  compWidth = 1920,
  compHeight = 1080
): CompPoint {
  const safeW = Math.max(1, rect.width);
  const safeH = Math.max(1, rect.height);
  const nx = (clientX - rect.left) / safeW;
  const ny = (clientY - rect.top) / safeH;
  return {
    x: Number((nx * compWidth).toFixed(2)),
    y: Number((ny * compHeight).toFixed(2)),
  };
}

/**
 * Snap layer position to composition centerlines, rule-of-thirds, and 5% action-safe margins.
 */
export function snapCanvasPosition(
  x: number,
  y: number,
  width: number,
  height: number,
  compWidth = 1920,
  compHeight = 1080,
  thresholdPx = 14
): { x: number; y: number; guides: SnapGuide[] } {
  const xTargets = [
    Math.round(compWidth * 0.05),
    Math.round(compWidth / 3),
    Math.round(compWidth * 0.5),
    Math.round((compWidth * 2) / 3),
    Math.round(compWidth * 0.95),
  ];
  const yTargets = [
    Math.round(compHeight * 0.06),
    Math.round(compHeight / 3),
    Math.round(compHeight * 0.5),
    Math.round((compHeight * 2) / 3),
    Math.round(compHeight * 0.94),
  ];

  let nextX = x;
  let nextY = y;
  const guides: SnapGuide[] = [];

  // Snap center, left, or right edge cleanly
  const xCandidates: Array<{ offset: number; val: number }> = [
    { offset: width / 2, val: x + width / 2 },
    { offset: 0, val: x },
    { offset: width, val: x + width },
  ];
  for (const t of xTargets) {
    let matched = false;
    for (const c of xCandidates) {
      if (Math.abs(c.val - t) <= thresholdPx) {
        nextX = Math.round(t - c.offset);
        guides.push({ axis: 'x', pos: t });
        matched = true;
        break;
      }
    }
    if (matched) break;
  }

  const yCandidates: Array<{ offset: number; val: number }> = [
    { offset: height / 2, val: y + height / 2 },
    { offset: 0, val: y },
    { offset: height, val: y + height },
  ];
  for (const t of yTargets) {
    let matched = false;
    for (const c of yCandidates) {
      if (Math.abs(c.val - t) <= thresholdPx) {
        nextY = Math.round(t - c.offset);
        guides.push({ axis: 'y', pos: t });
        matched = true;
        break;
      }
    }
    if (matched) break;
  }

  return { x: Math.round(nextX), y: Math.round(nextY), guides };
}

/** Align or evenly distribute selected canvas layers inside composition bounds. */
export function alignCanvasLayers(
  layers: readonly CanvasLayer[],
  selectedIds: readonly string[],
  alignment: CanvasAlignment,
  compWidth = 1920,
  compHeight = 1080
): CanvasLayer[] {
  const idSet = new Set(selectedIds);
  if (idSet.size === 0) return [...layers];

  const targets = layers.filter((l) => idSet.has(l.id) && !l.locked);
  if (targets.length === 0) return [...layers];

  if (alignment === 'distribute-x' && targets.length >= 3) {
    const sorted = [...targets].sort((a, b) => a.x - b.x);
    const minX = sorted[0].x;
    const maxRight = sorted[sorted.length - 1].x + sorted[sorted.length - 1].width;
    const totalWidths = sorted.reduce((s, l) => s + l.width, 0);
    const gap = (maxRight - minX - totalWidths) / (sorted.length - 1);
    let cursor = minX;
    const nextXById = new Map<string, number>();
    for (const item of sorted) {
      nextXById.set(item.id, Math.round(cursor));
      cursor += item.width + gap;
    }
    return layers.map((l) => (nextXById.has(l.id) ? { ...l, x: nextXById.get(l.id)! } : l));
  }

  if (alignment === 'distribute-y' && targets.length >= 3) {
    const sorted = [...targets].sort((a, b) => a.y - b.y);
    const minY = sorted[0].y;
    const maxBottom = sorted[sorted.length - 1].y + sorted[sorted.length - 1].height;
    const totalHeights = sorted.reduce((s, l) => s + l.height, 0);
    const gap = (maxBottom - minY - totalHeights) / (sorted.length - 1);
    let cursor = minY;
    const nextYById = new Map<string, number>();
    for (const item of sorted) {
      nextYById.set(item.id, Math.round(cursor));
      cursor += item.height + gap;
    }
    return layers.map((l) => (nextYById.has(l.id) ? { ...l, y: nextYById.get(l.id)! } : l));
  }

  const safeLeft = Math.round(compWidth * 0.05);
  const safeRight = Math.round(compWidth * 0.95);
  const safeTop = Math.round(compHeight * 0.06);
  const safeBottom = Math.round(compHeight * 0.94);

  return layers.map((l) => {
    if (!idSet.has(l.id) || l.locked) return l;
    switch (alignment) {
      case 'left':
        return { ...l, x: safeLeft };
      case 'center-x':
        return { ...l, x: Math.round((compWidth - l.width) / 2) };
      case 'right':
        return { ...l, x: safeRight - l.width };
      case 'top':
        return { ...l, y: safeTop };
      case 'center-y':
        return { ...l, y: Math.round((compHeight - l.height) / 2) };
      case 'bottom':
        return { ...l, y: safeBottom - l.height };
      default:
        return l;
    }
  });
}

/** Shift a layer forward or backward in zIndex order cleanly. */
export function reorderCanvasLayer(
  layers: readonly CanvasLayer[],
  layerId: string,
  direction: 'forward' | 'backward'
): CanvasLayer[] {
  const sorted = [...layers].sort((a, b) => (a.zIndex ?? 10) - (b.zIndex ?? 10));
  const idx = sorted.findIndex((l) => l.id === layerId);
  if (idx < 0) return [...layers];
  const swapIdx = direction === 'forward' ? idx + 1 : idx - 1;
  if (swapIdx < 0 || swapIdx >= sorted.length) return [...layers];
  [sorted[idx], sorted[swapIdx]] = [sorted[swapIdx], sorted[idx]];
  return sorted.map((item, i) => ({ ...item, zIndex: (i + 1) * 10 }));
}

/**
 * Convert composition pixel deltas into updated [lon, lat] map coordinates so dragging
 * a geographic marker edits genuine map coordinates within real geographic bounds.
 */
export function applyGeoMarkerPixelDelta(
  lonLat: [number, number],
  dxCompPx: number,
  dyCompPx: number,
  bounds: { minLon: number; maxLon: number; minLat: number; maxLat: number },
  compWidth = 1920,
  compHeight = 1080
): [number, number] {
  const lonSpan = bounds.maxLon - bounds.minLon;
  const latSpan = bounds.maxLat - bounds.minLat;
  const nextLon = lonLat[0] + (dxCompPx / Math.max(1, compWidth)) * lonSpan;
  const nextLat = lonLat[1] - (dyCompPx / Math.max(1, compHeight)) * latSpan;
  return [
    Number(Math.min(180, Math.max(-180, nextLon)).toFixed(4)),
    Number(Math.min(85, Math.max(-85, nextLat)).toFixed(4)),
  ];
}
