import { z } from 'zod';
import { BRAND } from './brand';

export const ThemeIdSchema = z.enum([
  'dark-documentary',
  'historical-paper',
  'cartoon-editorial',
]);

export type ThemeId = z.infer<typeof ThemeIdSchema>;

export const LocalFontFaceSchema = z.object({
  family: z.string().min(1),
  /** Project-relative path under public/ (e.g. 'fonts/Inter-Regular.woff2'). */
  src: z.string().min(1),
  weight: z.union([z.number().int(), z.string()]).default(400),
  style: z.enum(['normal', 'italic']).default('normal'),
  license: z.string().min(1),
  source: z.string().min(1),
});

export const GeoStudioThemeSchema = z.object({
  id: ThemeIdSchema,
  name: z.string().min(1),
  colors: z.object({
    background: z.string(),
    surface: z.string(),
    surfaceOverlay: z.string(),
    primaryText: z.string(),
    mutedText: z.string(),
    border: z.string(),
    goldAccent: z.string(),
    conflictAccent: z.string(),
    land: z.string(),
    water: z.string(),
    captionBg: z.string(),
    captionText: z.string(),
    captionHighlight: z.string(),
    citationBg: z.string(),
    citationText: z.string(),
  }),
  fonts: z.object({
    display: z.string(),
    sans: z.string(),
    mono: z.string(),
    localFaces: z.array(LocalFontFaceSchema).default([]),
  }),
  typeScale: z.object({
    displayPx: z.number().min(48).max(110),
    headlinePx: z.number().min(36).max(80),
    subheadPx: z.number().min(20).max(40),
    bodyPx: z.number().min(18).max(32),
    captionPx: z.number().min(20).max(34),
    citationPx: z.number().min(13).max(20),
    mapLabelPx: z.number().min(14).max(28),
  }),
  weights: z.object({
    display: z.number().int().default(700),
    heading: z.number().int().default(700),
    body: z.number().int().default(500),
    mono: z.number().int().default(600),
  }),
  spacing: z.object({
    safeX: z.number().int().default(80),
    safeY: z.number().int().default(64),
    panelPadding: z.number().int().default(28),
    cardRadius: z.number().int().default(8),
  }),
  strokes: z.object({
    panelBorderPx: z.number().min(1).max(6).default(1),
    accentBarPx: z.number().min(2).max(8).default(4),
    chartLinePx: z.number().min(2).max(6).default(3),
  }),
  motion: z.object({
    settleFrames: z.number().int().min(6).max(45).default(22),
    staggerFrames: z.number().int().min(1).max(12).default(3),
    defaultTransitionFrames: z.number().int().min(8).max(45).default(15),
  }),
});

export type GeoStudioTheme = z.infer<typeof GeoStudioThemeSchema>;

