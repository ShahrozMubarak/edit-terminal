import { z } from 'zod';

export const ArchivalImageFormatSchema = z.enum(['png', 'jpeg', 'webp', 'svg']);

export const ArchivalAuthenticitySchema = z.enum([
  'authentic-archival',
  'demonstration-layout',
  'generated-illustration',
  'reconstructed-example',
]);

export const ArchivalProvenanceSchema = z.object({
  source: z.string().min(1),
  license: z.string().min(1),
  attribution: z.string().min(1),
  authenticity: ArchivalAuthenticitySchema.default('demonstration-layout'),
  date: z.string().optional(),
  url: z.string().optional(),
  notes: z.string().optional(),
});

export const ArchivalAssetSchema = z.object({
  id: z.string().min(1),
  /** Project-relative path under public/ (e.g. 'archival/demo-harbor-plate.jpg'). */
  src: z.string().min(1),
  format: ArchivalImageFormatSchema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  hasAlpha: z.boolean().default(false),
  provenance: ArchivalProvenanceSchema,
});

export const CropBoxSchema = z.object({
  x: z.number().min(0).max(0.95).default(0),
  y: z.number().min(0).max(0.95).default(0),
  width: z.number().gt(0.05).max(1).default(1),
  height: z.number().gt(0.05).max(1).default(1),
});

export const AnchorPointSchema = z.object({
  x: z.number().min(0).max(1).default(0.5),
  y: z.number().min(0).max(1).default(0.5),
});

export const Transform2DSchema = z.object({
  x: z.number().default(960),
  y: z.number().default(540),
  scale: z.number().positive().default(1),
  rotationDeg: z.number().default(0),
  opacity: z.number().min(0).max(1).default(1),
});

export const MaskSpecSchema = z.object({
  kind: z.enum(['none', 'linear', 'radial', 'inset']).default('none'),
  angleDeg: z.number().default(0),
  feather: z.number().min(0).max(0.5).default(0.08),
  startFrame: z.number().int().min(0).default(0),
  durationFrames: z.number().int().positive().default(24),
  reverse: z.boolean().default(false),
});

export const CutoutEntranceSchema = z.enum([
  'none',
  'fade',
  'slide-up',
  'slide-left',
  'slide-right',
  'scale-pop',
  'paper-drop',
]);

export const CutoutStyleSchema = z.object({
  outlineColor: z.string().optional(),
  outlineWidth: z.number().min(0).max(20).default(0),
  shadowBlur: z.number().min(0).max(80).default(24),
  shadowOffsetY: z.number().default(14),
  shadowOpacity: z.number().min(0).max(1).default(0.45),
});

export const ArchivalGradeSchema = z.object({
  sepia: z.number().min(0).max(1).default(0),
  grain: z.number().min(0).max(1).default(0),
  vignette: z.number().min(0).max(1).default(0),
  paperOverlay: z.number().min(0).max(1).default(0),
  contrast: z.number().min(0.5).max(2).default(1),
  saturation: z.number().min(0).max(2).default(1),
});

export const KenBurnsSpecSchema = z.object({
  startScale: z.number().min(1).max(3).default(1.06),
  endScale: z.number().min(1).max(3).default(1.18),
  /** Pan offsets in composition pixels (centered at 0,0). */
  startX: z.number().default(0),
  endX: z.number().default(-36),
  startY: z.number().default(0),
  endY: z.number().default(-18),
  easing: z.enum(['linear', 'cubicInOut', 'editorialOut']).default('cubicInOut'),
});

export const ArchivalLayerSchema = z.object({
  id: z.string().min(1),
  asset: ArchivalAssetSchema,
  zIndex: z.number().int().default(1),
  /** Depth multiplier for parallax camera motion (0 = static, 1 = foreground). */
  parallaxDepth: z.number().min(0).max(1.5).default(0.25),
  /** Whether this layer must cover the full 1920x1080 frame without exposing edges. */
  fullBleed: z.boolean().default(false),
  crop: CropBoxSchema.optional(),
  anchor: AnchorPointSchema.optional(),
  transform: Transform2DSchema.default({
    x: 960,
    y: 540,
    scale: 1,
    rotationDeg: 0,
    opacity: 1,
  }),
  displayWidth: z.number().positive().optional(),
  displayHeight: z.number().positive().optional(),
  entrance: CutoutEntranceSchema.default('fade'),
  entranceStartFrame: z.number().int().min(0).default(0),
  entranceDurationFrames: z.number().int().positive().default(24),
  cutoutStyle: CutoutStyleSchema.optional(),
  mask: MaskSpecSchema.optional(),
  grade: ArchivalGradeSchema.optional(),
  kenBurns: KenBurnsSpecSchema.optional(),
  label: z.string().optional(),
});

