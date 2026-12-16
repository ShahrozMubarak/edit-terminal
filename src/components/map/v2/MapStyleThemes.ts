import { BRAND } from '../../../theme/brand';

export type MapVisualStyle = 'satellite' | 'strategic-dark' | 'historical-paper';
export type MapBorderMode = 'modern' | 'coastline-only' | 'none';

export interface MapStyleTheme {
  id: MapVisualStyle;
  label: string;
  rasterPrefix: 'satellite' | 'strategic' | 'parchment';
  defaultBorderMode: MapBorderMode;
  worldRasterPath: string;
  hormuzRasterPath: string;
  backgroundColor: string;
  oceanTintColor: string;
  oceanTintOpacity: number;
  landBaseTint: string;
  landBaseOpacity: number;
  borderStroke: string;
  borderWidth: number;
  highlightFillOpacity: number;
  highlightHatchOpacity: number;
  routePrimaryColor: string;
  routeSecondaryColor: string;
  routeGlowOpacity: number;
  labelFont: string;
  labelColor: string;
  labelHaloColor: string;
  waterLabelColor: string;
  accentColor: string;
  titleColor: string;
  subtitleColor: string;
  scrimColor: string;
  vignetteColor: string;
  vignetteOpacity: number;
  atmosphereColor: string;
  atmosphereOpacity: number;
  grainOpacity: number;
  showHistoricalChrome: boolean;
}

export const MAP_STYLE_THEMES: Record<MapVisualStyle, MapStyleTheme> = {
  satellite: {
    id: 'satellite',
    label: 'Cinematic Satellite',
    rasterPrefix: 'satellite',
    defaultBorderMode: 'modern',
    worldRasterPath: 'maps/v2/satellite-world.jpg',
    hormuzRasterPath: 'maps/v2/satellite-hormuz.jpg',
    backgroundColor: '#06111E',
    oceanTintColor: '#041221',
    oceanTintOpacity: 0.12,
    landBaseTint: '#1E293B',
    landBaseOpacity: 0.06,
    borderStroke: 'rgba(241, 245, 249, 0.34)',
    borderWidth: 0.85,
    highlightFillOpacity: 0.22,
    highlightHatchOpacity: 0.28,
    routePrimaryColor: BRAND.colors.goldAccent,
    routeSecondaryColor: '#F1F5F9',
    routeGlowOpacity: 0.28,
    labelFont: BRAND.fonts.uiSans,
    labelColor: '#F8FAFC',
    labelHaloColor: 'rgba(6, 15, 26, 0.92)',
    waterLabelColor: 'rgba(186, 214, 238, 0.62)',
    accentColor: BRAND.colors.goldAccent,
    titleColor: '#F8FAFC',
    subtitleColor: 'rgba(226, 232, 240, 0.84)',
    scrimColor: 'rgba(6, 15, 26, 0.72)',
    vignetteColor: '#030912',
    vignetteOpacity: 0.62,
    atmosphereColor: '#38BDF8',
    atmosphereOpacity: 0.14,
    grainOpacity: 0.065,
    showHistoricalChrome: false,
  },
  'strategic-dark': {
    id: 'strategic-dark',
    label: 'Dark Strategic Geopolitical',
    rasterPrefix: 'strategic',
    defaultBorderMode: 'modern',
    worldRasterPath: 'maps/v2/strategic-world.jpg',
    hormuzRasterPath: 'maps/v2/strategic-hormuz.jpg',
    backgroundColor: BRAND.colors.background,
    oceanTintColor: '#050E1A',
    oceanTintOpacity: 0.18,
    landBaseTint: BRAND.colors.land,
    landBaseOpacity: 0.12,
    borderStroke: 'rgba(148, 163, 184, 0.34)',
    borderWidth: 0.85,
    highlightFillOpacity: 0.28,
    highlightHatchOpacity: 0.36,
    routePrimaryColor: BRAND.colors.goldAccent,
    routeSecondaryColor: BRAND.colors.conflictAccent,
    routeGlowOpacity: 0.32,
    labelFont: BRAND.fonts.uiSans,
    labelColor: BRAND.colors.primaryText,
    labelHaloColor: 'rgba(8, 20, 35, 0.95)',
    waterLabelColor: 'rgba(148, 163, 184, 0.48)',
    accentColor: BRAND.colors.conflictAccent,
    titleColor: BRAND.colors.primaryText,
    subtitleColor: BRAND.colors.mutedText,
    scrimColor: 'rgba(8, 20, 35, 0.78)',
    vignetteColor: '#02060D',
    vignetteOpacity: 0.68,
    atmosphereColor: '#1E3A5F',
    atmosphereOpacity: 0.12,
    grainOpacity: 0.06,
    showHistoricalChrome: false,
  },
  'historical-paper': {
    id: 'historical-paper',
    label: 'Historical Cartographic Paper',
    rasterPrefix: 'parchment',
    defaultBorderMode: 'coastline-only',
    worldRasterPath: 'maps/v2/parchment-world.jpg',
    hormuzRasterPath: 'maps/v2/parchment-hormuz.jpg',
    backgroundColor: '#D6C4A4',
    oceanTintColor: '#8B9A93',
    oceanTintOpacity: 0.16,
    landBaseTint: '#E5D3B3',
    landBaseOpacity: 0.08,
    borderStroke: 'rgba(62, 43, 27, 0.56)',
    borderWidth: 1.05,
    highlightFillOpacity: 0.22,
    highlightHatchOpacity: 0.3,
    routePrimaryColor: '#8B2622',
    routeSecondaryColor: '#5B432C',
    routeGlowOpacity: 0.14,
    labelFont: BRAND.fonts.displaySerif,
    labelColor: '#2A1D12',
    labelHaloColor: 'rgba(233, 218, 192, 0.92)',
    waterLabelColor: 'rgba(54, 48, 39, 0.65)',
    accentColor: '#8B2622',
    titleColor: '#24180E',
    subtitleColor: '#4A3828',
    scrimColor: 'rgba(227, 211, 181, 0.86)',
    vignetteColor: '#3B2816',
    vignetteOpacity: 0.48,
    atmosphereColor: '#C49A6C',
    atmosphereOpacity: 0.1,
    grainOpacity: 0.075,
    showHistoricalChrome: true,
  },
};
