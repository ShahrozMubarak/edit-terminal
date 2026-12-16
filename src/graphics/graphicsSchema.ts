import { z } from 'zod';
import { CaptionCueSchema } from './captions';

export const GraphicsSceneSpecSchema = z.object({
  mode: z.enum([
    'title-showcase',
    'data-comparison',
    'timeline-editorial',
    'closing-slate',
  ]),
  kicker: z.string().optional(),
  headline: z.string().min(1),
  subtitle: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  chapterNumber: z.string().optional(),
  chapterTitle: z.string().optional(),
  chapterSubtitle: z.string().optional(),
  lowerThird: z
    .object({
      roleTag: z.string(),
      name: z.string(),
      affiliation: z.string(),
      accent: z.enum(['gold', 'conflict']).default('gold'),
    })
    .optional(),
  stat: z
    .object({
      label: z.string(),
      value: z.number(),
      unit: z.string(),
      decimals: z.number().int().min(0).max(3).optional(),
      source: z.string(),
      isDemoData: z.boolean().default(false),
    })
    .optional(),
  bars: z
    .object({
      title: z.string(),
      unit: z.string(),
      source: z.string(),
      isDemoData: z.boolean().default(false),
      items: z
        .array(
          z.object({
            label: z.string(),
            value: z.number().nonnegative(),
            highlight: z.boolean().optional(),
          })
        )
        .min(1),
    })
    .optional(),
  areaComparison: z
    .object({
      title: z.string(),
      unit: z.string(),
      source: z.string(),
      isDemoData: z.boolean().default(false),
      items: z
        .array(
          z.object({
            label: z.string(),
            value: z.number().positive(),
            accent: z.enum(['gold', 'conflict', 'neutral']).default('neutral'),
          })
        )
        .min(2),
    })
    .optional(),
  timeline: z
    .object({
      title: z.string(),
      source: z.string(),
      isDemoData: z.boolean().default(false),
      events: z
        .array(
          z.object({
            year: z.string(),
            label: z.string(),
            detail: z.string(),
            highlight: z.boolean().optional(),
          })
        )
        .min(2),
    })
    .optional(),
  closingCredits: z
    .object({
      heading: z.string(),
      lines: z.array(z.string()).min(1),
      nextChapterHint: z.string().optional(),
    })
    .optional(),
  captions: z.array(CaptionCueSchema).optional(),
});

export type GraphicsSceneSpec = z.infer<typeof GraphicsSceneSpecSchema>;

