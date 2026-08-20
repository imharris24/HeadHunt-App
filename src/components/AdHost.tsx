/**
 * Ad host (docs/DESIGN.md §6.7) — reserved Sponsored card, rendered only on the
 * result state after a successful scan. Placeholder until Step 15 wires the
 * adaptive banner unit.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';

export function AdHost() {
  const { palette, typography, radius } = useTheme();

  return (
    <View
      style={[styles.card, { backgroundColor: palette.surfaceAlt, borderRadius: radius.card }]}
      accessible
      accessibilityLabel="Advertisement"
      testID="ad-host"
    >
      <Text style={[styles.label, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>Sponsored</Text>
      <View style={[styles.slot, { backgroundColor: palette.surface, borderRadius: radius.field }]} accessibilityElementsHidden>
        <Text style={[styles.placeholder, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
          AD · 320×50
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    alignSelf: 'flex-start',
    marginBottom: 6,
  },
  slot: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
  },
  placeholder: {
    fontSize: 13,
    lineHeight: 16,
  },
});