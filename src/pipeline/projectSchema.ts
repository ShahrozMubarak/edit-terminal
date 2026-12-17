import { z } from 'zod';
import { ArchivalSceneSpecSchema } from '../archival/archivalSchema';
import { CinematicSceneSpecSchema } from '../cinematic/cinematicSchema';
import { CaptionCueSchema } from '../graphics/captions';
import { GraphicsSceneSpecSchema } from '../graphics/graphicsSchema';
import {
  CameraSpecSchema,
  CanvasLayerSchema,
  CartoonSceneSpecSchema,
  CharacterConfigSchema,
  DataBriefingSpecSchema,
  EarthSceneSpecSchema,
  GeoSceneSpecSchema,
  OverlaySpecSchema,
  SceneTypeSchema,
  TransitionSpecSchema,
} from '../schemas/episode';
import { ThemeIdSchema, ThemeOverridesSchema } from '../theme/themes';

export const ProjectMetaSchema = z.object({
  schemaVersion: z.literal('1.0.0').default('1.0.0'),
  projectId: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]{1,62}$/, 'projectId must be lowercase alphanumeric + hyphens'),
  title: z.string().min(1),
  description: z.string().default(''),
  fps: z.number().int().positive().default(30),
  width: z.number().int().positive().default(1920),
  height: z.number().int().positive().default(1080),
  themeId: ThemeIdSchema.default('dark-documentary'),
  themeOverrides: ThemeOverridesSchema.optional(),
  defaultRegion: z.string().default('hormuz'),
  revision: z.number().int().min(1).default(1),
  createdAt: z.string(),
  updatedAt: z.string(),
  archived: z.boolean().default(false),
});

export const SourceRecordSchema = z.object({
  id: z.string().min(1),
  claim: z.string().min(1),
  source: z.string().min(1),
  date: z.string().optional(),
  units: z.string().optional(),
  scope: z.string().optional(),
  url: z.string().optional(),
  verified: z.boolean().default(false),
  isDemoData: z.boolean().default(false),
});

export const SourcesLedgerSchema = z.object({
  schemaVersion: z.literal('1.0.0').default('1.0.0'),
  records: z.array(SourceRecordSchema).default([]),
});

export const NarrationTrackSchema = z.object({
  schemaVersion: z.literal('1.0.0').default('1.0.0'),
  voiceType: z.enum(['user-supplied', 'local-provisional', 'none']).default('none'),
  voiceNotes: z.string().default(''),
  masterAudioPath: z.string().optional(),
  musicTrackPath: z.string().optional(),
  musicGain: z.number().min(0).max(1).default(0.18),
  musicDuckGain: z.number().min(0).max(1).default(0.08),
  timingSource: z.enum(['supplied', 'manual', 'estimated']).default('manual'),
  cues: z.array(CaptionCueSchema).default([]),
});

export const StoryboardSceneSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  durationSeconds: z.number().positive(),
  /** Exact excerpt of script spoken during this scene (independent of visual instructions). */
  narrationExcerpt: z.string().default(''),
  /** Directorial visual instructions for editors or AI agents. */
  visualInstructions: z.string().default(''),
  sceneType: SceneTypeSchema,
  locked: z.boolean().default(false),
  /** Optional explicit audio clip path (project-relative under public/ or projects/<id>/). */
  audioClipPath: z.string().optional(),
  audioDelayFrames: z.number().int().min(0).default(8),
  audioSourceOffsetSeconds: z.number().min(0).default(0),
  sfxPath: z.string().optional(),
  sfxDelayFrames: z.number().int().min(0).default(0),
  geo: GeoSceneSpecSchema.optional(),
  earth: EarthSceneSpecSchema.optional(),
  cartoon: CartoonSceneSpecSchema.optional(),
  archival: ArchivalSceneSpecSchema.optional(),
  graphics: GraphicsSceneSpecSchema.optional(),
  cinematic: CinematicSceneSpecSchema.optional(),
  camera: CameraSpecSchema.optional(),
  character: CharacterConfigSchema.optional(),
  dataBriefing: DataBriefingSpecSchema.optional(),
  overlays: OverlaySpecSchema,
  canvasLayers: z.array(CanvasLayerSchema).optional(),
  requiredAssets: z.array(z.string()).default([]),
  sourceIds: z.array(z.string()).default([]),
  transitionOut: TransitionSpecSchema.optional(),
});

export const StoryboardSchema = z.object({
  schemaVersion: z.literal('1.0.0').default('1.0.0'),
  scenes: z.array(StoryboardSceneSchema).min(1),
});

export const AssetRequestSchema = z.object({
  assetId: z.string().min(1),
  requestedBySceneId: z.string().min(1),
  reason: z.string().min(1),
  suggestedPath: z.string().optional(),
  status: z.enum(['missing', 'resolved']).default('missing'),
});

export const AudioPlanItemSchema = z.object({
  id: z.string(),
  kind: z.enum(['narration', 'music', 'sfx']),
  path: z.string(),
  startSeconds: z.number().min(0),
  durationSeconds: z.number().positive(),
  sourceOffsetSeconds: z.number().min(0).default(0),
  gain: z.number().min(0).max(2).default(1),
  fadeInSeconds: z.number().min(0).default(0),
  fadeOutSeconds: z.number().min(0).default(0),
});

export const AudioPlanSchema = z.object({
  totalDurationSeconds: z.number().positive(),
  sampleRate: z.number().int().default(48000),
  channels: z.number().int().default(2),
  duckingWindows: z
    .array(z.object({ startSeconds: z.number(), endSeconds: z.number() }))
    .default([]),
  items: z.array(AudioPlanItemSchema).default([]),
});

export const PipelineDiagnosticsSchema = z.object({
  valid: z.boolean(),
  missingAssets: z.array(AssetRequestSchema).default([]),
  unsupportedFields: z.array(z.string()).default([]),
  unresolvedFacts: z.array(z.string()).default([]),
  incompleteAlignments: z.array(z.string()).default([]),
});

export type ProjectMeta = z.infer<typeof ProjectMetaSchema>;
export type SourceRecord = z.infer<typeof SourceRecordSchema>;
export type SourcesLedger = z.infer<typeof SourcesLedgerSchema>;
export type NarrationTrack = z.infer<typeof NarrationTrackSchema>;
export type StoryboardScene = z.infer<typeof StoryboardSceneSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;
export type AssetRequest = z.infer<typeof AssetRequestSchema>;
export type AudioPlan = z.infer<typeof AudioPlanSchema>;
export type PipelineDiagnostics = z.infer<typeof PipelineDiagnosticsSchema>;