export const DocumentHighlightSchema = z.object({
  id: z.string().min(1),
  /** Normalized 0..1 box relative to the document card body. */
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().gt(0).max(1),
  height: z.number().gt(0).max(1),
  color: z.string().default('rgba(229, 183, 91, 0.38)'),
  startFrame: z.number().int().min(0).default(15),
  durationFrames: z.number().int().positive().default(24),
  calloutLabel: z.string().optional(),
});

export const DocumentSpecSchema = z.object({
  masthead: z.string().min(1),
  dateLabel: z.string().min(1),
  headline: z.string().min(1),
  subheadline: z.string().optional(),
  bodyLines: z.array(z.string()).min(1),
  authenticity: ArchivalAuthenticitySchema.default('demonstration-layout'),
  attribution: z.string().min(1),
  stampAsset: ArchivalAssetSchema.optional(),
  backgroundAsset: ArchivalAssetSchema.optional(),
  highlights: z.array(DocumentHighlightSchema).default([]),
  paperTone: z.enum(['ivory', 'newsprint', 'dark-dossier']).default('ivory'),
});

export const SplitComparisonSpecSchema = z.object({
  leftAsset: ArchivalAssetSchema,
  rightAsset: ArchivalAssetSchema,
  leftLabel: z.string().min(1),
  rightLabel: z.string().min(1),
  leftSublabel: z.string().optional(),
  rightSublabel: z.string().optional(),
  orientation: z.enum(['vertical', 'horizontal']).default('vertical'),
  startPercent: z.number().min(0).max(100).default(18),
  endPercent: z.number().min(0).max(100).default(82),
  startFrame: z.number().int().min(0).default(16),
  durationFrames: z.number().int().positive().default(70),
  leftGrade: ArchivalGradeSchema.optional(),
  rightGrade: ArchivalGradeSchema.optional(),
});

export const CollageTextBlockSchema = z.object({
  id: z.string().min(1),
  kicker: z.string().optional(),
  heading: z.string().min(1),
  body: z.string().optional(),
  x: z.number(),
  y: z.number(),
  maxWidth: z.number().positive().default(560),
  startFrame: z.number().int().min(0).default(12),
  accent: z.enum(['gold', 'conflict']).default('gold'),
});

export const MapCollageSpecSchema = z.object({
  region: z.string().default('hormuz'),
  mapStyle: z.enum(['satellite', 'strategic-dark', 'historical-paper']).default('historical-paper'),
  mapZoomStart: z.number().positive().default(1.08),
  mapZoomEnd: z.number().positive().default(1.22),
  cutoutLayers: z.array(ArchivalLayerSchema).default([]),
  textBlocks: z.array(CollageTextBlockSchema).default([]),
  grade: ArchivalGradeSchema.optional(),
});

export const ArchivalSceneSpecSchema = z.object({
  mode: z.enum([
    'ken-burns',
    'cutout-layers',
    'document-reveal',
    'split-compare',
    'map-collage',
  ]),
  backgroundColor: z.string().optional(),
  /** Optional camera parallax travel across the scene in pixels. */
  cameraPanX: z.number().default(0),
  cameraPanY: z.number().default(0),
  grade: ArchivalGradeSchema.optional(),
  layers: z.array(ArchivalLayerSchema).default([]),
  document: DocumentSpecSchema.optional(),
  splitComparison: SplitComparisonSpecSchema.optional(),
  mapCollage: MapCollageSpecSchema.optional(),
  /** Map of asset.id -> replacement src (or full ArchivalAsset) for data-only swapping. */
  assetOverrides: z
    .record(
      z.string(),
      z.union([
        z.string().min(1),
        ArchivalAssetSchema.partial().extend({ src: z.string().min(1) }),
      ])
    )
    .optional(),
  showAuthenticityBadge: z.boolean().default(true),
});

export type ArchivalAsset = z.infer<typeof ArchivalAssetSchema>;
export type ArchivalGrade = z.infer<typeof ArchivalGradeSchema>;
export type ArchivalLayer = z.infer<typeof ArchivalLayerSchema>;
export type ArchivalSceneSpec = z.infer<typeof ArchivalSceneSpecSchema>;
export type DocumentSpec = z.infer<typeof DocumentSpecSchema>;
export type SplitComparisonSpec = z.infer<typeof SplitComparisonSpecSchema>;
export type MapCollageSpec = z.infer<typeof MapCollageSpecSchema>;
export type KenBurnsSpec = z.infer<typeof KenBurnsSpecSchema>;
export type MaskSpec = z.infer<typeof MaskSpecSchema>;

export interface ParallaxCoverageResult {
  valid: boolean;
  minRequiredScale: number;
  actualMinScale: number;
  exposedEdgePx: number;
  reason?: string;
}

/**
 * Validates that a full-bleed Ken Burns or parallax layer never exposes blank
 * canvas edges anywhere along its pan/zoom travel.
 */
