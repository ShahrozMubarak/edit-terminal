export type StudioUiTheme = 'dark' | 'light';

export interface StudioThemePalette {
  id: StudioUiTheme;
  label: string;
  bg: string;
  surface: string;
  surfaceElevated: string;
  surfaceHover: string;
  border: string;
  borderStrong: string;
  ink: string;
  muted: string;
  accent: string;
  accentHover: string;
  accentText: string;
  accentSoft: string;
  btnInkBg: string;
  btnInkText: string;
  btnInkHover: string;
  okBg: string;
  okText: string;
  okBorder: string;
  warnBg: string;
  warnText: string;
  warnBorder: string;
  dangerBg: string;
  dangerText: string;
  dangerBorder: string;
  cinemaBg: string;
}

export const STUDIO_THEMES: Record<StudioUiTheme, StudioThemePalette> = {
  dark: {
    id: 'dark',
    label: 'Pro Charcoal & Navy',
    bg: '#101216',
    surface: '#191C22',
    surfaceElevated: '#22262E',
    surfaceHover: '#2A2F3A',
    border: '#303540',
    borderStrong: '#434A59',
    ink: '#F0F2F6',
    muted: '#9CA5B5',
    accent: '#6578E8',
    accentHover: '#7A8CF0',
    accentText: '#B8C4FF',
    accentSoft: '#222942',
    btnInkBg: '#F0F2F6',
    btnInkText: '#101216',
    btnInkHover: '#DDE3EE',
    okBg: '#12291E',
    okText: '#6EE7B7',
    okBorder: '#1F4D38',
    warnBg: '#2B2212',
    warnText: '#FCD34D',
    warnBorder: '#574118',
    dangerBg: '#2D161A',
    dangerText: '#FCA5A5',
    dangerBorder: '#5C262E',
    cinemaBg: '#090B0E',
  },
  light: {
    id: 'light',
    label: 'Minimalist White',
    bg: '#FFFFFF',
    surface: '#F7F8FA',
    surfaceElevated: '#FFFFFF',
    surfaceHover: '#F0F2F5',
    border: '#E6E8EC',
    borderStrong: '#CBD1DA',
    ink: '#111318',
    muted: '#5C626C',
    accent: '#2563EB',
    accentHover: '#1D4ED8',
    accentText: '#1D4ED8',
    accentSoft: '#EFF6FF',
    btnInkBg: '#111318',
    btnInkText: '#FFFFFF',
    btnInkHover: '#232730',
    okBg: '#E8F7EE',
    okText: '#166534',
    okBorder: '#BBF7D0',
    warnBg: '#FFFBEB',
    warnText: '#92400E',
    warnBorder: '#FDE68A',
    dangerBg: '#FEF2F2',
    dangerText: '#B91C1C',
    dangerBorder: '#FECACA',
    cinemaBg: '#090B0E',
  },
};

export const TYPOGRAPHY_SCALE = {
  panelHeading: { sizePx: 13, weight: 650, lineHeight: 1.3 },
  toolbarButton: { sizePx: 12.5, weight: 550, lineHeight: 1.2 },
  propertyLabel: { sizePx: 11.5, weight: 500, lineHeight: 1.35 },
  inputField: { sizePx: 13, weight: 450, lineHeight: 1.4 },
  timelineLabel: { sizePx: 11, weight: 600, lineHeight: 1.25 },
  dialogTitle: { sizePx: 16, weight: 700, lineHeight: 1.25 },
  metadataMono: { sizePx: 11.5, weight: 500, lineHeight: 1.3 },
} as const;

export const SPACING_SCALE = [0, 4, 8, 12, 16, 24, 32, 48, 64] as const;

export const RADII = {
  sm: 6,
  md: 8,
  lg: 12,
  xl: 14,
  pill: 999,
} as const;

function parseHexChannel(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const int = Number.parseInt(full, 16);
  return [(int >> 16) & 255, (int >> 8) & 255, int & 255];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHexChannel(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.1 contrast ratio between two opaque hex colors (1.0 .. 21.0). */
export function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Number(((lighter + 0.05) / (darker + 0.05)).toFixed(2));
}
