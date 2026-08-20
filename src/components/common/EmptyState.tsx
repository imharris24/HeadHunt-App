/**
 * Common UI pieces (docs/DESIGN.md §6.8 Empty home, error states).
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';

interface EmptyStateProps {
  title?: string;
  hint?: string;
}

export function EmptyState({ title = 'No hunts yet', hint = 'Paste a URL above to run your first SEO scan' }: EmptyStateProps) {
  const { palette, typography, spacing } = useTheme();

  return (
    <View style={styles.container} accessibilityRole="summary">
      <View style={[styles.glyphRing, { borderColor: palette.stroke }]} accessibilityElementsHidden>
        <Text style={[styles.glyph, { color: palette.accent }]}>⌖</Text>
      </View>
      <Text style={[styles.title, { fontFamily: typography.fonts.display, color: palette.text }]}>{title}</Text>
      <Text style={[styles.hint, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 48,
    minHeight: 220,
  },
  glyphRing: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  glyph: {
    fontSize: 32,
    lineHeight: 36,
  },
  title: {
    fontSize: 17,
    lineHeight: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  hint: {
    fontSize: 13,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 8,
  },
});