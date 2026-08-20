import { useColorScheme, type ColorSchemeName } from 'react-native';

export interface Palette {
  text: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  stroke: string;
  overlay: string;
  primary: string;
  primaryPressed: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  accent: string;
  accentPressed: string;
  onAccent: string;
  ok: string;
  warn: string;
  caution: string;
  danger: string;
  textSecondary: string;
  textTertiary: string;
  onBg: string;
}

export const light: Palette = {
  text: '#121206',
  background: '#FBFBF3',
  surface: '#FFFFFF',
  surfaceAlt: '#F3F3E7',
  stroke: '#DFDFCE',
  overlay: '#121206',

  primary: '#C6BF4D',
  primaryPressed: '#A9A23C',
  onPrimary: '#22220B',
  secondary: '#8EDBB6',
  onSecondary: '#103D2B',
  accent: '#64C5CE',
  accentPressed: '#4FA9B3',
  onAccent: '#053A40',

  ok: '#2F9E72',
  warn: '#C6BF4D',
  caution: '#E08A2E',
  danger: '#D64545',

  textSecondary: '#5F5F4E',
  textTertiary: '#8A8A77',
  onBg: '#FBFBF3',
};

export const dark: Palette = {
  text: '#F4F4E6',
  background: '#121206',
  surface: '#1D1D13',
  surfaceAlt: '#262618',
  stroke: '#34342A',
  overlay: '#000000',

  primary: '#C6BF4D',
  primaryPressed: '#D4CC5E',
  onPrimary: '#22220B',
  secondary: '#8EDBB6',
  onSecondary: '#103D2B',
  accent: '#64C5CE',
  accentPressed: '#4FA9B3',
  onAccent: '#053A40',

  ok: '#4CC98E',
  warn: '#D4CC5E',
  caution: '#FF9A4D',
  danger: '#FF6B6B',

  textSecondary: '#B0B09A',
  textTertiary: '#7C7C68',
  onBg: '#FBFBF3',
};

export function getPalette(scheme: ColorSchemeName): Palette {
  return scheme === 'dark' ? dark : light;
}

export function usePalette(): Palette {
  const scheme = useColorScheme();
  return getPalette(scheme);
}

export function gradeColor(grade: string, palette: Palette): string {
  if (grade.startsWith('A')) return palette.ok;
  if (grade.startsWith('B') || grade.startsWith('C')) return palette.warn;
  if (grade.startsWith('D')) return palette.caution;
  return palette.danger;
}

export type ProgressTone = 'ok' | 'warn' | 'bad';

/**
 * Map a percentage (0–100) to a green → yellow → red tone.
 * >= 80 green, >= 50 yellow, else red.
 */
export function progressTone(pct: number): ProgressTone {
  if (pct >= 80) return 'ok';
  if (pct >= 50) return 'warn';
  return 'bad';
}

export function progressColor(pct: number, palette: Palette): string {
  switch (progressTone(pct)) {
    case 'ok':
      return palette.ok;
    case 'warn':
      return palette.caution;
    default:
      return palette.danger;
  }
}