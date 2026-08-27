/**
 * LinkReport — internal/external/nofollow link analysis with a stacked ratio
 * bar and samples of the most-linked destinations.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { DetailRow } from './DetailRow';
import { hostOf } from '../../data/source/local/scanMapper';
import type { Snapshot } from '../../domain/model/types';

interface LinkReportProps {
  snapshot: Snapshot;
}

const MAX_SAMPLES = 5;

function displayUrl(url: string): string {
  const host = hostOf(url);
  if (!host) return url;
  try {
    const parsed = new URL(url);
    const path = parsed.pathname === '/' ? '' : parsed.pathname;
    return `${host}${path}`;
  } catch {
    return host;
  }
}

export function LinkReport({ snapshot }: LinkReportProps) {
  const { palette, typography, radius } = useTheme();
  const lk = snapshot.links;
  if (!lk) return null;

  const counts = lk.counts || {
    total: 0,
    internal: 0,
    external: 0,
    nofollow: 0,
    emptyText: 0,
  };
  const total = counts.total || 0;
  const internal = counts.internal || 0;
  const external = counts.external || 0;
  const internalPct = total > 0 ? Math.round((internal / total) * 100) : 0;

  const internalLinks = (lk.internal || []).slice(0, MAX_SAMPLES);
  const externalLinks = (lk.external || []).slice(0, MAX_SAMPLES);
  const nofollowCount = counts.nofollow || 0;
  const internalColor = internalPct >= 50 ? palette.ok : internalPct >= 30 ? palette.caution : palette.danger;

  return (
    <SectionCard title="Link analysis" icon="link-2" collapsible testID="link-report">
      <View style={styles.grid}>
        {[
          { label: 'Total links', value: String(total), color: palette.text },
          { label: 'Internal', value: String(internal), color: palette.ok },
          { label: 'External', value: String(external), color: palette.accent },
          { label: 'Nofollow', value: String(nofollowCount), color: nofollowCount > 0 ? palette.caution : palette.text },
        ].map((tile) => (
          <View key={tile.label} style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
            <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: tile.color }]}>{tile.value}</Text>
            <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>{tile.label}</Text>
          </View>
        ))}
      </View>

      {total > 0 ? (
        <View style={styles.ratioWrap}>
          <View style={[styles.ratioBar, { backgroundColor: palette.surfaceAlt, borderRadius: radius.pill }]}>
            <View style={[styles.ratioFill, { width: `${internalPct}%`, backgroundColor: internalColor, borderTopLeftRadius: radius.pill, borderBottomLeftRadius: radius.pill }]} />
            <View style={[styles.ratioExt, { flex: 1, backgroundColor: palette.accent, borderTopRightRadius: radius.pill, borderBottomRightRadius: radius.pill }]} />
          </View>
          <View style={styles.legend}>
            <Text style={[styles.legendText, { fontFamily: typography.fonts.mono, color: internalColor }]}>
              ■ {internalPct}% internal
            </Text>
            <Text style={[styles.legendText, { fontFamily: typography.fonts.mono, color: palette.accent }]}>
              ■ {100 - internalPct}% external
            </Text>
          </View>
        </View>
      ) : null}

      {(internalLinks.length > 0 || externalLinks.length > 0) ? (
        <View style={styles.samples}>
          {internalLinks.length > 0 ? (
            <View style={styles.col}>
              <Text style={[styles.colTitle, { fontFamily: typography.fonts.mono, color: palette.primary }]}>TOP INTERNAL</Text>
              {internalLinks.map((link, i) => (
                <Text key={i} style={[styles.linkRow, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={1}>
                  <Feather name="corner-down-right" size={12} color={palette.primary} /> {displayUrl(link.url)}
                </Text>
              ))}
            </View>
          ) : null}
          {externalLinks.length > 0 ? (
            <View style={styles.col}>
              <Text style={[styles.colTitle, { fontFamily: typography.fonts.mono, color: palette.accent }]}>TOP EXTERNAL</Text>
              {externalLinks.map((link, i) => (
                <Text key={i} style={[styles.linkRow, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={1}>
                  <Feather name="external-link" size={12} color={palette.accent} /> {displayUrl(link.url)}
                </Text>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.rows}>
        <DetailRow label="Empty anchor text" value={String(counts.emptyText ?? 0)} mono last />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  tile: {
    flexBasis: '45%',
    flexGrow: 1,
    margin: 4,
    padding: 14,
  },
  tileValue: {
    fontSize: 18,
    lineHeight: 22,
  },
  tileLabel: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  ratioWrap: {
    marginTop: 16,
  },
  ratioBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  ratioFill: {
    height: '100%',
  },
  ratioExt: {
    height: '100%',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  legendText: {
    fontSize: 11,
    lineHeight: 14,
  },
  samples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 16,
  },
  col: {
    flex: 1,
    minWidth: 140,
  },
  colTitle: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 8,
  },
  linkRow: {
    fontSize: 12,
    lineHeight: 20,
  },
  rows: {
    marginTop: 12,
  },
});