export const THEME_PRESETS: Record<ThemeId, GeoStudioTheme> = {
  'dark-documentary': GeoStudioThemeSchema.parse({
    id: 'dark-documentary',
    name: 'Dark Documentary (Navy & Gold)',
    colors: {
      background: BRAND.colors.background,
      surface: BRAND.colors.secondaryBackground,
      surfaceOverlay: 'rgba(16, 31, 51, 0.92)',
      primaryText: BRAND.colors.primaryText,
      mutedText: BRAND.colors.mutedText,
      border: BRAND.colors.borderSubtle,
      goldAccent: BRAND.colors.goldAccent,
      conflictAccent: BRAND.colors.conflictAccent,
      land: BRAND.colors.land,
      water: '#0B1D33',
      captionBg: 'rgba(10, 22, 38, 0.92)',
      captionText: '#F8FAFC',
      captionHighlight: '#E5B75B',
      citationBg: 'rgba(16, 31, 51, 0.88)',
      citationText: '#CBD5E1',
    },
    fonts: {
      display: BRAND.fonts.displaySerif,
      sans: BRAND.fonts.uiSans,
      mono: BRAND.fonts.mono,
      localFaces: [],
    },
    typeScale: {
      displayPx: 70,
      headlinePx: 50,
      subheadPx: 25,
      bodyPx: 22,
      captionPx: 24,
      citationPx: 14,
      mapLabelPx: 18,
    },
    weights: { display: 700, heading: 700, body: 500, mono: 600 },
    spacing: { safeX: 80, safeY: 64, panelPadding: 28, cardRadius: 8 },
    strokes: { panelBorderPx: 1, accentBarPx: 4, chartLinePx: 3 },
    motion: { settleFrames: 22, staggerFrames: 3, defaultTransitionFrames: 15 },
  }),

  'historical-paper': GeoStudioThemeSchema.parse({
    id: 'historical-paper',
    name: 'Historical Paper (Ivory & Sepia Ink)',
    colors: {
      background: '#EFE6D5',
      surface: '#F7F1E3',
      surfaceOverlay: 'rgba(247, 241, 227, 0.94)',
      primaryText: '#1A232E',
      mutedText: '#4F5B66',
      border: 'rgba(42, 54, 68, 0.22)',
      goldAccent: '#9E6E1E',
      conflictAccent: '#A63A3A',
      land: '#D6C7AA',
      water: '#C2CFD6',
      captionBg: 'rgba(26, 35, 46, 0.92)',
      captionText: '#F7F1E3',
      captionHighlight: '#E5B75B',
      citationBg: 'rgba(247, 241, 227, 0.92)',
      citationText: '#3A4652',
    },
    fonts: {
      display: "Georgia, 'Times New Roman', serif",
      sans: "'Helvetica Neue', Arial, sans-serif",
      mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, monospace",
      localFaces: [],
    },
    typeScale: {
      displayPx: 68,
      headlinePx: 48,
      subheadPx: 24,
      bodyPx: 22,
      captionPx: 24,
      citationPx: 14,
      mapLabelPx: 18,
    },
    weights: { display: 700, heading: 700, body: 500, mono: 600 },
    spacing: { safeX: 80, safeY: 64, panelPadding: 30, cardRadius: 4 },
    strokes: { panelBorderPx: 2, accentBarPx: 4, chartLinePx: 3 },
    motion: { settleFrames: 24, staggerFrames: 3, defaultTransitionFrames: 18 },
  }),

  'cartoon-editorial': GeoStudioThemeSchema.parse({
    id: 'cartoon-editorial',
    name: 'Cartoon Editorial (Warm Slate & Ink)',
    colors: {
      background: '#162436',
      surface: '#20334A',
      surfaceOverlay: 'rgba(255, 249, 237, 0.96)',
      primaryText: '#FFF9ED',
      mutedText: '#CBD5E1',
      border: '#0A1320',
      goldAccent: '#F0B43A',
      conflictAccent: '#D95B5B',
      land: '#4E6B7E',
      water: '#224563',
      captionBg: 'rgba(10, 19, 32, 0.94)',
      captionText: '#FFF9ED',
      captionHighlight: '#F0B43A',
      citationBg: 'rgba(32, 51, 74, 0.92)',
      citationText: '#E2E8F0',
    },
    fonts: {
      display: "'Trebuchet MS', 'Inter', 'Helvetica Neue', sans-serif",
      sans: "'Inter', 'Helvetica Neue', Arial, sans-serif",
      mono: "'JetBrains Mono', ui-monospace, monospace",
      localFaces: [],
    },
    typeScale: {
      displayPx: 72,
      headlinePx: 50,
      subheadPx: 25,
      bodyPx: 22,
      captionPx: 25,
      citationPx: 14,
      mapLabelPx: 19,
    },
    weights: { display: 800, heading: 700, body: 600, mono: 700 },
    spacing: { safeX: 80, safeY: 64, panelPadding: 28, cardRadius: 12 },
    strokes: { panelBorderPx: 3, accentBarPx: 6, chartLinePx: 4 },
    motion: { settleFrames: 18, staggerFrames: 2, defaultTransitionFrames: 12 },
  }),
};

export const ThemeOverridesSchema = z.object({
  colors: GeoStudioThemeSchema.shape.colors.partial().optional(),
  fonts: GeoStudioThemeSchema.shape.fonts.partial().optional(),
  typeScale: GeoStudioThemeSchema.shape.typeScale.partial().optional(),
});

export type ThemeOverrides = z.infer<typeof ThemeOverridesSchema>;

export function resolveGeoStudioTheme(
  themeId: ThemeId = 'dark-documentary',
  overrides?: ThemeOverrides
): GeoStudioTheme {
  const base = THEME_PRESETS[themeId] ?? THEME_PRESETS['dark-documentary'];
  if (!overrides) return base;
  return GeoStudioThemeSchema.parse({
    ...base,
    colors: { ...base.colors, ...(overrides.colors ?? {}) },
    fonts: { ...base.fonts, ...(overrides.fonts ?? {}) },
    typeScale: { ...base.typeScale, ...(overrides.typeScale ?? {}) },
  });
}

