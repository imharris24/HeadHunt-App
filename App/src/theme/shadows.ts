import { Platform } from 'react-native';
import type { Palette } from './colors';

export interface ShadowStyle {
  shadowColor: string;
  shadowOffset: { width: number; height: number };
  shadowOpacity: number;
  shadowRadius: number;
  elevation: number;
}

export function shadow(palette: Palette, height = 2, opacity = 0.08): ShadowStyle {
  return {
    shadowColor: palette.overlay,
    shadowOffset: { width: 0, height },
    shadowOpacity: opacity,
    shadowRadius: height * 2.5,
    elevation: Platform.OS === 'android' ? height + 1 : 0,
  };
}

export const shadows = {
  card: (palette: Palette): ShadowStyle => shadow(palette, 2, 0.06),
  raised: (palette: Palette): ShadowStyle => shadow(palette, 4, 0.12),
};