export type LabelDirection = 'NE' | 'NW' | 'SE' | 'SW' | 'E' | 'W' | 'N' | 'S';

export interface MapLabelInput {
  id: string;
  text: string;
  /** Projected SVG X */
  x: number;
  /** Projected SVG Y */
  y: number;
  role?: 'hub' | 'chokepoint' | 'city';
  priority?: number;
  preferredDirection?: LabelDirection;
  startFrame?: number;
}

export interface PlacedMapLabel extends MapLabelInput {
  direction: LabelDirection;
  offsetX: number;
  offsetY: number;
  pillX: number;
  pillY: number;
  pillWidth: number;
  pillHeight: number;
  box: { left: number; top: number; right: number; bottom: number };
}

const DIRECTION_VECTORS: Record<
  LabelDirection,
  { dx: number; dy: number; hAlign: 'left' | 'right' | 'center'; vAlign: 'top' | 'bottom' | 'middle' }
> = {
  NE: { dx: 22, dy: -22, hAlign: 'left', vAlign: 'bottom' },
  NW: { dx: -22, dy: -22, hAlign: 'right', vAlign: 'bottom' },
  SE: { dx: 22, dy: 22, hAlign: 'left', vAlign: 'top' },
  SW: { dx: -22, dy: 22, hAlign: 'right', vAlign: 'top' },
  E: { dx: 28, dy: 0, hAlign: 'left', vAlign: 'middle' },
  W: { dx: -28, dy: 0, hAlign: 'right', vAlign: 'middle' },
  N: { dx: 0, dy: -26, hAlign: 'center', vAlign: 'bottom' },
  S: { dx: 0, dy: 26, hAlign: 'center', vAlign: 'top' },
};

const DIRECTION_ORDER: LabelDirection[] = ['NE', 'NW', 'SE', 'SW', 'E', 'W', 'N', 'S'];

function boxesOverlap(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number },
  pad = 4
): boolean {
  return !(
    a.right + pad < b.left ||
    a.left - pad > b.right ||
    a.bottom + pad < b.top ||
    a.top - pad > b.bottom
  );
}

function overlapArea(
  a: { left: number; top: number; right: number; bottom: number },
  b: { left: number; top: number; right: number; bottom: number }
): number {
  const xOverlap = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const yOverlap = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return xOverlap * yOverlap;
}

function buildCandidate(
  item: MapLabelInput,
  dir: LabelDirection,
  radiusScale: number,
  labelScale: number
): PlacedMapLabel {
  const pillWidth = item.text.length * 8.1 + 22;
  const pillHeight = 26;
  const vec = DIRECTION_VECTORS[dir];
  const offsetX = vec.dx * radiusScale;
  const offsetY = vec.dy * radiusScale;

  let pillX = 0;
  if (vec.hAlign === 'right') pillX = -pillWidth;
  else if (vec.hAlign === 'center') pillX = -pillWidth / 2;

  let pillY = -pillHeight / 2;
  if (vec.vAlign === 'bottom') pillY = -pillHeight;
  else if (vec.vAlign === 'top') pillY = 0;

  // Map-space bounding box of this pill (scaled by labelScale around anchor)
  const left = item.x + (offsetX + pillX) * labelScale;
  const top = item.y + (offsetY + pillY) * labelScale;
  const right = left + pillWidth * labelScale;
  const bottom = top + pillHeight * labelScale;

  return {
    ...item,
    direction: dir,
    offsetX,
    offsetY,
    pillX,
    pillY,
    pillWidth,
    pillHeight,
    box: { left, top, right, bottom },
  };
}

/**
 * Deterministic 8-way collision-avoidance solver for geographic map labels.
 * Evaluates candidate directions + radial distances and selects zero-overlap placement.
 */
export function resolveMapLabels(
  items: readonly MapLabelInput[],
  viewport: { width: number; height: number } = { width: 1920, height: 1080 },
  zoom = 1
): PlacedMapLabel[] {
  const labelScale = 1 / Math.pow(Math.max(1, zoom), 0.85);
  const sorted = [...items].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));

  // Treat every pin dot as a small obstacle so pills don't cover neighboring markers
  const pinObstacles = sorted.map((p) => {
    const r = 7 * labelScale;
    return { left: p.x - r, top: p.y - r, right: p.x + r, bottom: p.y + r };
  });

  const placed: PlacedMapLabel[] = [];
  const safePad = 14;

  for (const item of sorted) {
    const dirs: LabelDirection[] = item.preferredDirection
      ? [item.preferredDirection, ...DIRECTION_ORDER.filter((d) => d !== item.preferredDirection)]
      : DIRECTION_ORDER;

    let bestCandidate: PlacedMapLabel | null = null;
    let bestScore = Number.POSITIVE_INFINITY;

    for (const radiusScale of [1, 1.45, 1.95]) {
      for (let dIdx = 0; dIdx < dirs.length; dIdx++) {
        const cand = buildCandidate(item, dirs[dIdx], radiusScale, labelScale);
        let penalty = (radiusScale - 1) * 40 + dIdx * 2;

        // Penalize escaping canvas bounds
        if (
          cand.box.left < safePad ||
          cand.box.top < safePad ||
          cand.box.right > viewport.width - safePad ||
          cand.box.bottom > viewport.height - safePad
        ) {
          penalty += 5000;
        }

        for (const prev of placed) {
          if (boxesOverlap(cand.box, prev.box, 4 * labelScale)) {
            penalty += 10000 + overlapArea(cand.box, prev.box) * 20;
          }
        }

        for (const pin of pinObstacles) {
          if (boxesOverlap(cand.box, pin, 2 * labelScale)) {
            penalty += 2500;
          }
        }

        if (penalty < bestScore) {
          bestScore = penalty;
          bestCandidate = cand;
        }

        if (penalty <= dIdx * 2 + 0.01) {
          break;
        }
      }
      if (bestScore < 50) break;
    }

    if (bestCandidate) {
      placed.push(bestCandidate);
    }
  }

  return placed;
}
