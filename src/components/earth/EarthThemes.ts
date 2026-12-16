import { BRAND } from '../../theme/brand';

export type EarthThemeId = 'satellite' | 'strategic-dark' | 'historical-paper';
export type EarthQualityProfile = 'low' | 'medium' | 'high';
export type EarthBorderMode = 'modern' | 'coastline-only' | 'none';

export interface EarthQualityConfig {
  segments: number;
  dpr: number;
  overlayCanvasSize: [number, number];
  borderDetail: '50m' | '110m';
  starCount: number;
  useLowTextures: boolean;
}

export const EARTH_QUALITY_CONFIGS: Record<
  EarthQualityProfile,
  EarthQualityConfig
> = {
  low: {
    segments: 48,
    dpr: 1,
    overlayCanvasSize: [1024, 512],
    borderDetail: '110m',
    starCount: 280,
    useLowTextures: true,
  },
  medium: {
    segments: 72,
    dpr: 1,
    overlayCanvasSize: [2048, 1024],
    borderDetail: '50m',
    starCount: 520,
    useLowTextures: false,
  },
  high: {
    segments: 96,
    dpr: 1.5,
    overlayCanvasSize: [2048, 1024],
    borderDetail: '50m',
    starCount: 850,
    useLowTextures: false,
  },
};

export interface EarthTextureSlots {
  day: string;
  lowDay: string;
  night?: string;
  lowNight?: string;
  bump: string;
  lowBump: string;
  specular: string;
  lowSpecular: string;
  clouds: string;
  lowClouds: string;
}

export interface EarthThemeConfig {
  id: EarthThemeId;
  label: string;
  backdropColor: string;
  textures: EarthTextureSlots;
  defaultBorderMode: EarthBorderMode;
  baseBorderColor: string;
  baseBorderOpacity: number;
  atmosphereColor: string;
  atmosphereIntensity: number;
  starColor: string;
  starOpacity: number;
  defaultAmbient: number;
  defaultExposure: number;
  defaultSpecularStrength: number;
  defaultNightLights: number;
  defaultShowClouds: boolean;
  defaultCloudOpacity: number;
  defaultRouteMaritimeColor: string;
  defaultRouteAviationColor: string;
  accentColor: string;
  titleColor: string;
  subtitleColor: string;
  labelColor: string;
  labelHaloColor: string;
  labelFont: string;
  scrimColor: string;
}

