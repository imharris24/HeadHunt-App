/**
 * Result screen (docs/DESIGN.md §6.2–§6.7, docs/ROUTES.md) — score hero,
 * quick stats, category breakdown, recommendations, ad host, metadata row.
 * Shared by fresh scans and history re-opens.
 */

import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { useScan } from '../hooks/useScan';
import { ScoreHero } from '../components/ScoreHero';
import { QuickStats } from '../components/QuickStats';
import { CategoryList } from '../components/CategoryList';
import { RecCard } from '../components/RecCard';
import { AdHost } from '../components/AdHost';
import { formatLatency } from '../utils/format';
import type { Report } from '../domain/model/types';

interface ResultScreenProps {
  report: Report;
}

export function ResultScreen({ report }: ResultScreenProps) {
  const { palette, typography, radius } = useTheme();
  const { goHome } = useScan();
  const redirected = report.finalUrl !== report.url;
  const cms = report.snapshot.basic.cms;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.topBar}>
        <Pressable
          onPress={goHome}
          hitSlop={12}
          style={({ pressed }) => [styles.back, { opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          testID="back-home"
        >
          <Feather name="arrow-left" size={22} color={palette.text} />
        </Pressable>
        <Text style={[styles.topTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>Report</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <ScoreHero score={report.overallScore} grade={report.grade} summary={report.summary} />

        <View style={[styles.meta, { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.card }]}>
          <Text style={[styles.metaUrl, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={2}>
            {report.url}
          </Text>
          <View style={styles.metaRow}>
            {redirected ? (
              <View style={[styles.chip, { backgroundColor: palette.accent }]}>
                <Text style={[styles.chipText, { fontFamily: typography.fonts.mono, color: palette.onAccent }]}>Redirected ↗</Text>
              </View>
            ) : null}
            <Text style={[styles.metaText, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
              HTTP {report.httpStatus ?? '—'} · {formatLatency(report.fetchTimeMs)}
              {cms ? ` · ${cms}` : ''}
            </Text>
          </View>
        </View>

        <QuickStats stats={report.quickStats} />

        <CategoryList report={report} />

        {report.recommendations.length > 0 ? (
          <View style={styles.recSection}>
            <Text style={[styles.sectionTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>Recommendations</Text>
            {report.recommendations.map((rec, index) => (
              <RecCard key={`${rec.category}-${index}`} recommendation={rec} index={index} />
            ))}
          </View>
        ) : null}

        <AdHost />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 12,
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  topTitle: {
    fontSize: 22,
    lineHeight: 26,
  },
  scroll: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  meta: {
    borderWidth: 1,
    padding: 12,
    marginTop: 12,
  },
  metaUrl: {
    fontSize: 13,
    lineHeight: 16,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 8,
  },
  chipText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 11,
    lineHeight: 14,
  },
  recSection: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 22,
    lineHeight: 26,
    marginBottom: 8,
  },
});