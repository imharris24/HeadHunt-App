/**
 * Quick stats — responsive grid of labeled metric tiles (2 per row on phones,
 * 4 on wide screens). Values are tinted green/yellow/red by how healthy they
 * are.
 */

import React from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { formatWords, formatLatency, yesNo } from '../utils/format';
import type { QuickStats } from '../domain/model/types';

interface QuickStatsProps {
  stats: QuickStats;
}

interface Tile {
  label: string;
  value: string;
  icon: keyof typeof Feather.glyphMap;
  color: string;
}

export function QuickStats({ stats }: QuickStatsProps) {
  const { palette, typography, radius, shadows } = useTheme();
  const { width } = useWindowDimensions();
  const columns = width >= 560 ? 4 : 2;

  const inRange = (v: number, min: number, max: number) => v >= min && v <= max;

  const titleColor = stats.titleLength === 0 ? palette.danger : inRange(stats.titleLength, 30, 60) ? palette.ok : palette.caution;
  const descColor = stats.descriptionLength === 0 ? palette.danger : inRange(stats.descriptionLength, 120, 160) ? palette.ok : palette.caution;
  const h1Color = stats.h1Count === 1 ? palette.ok : stats.h1Count > 1 ? palette.caution : palette.danger;
  const wordsColor = stats.wordCount >= 300 ? palette.ok : stats.wordCount >= 150 ? palette.caution : palette.danger;
  const httpsColor = stats.https ? palette.ok : palette.danger;
  const latencyColor = stats.latencyMs < 1000 ? palette.ok : stats.latencyMs < 3000 ? palette.caution : palette.danger;
  const canonicalColor = stats.hasCanonical ? palette.ok : palette.danger;

  const tiles: Tile[] = [
    { label: 'Title', value: `${stats.titleLength}c`, icon: 'type', color: titleColor },
    { label: 'Meta', value: `${stats.descriptionLength}c`, icon: 'align-left', color: descColor },
    { label: 'H1', value: String(stats.h1Count), icon: 'hash', color: h1Color },
    { label: 'Words', value: formatWords(stats.wordCount), icon: 'file-text', color: wordsColor },
    { label: 'Images', value: String(stats.imageCount), icon: 'image', color: palette.text },
    { label: 'HTTPS', value: yesNo(stats.https), icon: stats.https ? 'lock' : 'unlock', color: httpsColor },
    { label: 'Latency', value: formatLatency(stats.latencyMs), icon: 'zap', color: latencyColor },
    { label: 'Canonical', value: yesNo(stats.hasCanonical), icon: 'link', color: canonicalColor },
  ];

  return (
    <View style={styles.grid} testID="quick-stats">
      {tiles.map((tile) => (
        <View key={tile.label} style={{ width: `${100 / columns}%`, padding: 6 }}>
          <View
            style={[
              styles.tile,
              {
                backgroundColor: palette.surface,
                borderColor: palette.stroke,
                borderRadius: radius.card,
                ...shadows.card(palette),
              },
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
              <Feather name={tile.icon} size={16} color={tile.color} />
            </View>
            <Text style={[styles.value, { fontFamily: typography.fonts.monoBold, color: tile.color }]} numberOfLines={1}>
              {tile.value}
            </Text>
            <Text style={[styles.label, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>
              {tile.label}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  tile: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  iconWrap: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  value: {
    fontSize: 17,
    lineHeight: 22,
  },
  label: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
});