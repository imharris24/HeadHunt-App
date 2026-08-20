import React, { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { getPalette, type Palette } from './colors';
import { typography, type Typography } from './typography';
import { spacing, radius, gutters, sizes } from './spacing';
import { shadows } from './shadows';

export interface Theme {
  palette: Palette;
  isDark: boolean;
  typography: Typography;
  spacing: typeof spacing;
  radius: typeof radius;
  gutters: typeof gutters;
  sizes: typeof sizes;
  shadows: typeof shadows;
}

const ThemeContext = createContext<Theme | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const theme = useMemo<Theme>(
    () => ({
      palette: getPalette(scheme),
      isDark,
      typography,
      spacing,
      radius,
      gutters,
      sizes,
      shadows,
    }),
    [scheme, isDark],
  );

  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return theme;
}

export { getPalette } from './colors';
export { gradeColor } from './colors';
export * from './colors';
export * from './typography';
export * from './spacing';
export * from './shadows';