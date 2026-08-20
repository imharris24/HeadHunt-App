/**
 * Quick stats strip (docs/DESIGN.md §6.4) — horizontal mono-data chips.
 */

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { formatWords, formatLatency, yesNo } from '../utils/format';
import type { QuickStats } from '../domain/model/types';

interface QuickStatsProps {
  stats: QuickStats;
}

interface Chip {
  label: string;
  value: string;
}

export function QuickStats({ stats }: QuickStatsProps) {
  const { palette, typography, radius } = useTheme();

  const chips: Chip[] = [
    { label: 'Title', value: `${stats.titleLength}c` },
    { label: 'Meta', value: `${stats.descriptionLength}c` },
    { label: 'H1', value: String(stats.h1Count) },
    { label: 'Words', value: formatWords(stats.wordCount) },
    { label: 'Images', value: String(stats.imageCount) },
    { label: 'HTTPS', value: yesNo(stats.https) },
    { label: 'Latency', value: formatLatency(stats.latencyMs) },
  ];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      testID="quick-stats"
    >
      {chips.map((chip) => (
        <View key={chip.label} style={[styles.chip, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Text style={[styles.value, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{chip.value}</Text>
          <Text style={[styles.label, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>{chip.label}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 4,
    paddingRight: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    minWidth: 72,
    alignItems: 'center',
  },
  value: {
    fontSize: 13,
    lineHeight: 16,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
});