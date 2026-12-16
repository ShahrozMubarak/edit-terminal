import React, { createContext, useContext, useMemo } from 'react';
import { staticFile } from 'remotion';
import {
  resolveGeoStudioTheme,
  THEME_PRESETS,
  type GeoStudioTheme,
  type ThemeId,
  type ThemeOverrides,
} from './themes';

const ThemeContext = createContext<GeoStudioTheme>(
  THEME_PRESETS['dark-documentary']
);

export interface ThemeProviderProps {
  themeId?: ThemeId;
  overrides?: ThemeOverrides;
  children: React.ReactNode;
}

/**
 * Provides validated GeoStudio theme tokens and optional local @font-face declarations
 * without affecting scene durations, data, or animation determinism.
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  themeId = 'dark-documentary',
  overrides,
  children,
}) => {
  const theme = useMemo(
    () => resolveGeoStudioTheme(themeId, overrides),
    [themeId, overrides]
  );

  const fontFaceCss = useMemo(() => {
    if (!theme.fonts.localFaces.length) return '';
    return theme.fonts.localFaces
      .map(
        (face) => `@font-face {
  font-family: '${face.family.replace(/'/g, "\\'")}';
  src: url('${staticFile(face.src)}');
  font-weight: ${face.weight};
  font-style: ${face.style};
  font-display: block;
}`
      )
      .join('\n');
  }, [theme.fonts.localFaces]);

  return (
    <ThemeContext.Provider value={theme}>
      {fontFaceCss ? <style>{fontFaceCss}</style> : null}
      {children}
    </ThemeContext.Provider>
  );
};

export function useGeoStudioTheme(): GeoStudioTheme {
  return useContext(ThemeContext);
}