export function validateParallaxCoverage(params: {
  viewportWidth?: number;
  viewportHeight?: number;
  startScale: number;
  endScale: number;
  maxAbsPanX: number;
  maxAbsPanY: number;
}): ParallaxCoverageResult {
  const vw = params.viewportWidth ?? 1920;
  const vh = params.viewportHeight ?? 1080;
  const actualMinScale = Math.min(params.startScale, params.endScale);

  // For a centered 100%-sized cover element scaled by S and translated by (panX, panY),
  // edge clearance is (S - 1) * vw / 2 >= |panX| and (S - 1) * vh / 2 >= |panY|.
  const reqScaleX = 1 + (2 * Math.abs(params.maxAbsPanX)) / vw;
  const reqScaleY = 1 + (2 * Math.abs(params.maxAbsPanY)) / vh;
  const minRequiredScale = Math.max(1, reqScaleX, reqScaleY);

  const gapX = Math.max(0, Math.abs(params.maxAbsPanX) - ((actualMinScale - 1) * vw) / 2);
  const gapY = Math.max(0, Math.abs(params.maxAbsPanY) - ((actualMinScale - 1) * vh) / 2);
  const exposedEdgePx = Math.max(gapX, gapY);

  if (exposedEdgePx > 0.5) {
    return {
      valid: false,
      minRequiredScale: Number(minRequiredScale.toFixed(4)),
      actualMinScale,
      exposedEdgePx: Number(exposedEdgePx.toFixed(2)),
      reason: `Layer scale ${actualMinScale.toFixed(3)} exposes ~${exposedEdgePx.toFixed(1)}px of blank edge; increase min scale to >= ${minRequiredScale.toFixed(3)} or reduce pan.`,
    };
  }

  return {
    valid: true,
    minRequiredScale: Number(minRequiredScale.toFixed(4)),
    actualMinScale,
    exposedEdgePx: 0,
  };
}

/**
 * Clamps pan offsets to the safe region guaranteed to never expose empty edges
 * for a given scale and viewport size.
 */
export function clampSafePan(
  panX: number,
  panY: number,
  scale: number,
  viewportWidth = 1920,
  viewportHeight = 1080
): { x: number; y: number } {
  const maxPanX = Math.max(0, ((scale - 1) * viewportWidth) / 2);
  const maxPanY = Math.max(0, ((scale - 1) * viewportHeight) / 2);
  return {
    x: Math.max(-maxPanX, Math.min(maxPanX, panX)),
    y: Math.max(-maxPanY, Math.min(maxPanY, panY)),
  };
}

/**
 * Pure data-only helper that swaps an ArchivalAsset inside an ArchivalSceneSpec
 * without modifying any React component code.
 */
export function replaceArchivalAsset(
  scene: ArchivalSceneSpec,
  assetId: string,
  replacement: string | (Partial<ArchivalAsset> & { src: string })
): ArchivalSceneSpec {
  const apply = (asset: ArchivalAsset): ArchivalAsset => {
    if (asset.id !== assetId) return asset;
    if (typeof replacement === 'string') {
      return { ...asset, src: replacement };
    }
    return {
      ...asset,
      ...replacement,
      provenance: replacement.provenance
        ? { ...asset.provenance, ...replacement.provenance }
        : asset.provenance,
    };
  };

  return {
    ...scene,
    layers: scene.layers.map((layer) => ({
      ...layer,
      asset: apply(layer.asset),
    })),
    document: scene.document
      ? {
          ...scene.document,
          stampAsset: scene.document.stampAsset
            ? apply(scene.document.stampAsset)
            : undefined,
          backgroundAsset: scene.document.backgroundAsset
            ? apply(scene.document.backgroundAsset)
            : undefined,
        }
      : undefined,
    splitComparison: scene.splitComparison
      ? {
          ...scene.splitComparison,
          leftAsset: apply(scene.splitComparison.leftAsset),
          rightAsset: apply(scene.splitComparison.rightAsset),
        }
      : undefined,
    mapCollage: scene.mapCollage
      ? {
          ...scene.mapCollage,
          cutoutLayers: scene.mapCollage.cutoutLayers.map((layer) => ({
            ...layer,
            asset: apply(layer.asset),
          })),
        }
      : undefined,
  };
}

/**
 * Resolves scene.assetOverrides onto an ArchivalSceneSpec deterministically.
 */
export function resolveArchivalAssetOverrides(
  scene: ArchivalSceneSpec
): ArchivalSceneSpec {
  if (!scene.assetOverrides) return scene;
  let resolved = scene;
  for (const [assetId, replacement] of Object.entries(scene.assetOverrides)) {
    resolved = replaceArchivalAsset(resolved, assetId, replacement);
  }
  return resolved;
}

export function formatAuthenticityBadge(
  authenticity: z.infer<typeof ArchivalAuthenticitySchema>
): string {
  switch (authenticity) {
    case 'authentic-archival':
      return 'ARCHIVAL SOURCE';
    case 'generated-illustration':
      return 'ILLUSTRATION';
    case 'reconstructed-example':
      return 'RECONSTRUCTED EXAMPLE';
    case 'demonstration-layout':
    default:
      return 'DEMONSTRATION LAYOUT';
  }
}
