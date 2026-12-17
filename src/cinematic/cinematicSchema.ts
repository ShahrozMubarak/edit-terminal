import { z } from 'zod';

export const CinematicTemplateIdSchema = z.enum([
  'hero-focus',
  'split-reveal',
  'process-sequence',
  'warning-spotlight',
  'editorial-closing',
]);

export type CinematicTemplateId = z.infer<typeof CinematicTemplateIdSchema>;

export const CinematicVisualKindSchema = z.enum([
  'svg-illustration',
  'threejs-scene',
  'external-artwork',
]);

export const CinematicVisualSpecSchema = z.object({
  kind: CinematicVisualKindSchema.default('svg-illustration'),
  illustrationId: z.string().optional(),
  threeSceneId: z.string().optional(),
  /** Optional external artwork path (e.g. ChatGPT Work PNG/WebP/SVG under public/). */
  heroAssetPath: z.string().optional(),
  heroScale: z.number().min(0.4).max(2.2).default(1),
  accentTone: z.enum(['gold', 'conflict', 'teal', 'amber']).default('gold'),
});

export type CinematicVisualSpec = z.infer<typeof CinematicVisualSpecSchema>;

export const CinematicStageItemSchema = z.object({
  step: z.string().min(1),
  title: z.string().min(1),
  detail: z.string().min(1),
  accent: z.enum(['gold', 'conflict', 'neutral']).default('neutral'),
});

export type CinematicStageItem = z.infer<typeof CinematicStageItemSchema>;

export const CinematicCameraSpecSchema = z.object({
  startZoom: z.number().min(0.8).max(2.0).default(1.0),
  endZoom: z.number().min(0.8).max(2.0).default(1.08),
  panX: z.number().min(-240).max(240).default(0),
  panY: z.number().min(-180).max(180).default(0),
  tiltDeg: z.number().min(-6).max(6).default(0),
});

export const CinematicLightingSpecSchema = z.object({
  spotlightX: z.number().min(0).max(100).default(50),
  spotlightY: z.number().min(0).max(100).default(44),
  intensity: z.number().min(0).max(1).default(0.75),
  vignette: z.number().min(0).max(1).default(0.65),
  grainOpacity: z.number().min(0).max(0.2).default(0.045),
});

export const CinematicSceneSpecSchema = z.object({
  template: CinematicTemplateIdSchema,
  tone: z.enum(['dark-slate', 'warm-ivory']).default('dark-slate'),
  kicker: z.string().optional(),
  headline: z.string().min(1),
  subtitle: z.string().optional(),
  highlightWords: z.array(z.string()).default([]),
  callout: z
    .object({
      label: z.string().min(1),
      value: z.string().optional(),
      detail: z.string().optional(),
    })
    .optional(),
  stages: z.array(CinematicStageItemSchema).optional(),
  visual: CinematicVisualSpecSchema,
  camera: CinematicCameraSpecSchema.optional(),
  lighting: CinematicLightingSpecSchema.optional(),
  medicalDisclaimer: z.string().optional(),
  sourceLabel: z.string().optional(),
});

export type CinematicSceneSpec = z.infer<typeof CinematicSceneSpecSchema>;
