/**
 * ContentInsights — readability + keyword-density analysis with horizontal
 * density bars.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { DetailRow } from './DetailRow';
import { formatCompact, formatWords } from '../../utils/format';
import type { Snapshot } from '../../domain/model/types';

interface ContentInsightsProps {
  snapshot: Snapshot;
}

/** Keyword density: ~1–3.5% is healthy, 3.5–5% is borderline, >5% is stuffing. */
function densityColor(pct: number, palette: ReturnType<typeof useTheme>['palette']): string {
  if (pct > 5) return palette.danger;
  if (pct > 3.5) return palette.caution;
  return palette.ok;
}

function wordsColor(count: number, palette: ReturnType<typeof useTheme>['palette']): string {
  if (count >= 300) return palette.ok;
  if (count >= 150) return palette.caution;
  return palette.danger;
}

export function ContentInsights({ snapshot }: ContentInsightsProps) {
  const { palette, typography, radius } = useTheme();
  const c = snapshot.content;
  if (!c) return null;

  const densities = Object.entries(c.keywordDensities || {})
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 8);

  const maxDensity = densities.length > 0 ? Math.max(...densities.map(([, d]) => parseFloat(d.density))) : 1;
  const readingTime = c.estimatedReadingMinutes ?? Math.ceil((c.wordCount || 0) / 200);
  const wordCount = c.wordCount ?? 0;

  return (
    <SectionCard title="Content analysis" icon="file-text" collapsible testID="content-insights">
      <View style={styles.grid}>
        <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: wordsColor(wordCount, palette) }]}>
            {formatWords(wordCount)}
          </Text>
          <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>words</Text>
        </View>
        <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{readingTime} min</Text>
          <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>read time</Text>
        </View>
        <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{c.paragraphCount ?? 0}</Text>
          <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>paragraphs</Text>
        </View>
        <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: (c.iframeCount ?? 0) > 0 ? palette.caution : palette.text }]}>
            {c.iframeCount ?? 0}
          </Text>
          <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>iframes</Text>
        </View>
      </View>

      <View style={styles.rows}>
        <DetailRow label="Document language" value={c.htmlLang || 'Not declared'} mono status={c.htmlLang ? undefined : 'warn'} />
        <DetailRow label="Word count" value={formatWords(wordCount)} mono status={wordCount >= 300 ? 'ok' : wordCount >= 150 ? 'warn' : 'bad'} last />
      </View>

      {densities.length > 0 ? (
        <View style={styles.densityWrap}>
          <Text style={[styles.densityTitle, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
            KEYWORD DENSITY (TOP {densities.length})
          </Text>
          {densities.map(([word, data]) => {
            const pct = parseFloat(data.density);
            const width = `${Math.max(2, Math.round((pct / maxDensity) * 100))}%` as const;
            const color = densityColor(pct, palette);
            return (
              <View key={word} style={styles.densityRow}>
                <Text style={[styles.word, { fontFamily: typography.fonts.mono, color: palette.text }]} numberOfLines={1}>
                  {word}
                </Text>
                <View style={[styles.densityTrack, { backgroundColor: palette.surfaceAlt }]}>
                  <View style={[styles.densityFill, { width, backgroundColor: color }]} />
                </View>
                <Text style={[styles.densityPct, { fontFamily: typography.fonts.mono, color }]}>
                  {data.density}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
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
  rows: {
    marginTop: 12,
  },
  densityWrap: {
    marginTop: 16,
  },
  densityTitle: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 10,
  },
  densityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  word: {
    fontSize: 13,
    lineHeight: 16,
    width: 96,
    marginRight: 10,
  },
  densityTrack: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  densityFill: {
    height: '100%',
    borderRadius: 3,
  },
  densityPct: {
    fontSize: 11,
    lineHeight: 14,
    width: 48,
    textAlign: 'right',
    marginLeft: 8,
  },
});