export const EARTH_THEMES: Record<EarthThemeId, EarthThemeConfig> = {
  satellite: {
    id: 'satellite',
    label: 'Satellite Cinematic',
    backdropColor: '#030812',
    textures: {
      day: 'maps/v2/satellite-world.jpg',
      lowDay: 'earth/low/satellite-world-1k.jpg',
      night: 'earth/earth-night-2k.jpg',
      lowNight: 'earth/low/earth-night-1k.jpg',
      bump: 'earth/earth-bump-2k.jpg',
      lowBump: 'earth/low/earth-bump-1k.jpg',
      specular: 'earth/earth-specular-2k.jpg',
      lowSpecular: 'earth/low/earth-specular-1k.jpg',
      clouds: 'earth/earth-clouds-2k.png',
      lowClouds: 'earth/low/earth-clouds-1k.png',
    },
    defaultBorderMode: 'modern',
    baseBorderColor: '#CBD5E1',
    baseBorderOpacity: 0.28,
    atmosphereColor: '#4EA8FF',
    atmosphereIntensity: 0.85,
    starColor: '#E2E8F0',
    starOpacity: 0.55,
    defaultAmbient: 0.24,
    defaultExposure: 1.15,
    defaultSpecularStrength: 0.26,
    defaultNightLights: 1.0,
    defaultShowClouds: true,
    defaultCloudOpacity: 0.32,
    defaultRouteMaritimeColor: BRAND.colors.goldAccent,
    defaultRouteAviationColor: '#7DD3FC',
    accentColor: BRAND.colors.goldAccent,
    titleColor: '#F8FAFC',
    subtitleColor: 'rgba(226, 232, 240, 0.84)',
    labelColor: '#F8FAFC',
    labelHaloColor: 'rgba(3, 8, 18, 0.92)',
    labelFont: BRAND.fonts.uiSans,
    scrimColor: 'rgba(3, 8, 18, 0.72)',
  },
  'strategic-dark': {
    id: 'strategic-dark',
    label: 'Dark Strategic Geopolitical',
    backdropColor: '#050C17',
    textures: {
      day: 'maps/v2/strategic-world.jpg',
      lowDay: 'earth/low/strategic-world-1k.jpg',
      night: 'earth/earth-night-2k.jpg',
      lowNight: 'earth/low/earth-night-1k.jpg',
      bump: 'earth/earth-bump-2k.jpg',
      lowBump: 'earth/low/earth-bump-1k.jpg',
      specular: 'earth/earth-specular-2k.jpg',
      lowSpecular: 'earth/low/earth-specular-1k.jpg',
      clouds: 'earth/earth-clouds-2k.png',
      lowClouds: 'earth/low/earth-clouds-1k.png',
    },
    defaultBorderMode: 'modern',
    baseBorderColor: '#94A3B8',
    baseBorderOpacity: 0.36,
    atmosphereColor: '#38BDF8',
    atmosphereIntensity: 0.56,
    starColor: '#94A3B8',
    starOpacity: 0.32,
    defaultAmbient: 0.58,
    defaultExposure: 1.18,
    defaultSpecularStrength: 0.14,
    defaultNightLights: 0.35,
    defaultShowClouds: false,
    defaultCloudOpacity: 0.12,
    defaultRouteMaritimeColor: BRAND.colors.goldAccent,
    defaultRouteAviationColor: '#38BDF8',
    accentColor: BRAND.colors.goldAccent,
    titleColor: BRAND.colors.primaryText,
    subtitleColor: BRAND.colors.mutedText,
    labelColor: BRAND.colors.primaryText,
    labelHaloColor: 'rgba(5, 12, 23, 0.94)',
    labelFont: BRAND.fonts.uiSans,
    scrimColor: 'rgba(5, 12, 23, 0.76)',
  },
  'historical-paper': {
    id: 'historical-paper',
    label: 'Historical Archival Paper',
    backdropColor: '#19130D',
    textures: {
      day: 'maps/v2/parchment-world.jpg',
      lowDay: 'earth/low/parchment-world-1k.jpg',
      bump: 'earth/earth-bump-2k.jpg',
      lowBump: 'earth/low/earth-bump-1k.jpg',
      specular: 'earth/earth-specular-2k.jpg',
      lowSpecular: 'earth/low/earth-specular-1k.jpg',
      clouds: 'earth/earth-clouds-2k.png',
      lowClouds: 'earth/low/earth-clouds-1k.png',
    },
    defaultBorderMode: 'coastline-only',
    baseBorderColor: '#4A3422',
    baseBorderOpacity: 0.52,
    atmosphereColor: '#D6AA72',
    atmosphereIntensity: 0.42,
    starColor: '#D6C4A4',
    starOpacity: 0.2,
    defaultAmbient: 0.68,
    defaultExposure: 1.04,
    defaultSpecularStrength: 0.04,
    defaultNightLights: 0,
    defaultShowClouds: false,
    defaultCloudOpacity: 0,
    defaultRouteMaritimeColor: '#9E312B',
    defaultRouteAviationColor: '#C59A5A',
    accentColor: '#D6A45B',
    titleColor: '#F5EBD8',
    subtitleColor: '#D6C4A4',
    labelColor: '#F5EBD8',
    labelHaloColor: 'rgba(28, 20, 12, 0.9)',
    labelFont: BRAND.fonts.displaySerif,
    scrimColor: 'rgba(25, 19, 13, 0.74)',
  },
};

export interface EarthTextureOverrides {
  day?: string;
  night?: string;
  bump?: string;
  specular?: string;
  clouds?: string;
}

export function resolveEarthTexturePaths(
  themeId: EarthThemeId,
  quality: EarthQualityProfile,
  overrides?: EarthTextureOverrides
): {
  day: string;
  night?: string;
  bump: string;
  specular: string;
  clouds: string;
} {
  const theme = EARTH_THEMES[themeId];
  const low = EARTH_QUALITY_CONFIGS[quality].useLowTextures;
  return {
    day: overrides?.day ?? (low ? theme.textures.lowDay : theme.textures.day),
    night:
      overrides?.night ??
      (low ? theme.textures.lowNight : theme.textures.night),
    bump:
      overrides?.bump ?? (low ? theme.textures.lowBump : theme.textures.bump),
    specular:
      overrides?.specular ??
      (low ? theme.textures.lowSpecular : theme.textures.specular),
    clouds:
      overrides?.clouds ??
      (low ? theme.textures.lowClouds : theme.textures.clouds),
  };
}
