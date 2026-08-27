/**
 * ImageReport — alt-text, lazy-loading and dimension coverage with a coverage
 * ring and samples of images missing alt text.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { DetailRow } from './DetailRow';
import { ScoreRing } from '../ScoreRing';
import { progressColor } from '../../theme/colors';
import type { Snapshot } from '../../domain/model/types';

interface ImageReportProps {
  snapshot: Snapshot;
}

const MAX_SAMPLES = 4;

export function ImageReport({ snapshot }: ImageReportProps) {
  const { palette, typography, radius } = useTheme();
  const img = snapshot.images;
  if (!img) return null;

  const counts = img.counts || {
    total: 0,
    withAlt: 0,
    withoutAlt: 0,
    lazyLoaded: 0,
    oversized: 0,
    withDimensions: 0,
    altCoverage: 100,
  };
  const total = counts.total ?? 0;
  const altCoverage = total > 0 ? counts.altCoverage : 100;
  const lazyPct = total > 0 ? Math.round(((counts.lazyLoaded ?? 0) / total) * 100) : 0;
  const dimPct = total > 0 ? Math.round(((counts.withDimensions ?? 0) / total) * 100) : 100;
  const missingAlt = (img.withoutAlt || []).slice(0, MAX_SAMPLES);
  const altColor = progressColor(altCoverage, palette);
  const lazyColor = progressColor(lazyPct, palette);
  const dimColor = progressColor(dimPct, palette);

  return (
    <SectionCard title="Image optimization" icon="image" collapsible testID="image-report">
      <View style={styles.top}>
        <ScoreRing score={altCoverage} color={altColor} size={112} strokeWidth={11}>
          <Text style={[styles.ringValue, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{altCoverage}%</Text>
          <Text style={[styles.ringLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>alt text</Text>
        </ScoreRing>

        <View style={styles.tiles}>
          <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
            <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{total}</Text>
            <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>total images</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
            <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: (counts.withoutAlt ?? 0) > 0 ? palette.danger : palette.ok }]}>
              {counts.withoutAlt ?? 0}
            </Text>
            <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>missing alt</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
            <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: (counts.lazyLoaded ?? 0) > 0 ? palette.ok : palette.caution }]}>
              {counts.lazyLoaded ?? 0}
            </Text>
            <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>lazy-loaded</Text>
          </View>
          <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
            <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: (counts.oversized ?? 0) > 0 ? palette.caution : palette.ok }]}>
              {counts.oversized ?? 0}
            </Text>
            <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>no dimensions</Text>
          </View>
        </View>
      </View>

      <View style={styles.bars}>
        <MetricBar label="Alt text coverage" pct={altCoverage} color={altColor} />
        <MetricBar label="Lazy-loading" pct={lazyPct} color={lazyColor} />
        <MetricBar label="Explicit dimensions" pct={dimPct} color={dimColor} />
      </View>

      {missingAlt.length > 0 ? (
        <View style={styles.samples}>
          <Text style={[styles.colTitle, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
            FIRST {missingAlt.length} IMAGES MISSING ALT
          </Text>
          {missingAlt.map((imgInfo, i) => (
            <View key={i} style={styles.sampleRow}>
              <View style={[styles.sampleIcon, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
                <Feather name="image" size={14} color={palette.textTertiary} />
              </View>
              <Text style={[styles.sampleText, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={1}>
                {imgInfo.src}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.rows}>
        <DetailRow label="With dimensions" value={String(counts.withDimensions ?? 0)} mono status={dimPct >= 80 ? 'ok' : dimPct >= 50 ? 'warn' : 'bad'} last />
      </View>
    </SectionCard>
  );
}

function MetricBar({ label, pct, color }: { label: string; pct: number; color: string }) {
  const { palette, typography, radius } = useTheme();
  return (
    <View style={styles.metricRow}>
      <Text style={[styles.metricLabel, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>{label}</Text>
      <View style={[styles.metricTrack, { backgroundColor: palette.surfaceAlt, borderRadius: radius.pill }]}>
        <View style={[styles.metricFill, { width: `${Math.max(2, Math.min(100, pct))}%`, backgroundColor: color, borderRadius: radius.pill }]} />
      </View>
      <Text style={[styles.metricPct, { fontFamily: typography.fonts.mono, color: palette.text }]}>{pct}%</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  ringValue: {
    fontSize: 20,
    lineHeight: 24,
  },
  ringLabel: {
    fontSize: 10,
    lineHeight: 13,
  },
  tiles: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -4,
  },
  tile: {
    flexBasis: '46%',
    flexGrow: 1,
    margin: 4,
    padding: 12,
  },
  tileValue: {
    fontSize: 18,
    lineHeight: 22,
  },
  tileLabel: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
  bars: {
    marginTop: 18,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: 13,
    lineHeight: 16,
    width: 132,
  },
  metricTrack: {
    flex: 1,
    height: 6,
    overflow: 'hidden',
  },
  metricFill: {
    height: '100%',
  },
  metricPct: {
    fontSize: 12,
    lineHeight: 16,
    width: 40,
    textAlign: 'right',
    marginLeft: 8,
  },
  samples: {
    marginTop: 16,
  },
  colTitle: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 8,
  },
  sampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sampleIcon: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  sampleText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  rows: {
    marginTop: 12,
  },
});