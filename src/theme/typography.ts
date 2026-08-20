export const fonts = {
  display: 'SpaceGrotesk-500',
  displayBold: 'SpaceGrotesk-700',
  body: 'Inter-400',
  bodyMedium: 'Inter-500',
  bodySemiBold: 'Inter-600',
  mono: 'JetBrainsMono-400',
  monoBold: 'JetBrainsMono-700',
} as const;

export type FontKey = keyof typeof fonts;

export const fontSizes = {
  display: 32,
  headline: 22,
  title: 17,
  body: 15,
  label: 13,
  caption: 11,
  monoData: 13,
  monoHero: 40,
} as const;

export const lineHeights = {
  display: 36,
  headline: 26,
  title: 22,
  body: 21,
  label: 16,
  caption: 14,
  monoData: 16,
  monoHero: 44,
} as const;

export const letterSpacing = {
  uppercaseLabel: 1.2,
  mono: 0.2,
} as const;

export const typography = {
  fonts,
  fontSizes,
  lineHeights,
  letterSpacing,
} as const;

export type Typography = typeof typography;