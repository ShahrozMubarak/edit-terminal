import { z } from 'zod';

export const RIG_PART_IDS = [
  'torso',
  'clothing',
  'head',
  'hair',
  'eyes',
  'eyebrows',
  'mouth',
  'upperArmL',
  'forearmL',
  'handL',
  'upperArmR',
  'forearmR',
  'handR',
  'upperLegL',
  'lowerLegL',
  'footL',
  'upperLegR',
  'lowerLegR',
  'footR',
  'accessory',
  'heldObject',
] as const;

export const RigPartIdSchema = z.enum(RIG_PART_IDS);
export type RigPartId = z.infer<typeof RigPartIdSchema>;

export const Point2DSchema = z.object({
  x: z.number(),
  y: z.number(),
});
export type Point2D = z.infer<typeof Point2DSchema>;

export const RigAssetSpecSchema = z.object({
  kind: z.enum(['procedural-svg', 'svg-file', 'png-file']),
  /** Relative asset path under public/ (passed to staticFile()) when kind is svg-file or png-file. */
  src: z.string().optional(),
  width: z.number().positive(),
  height: z.number().positive(),
  offsetX: z.number().default(0),
  offsetY: z.number().default(0),
  /** Optional variant key interpreted by built-in procedural renderer. */
  shape: z.string().optional(),
});
export type RigAssetSpec = z.infer<typeof RigAssetSpecSchema>;

export const RigPartSpecSchema = z.object({
  id: RigPartIdSchema,
  /** Parent bone slot (null for root 'torso'). */
  parent: RigPartIdSchema.nullable(),
  /** Offset from parent's pivot where this bone attaches in unrotated parent space. */
  joint: Point2DSchema,
  /** Local pixel coordinate inside the part's asset box representing its rotation pivot. */
  pivot: Point2DSchema,
  zIndex: z.number().int(),
  asset: RigAssetSpecSchema,
  visible: z.boolean().default(true),
});
export type RigPartSpec = z.infer<typeof RigPartSpecSchema>;

export const PartPoseTransformSchema = z.object({
  rotationDeg: z.number().default(0),
  scaleX: z.number().default(1),
  scaleY: z.number().default(1),
  offsetX: z.number().default(0),
  offsetY: z.number().default(0),
});
export type PartPoseTransform = z.infer<typeof PartPoseTransformSchema>;

export const RigPoseSchema = z.object({
  rootX: z.number().default(0),
  rootY: z.number().default(0),
  rootScaleX: z.number().default(1),
  rootScaleY: z.number().default(1),
  parts: z
    .record(z.string(), PartPoseTransformSchema.optional())
    .refine(
      (rec) => Object.keys(rec).every((k) => (RIG_PART_IDS as readonly string[]).includes(k)),
      'Unknown rig part key'
    )
    .default({}),
});
export type RigPose = z.infer<typeof RigPoseSchema>;

export const CharacterPaletteSchema = z.object({
  skin: z.string(),
  hair: z.string(),
  primaryCoat: z.string(),
  secondaryTrim: z.string(),
  shirt: z.string(),
  trousers: z.string(),
  shoes: z.string(),
  outline: z.string(),
});
export type CharacterPalette = z.infer<typeof CharacterPaletteSchema>;

export const CharacterProvenanceSchema = z.object({
  author: z.string(),
  license: z.string(),
  commercialUse: z.boolean(),
  notes: z.string().optional(),
});

export const ClothingVariantSchema = z.object({
  id: z.string(),
  label: z.string(),
  primaryCoat: z.string().optional(),
  secondaryTrim: z.string().optional(),
  shirt: z.string().optional(),
  trousers: z.string().optional(),
  coatAssetOverride: RigAssetSpecSchema.optional(),
});

export const AccessoryVariantSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.enum(['none', 'glasses', 'crown', 'peaked-cap', 'beret', 'monocle', 'hardhat', 'custom-file']),
  src: z.string().optional(),
  color: z.string().optional(),
  offsetY: z.number().optional(),
});

export const CharacterManifestSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  dimensions: z.object({
    viewBoxWidth: z.number().positive(),
    viewBoxHeight: z.number().positive(),
    groundY: z.number(),
    rootAnchor: Point2DSchema,
    headScale: z.number().positive().default(1),
    torsoWidthScale: z.number().positive().default(1),
    limbLengthScale: z.number().positive().default(1),
  }),
  palette: CharacterPaletteSchema,
  parts: z.array(RigPartSpecSchema).min(1),
  attachmentPoints: z.object({
    leftHand: Point2DSchema,
    rightHand: Point2DSchema,
    headTop: Point2DSchema,
    eyesCenter: Point2DSchema,
    mouthCenter: Point2DSchema,
  }),
  defaultPose: RigPoseSchema,
  expressions: z.array(z.string()).min(1),
  mouthShapes: z.array(z.string()).min(1),
  supportedAnimations: z.array(z.string()).min(1),
  accessories: z.array(AccessoryVariantSchema).default([]),
  clothingVariants: z.array(ClothingVariantSchema).default([]),
  provenance: CharacterProvenanceSchema,
});

export type CharacterManifest = z.infer<typeof CharacterManifestSchema>;

export interface SolvedRigPart {
  part: RigPartSpec;
  jointWorldX: number;
  jointWorldY: number;
  worldRotationDeg: number;
  worldScaleX: number;
  worldScaleY: number;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * Computes hierarchical Forward Kinematics world transforms for every bone in a character rig.
 * Guarantees child sockets stay mathematically connected to rotated/scaled parent bones.
 */
export function solveForwardKinematics(
  manifest: CharacterManifest,
  pose: RigPose = manifest.defaultPose
): Map<RigPartId, SolvedRigPart> {
  const byId = new Map<RigPartId, RigPartSpec>();
  for (const part of manifest.parts) {
    byId.set(part.id, part);
  }

  const solved = new Map<RigPartId, SolvedRigPart>();

  const resolve = (id: RigPartId): SolvedRigPart | undefined => {
    const existing = solved.get(id);
    if (existing) return existing;
    const spec = byId.get(id);
    if (!spec) return undefined;

    const pTransform = pose.parts?.[id];
    const localRot = pTransform?.rotationDeg ?? 0;
    const localScaleX = pTransform?.scaleX ?? 1;
    const localScaleY = pTransform?.scaleY ?? 1;
    const localOffX = pTransform?.offsetX ?? 0;
    const localOffY = pTransform?.offsetY ?? 0;

    if (!spec.parent) {
      const rootNode: SolvedRigPart = {
        part: spec,
        jointWorldX: manifest.dimensions.rootAnchor.x + (pose.rootX ?? 0) + localOffX,
        jointWorldY: manifest.dimensions.rootAnchor.y + (pose.rootY ?? 0) + localOffY,
        worldRotationDeg: localRot,
        worldScaleX: (pose.rootScaleX ?? 1) * localScaleX,
        worldScaleY: (pose.rootScaleY ?? 1) * localScaleY,
      };
      solved.set(id, rootNode);
      return rootNode;
    }

    const parentSolved = resolve(spec.parent);
    if (!parentSolved) {
      const orphanNode: SolvedRigPart = {
        part: spec,
        jointWorldX: manifest.dimensions.rootAnchor.x + spec.joint.x + localOffX,
        jointWorldY: manifest.dimensions.rootAnchor.y + spec.joint.y + localOffY,
        worldRotationDeg: localRot,
        worldScaleX: localScaleX,
        worldScaleY: localScaleY,
      };
      solved.set(id, orphanNode);
      return orphanNode;
    }

    const rad = parentSolved.worldRotationDeg * DEG_TO_RAD;
    const jx = (spec.joint.x + localOffX) * parentSolved.worldScaleX;
    const jy = (spec.joint.y + localOffY) * parentSolved.worldScaleY;
    const rx = jx * Math.cos(rad) - jy * Math.sin(rad);
    const ry = jx * Math.sin(rad) + jy * Math.cos(rad);

    const node: SolvedRigPart = {
      part: spec,
      jointWorldX: parentSolved.jointWorldX + rx,
      jointWorldY: parentSolved.jointWorldY + ry,
      worldRotationDeg: parentSolved.worldRotationDeg + localRot,
      worldScaleX: parentSolved.worldScaleX * localScaleX,
      worldScaleY: parentSolved.worldScaleY * localScaleY,
    };
    solved.set(id, node);
    return node;
  };

  for (const part of manifest.parts) {
    resolve(part.id);
  }

  return solved;
}

/**
 * Pure helper replacing visual assets on selected body parts (e.g. swapping custom GPT PNG/SVG art)
 * without touching joint coordinates, hierarchy, or animation curves.
 */
export function withReplacedPartAssets(
  manifest: CharacterManifest,
  overrides: Partial<Record<RigPartId, Partial<RigAssetSpec> & { pivot?: Point2D }>>
): CharacterManifest {
  return {
    ...manifest,
    parts: manifest.parts.map((part) => {
      const patch = overrides[part.id];
      if (!patch) return part;
      const { pivot, ...assetPatch } = patch;
      const nextWidth = assetPatch.width ?? part.asset.width;
      const nextHeight = assetPatch.height ?? part.asset.height;
      const scaledPivot = pivot ?? {
        x: part.pivot.x * (nextWidth / part.asset.width),
        y: part.pivot.y * (nextHeight / part.asset.height),
      };
      return {
        ...part,
        pivot: scaledPivot,
        asset: {
          ...part.asset,
          ...assetPatch,
        },
      };
    }),
  };
}
