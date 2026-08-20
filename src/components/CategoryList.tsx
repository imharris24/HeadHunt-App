/**
 * Category breakdown (docs/DESIGN.md §6.3) — 14 rows with ✓/~/— glyphs, mono
 * score, 2dp progress bar, tap-to-expand with the measured value.
 */

import React, { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import { statusGlyph, formatCompact } from '../utils/format';
import { SCORE_WEIGHTS_ORDER } from '../domain/score/scoreConstants';
import type { CategoryKey, Report, Snapshot } from '../domain/model/types';

interface CategoryListProps {
  report: Report;
}

function categoryDetail(key: CategoryKey, s: Snapshot): string {
  const b = s.basic;
  switch (key) {
    case 'title':
      return `${b.titleLength} chars`;
    case 'description':
      return `${b.descriptionLength} chars`;
    case 'headings':
      return `${s.headings.counts.h1} h1 · ${s.headings.counts.h2} h2`;
    case 'canonical':
      return b.canonical ? b.canonical : 'no canonical URL';
    case 'robots':
      return b.robots ? b.robots : 'no robots meta';
    case 'openGraph':
      return `${Object.keys(s.openGraph).length} og tags`;
    case 'twitterCard':
      return s.twitter.card ? `card: ${s.twitter.card}` : 'no twitter card';
    case 'schema':
      return s.schema.jsonLd.length > 0
        ? `${s.schema.jsonLd.length} json-ld · ${s.schema.schemaTypes.join(', ') || 'untagged'}`
        : 'no structured data';
    case 'images':
      return `${s.images.counts.altCoverage}% alt coverage`;
    case 'mobile':
      return b.viewport ? 'viewport present' : 'no viewport';
    case 'performance':
      return `${formatCompact(s.performance.htmlSizeKB)} KB · ${s.performance.totalScripts} scripts`;
    case 'links':
      return `${s.links.counts.total} links · ${s.links.counts.internal} internal`;
    case 'security':
      return `${s.technical.https ? 'HTTPS' : 'HTTP'} · ${s.technical.hsts ? 'HSTS' : 'no HSTS'}`;
    case 'content':
      return `${formatCompact(s.content.wordCount)} words`;
  }
}

export function CategoryList({ report }: CategoryListProps) {
  const { palette, typography, radius } = useTheme();
  const [expanded, setExpanded] = useState<CategoryKey | null>(null);

  const toggle = (key: CategoryKey) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((current) => (current === key ? null : key));
  };

  const glyphColor = (key: CategoryKey): string => {
    const score = report.scores[key].score;
    const max = report.scores[key].max;
    if (score >= max) return palette.ok;
    if (score > 0) return palette.primary;
    return palette.textTertiary;
  };

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.card }]} testID="category-list">
      {SCORE_WEIGHTS_ORDER.map((key, index) => {
        const score = report.scores[key].score;
        const max = report.scores[key].max;
        const isExpanded = expanded === key;
        return (
          <Pressable
            key={key}
            onPress={() => toggle(key)}
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: pressed ? palette.surfaceAlt : 'transparent' },
              index > 0 && { borderTopColor: palette.stroke, borderTopWidth: StyleSheet.hairlineWidth },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`${report.scores[key].label}, ${score} out of ${max}`}
            testID={`category-row-${key}`}
          >
            <View style={[styles.glyphWrap, { backgroundColor: glyphColor(key), borderRadius: radius.pill }]}>
              <Text style={[styles.glyph, { color: palette.onPrimary }]}>{statusGlyph(score, max)}</Text>
            </View>
            <View style={styles.main}>
              <View style={styles.topRow}>
                <Text style={[styles.label, { fontFamily: typography.fonts.body, color: palette.text }]}>{report.scores[key].label}</Text>
                <Text style={[styles.score, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
                  {score}/{max}
                </Text>
              </View>
              <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
                <View
                  style={[styles.fill, { backgroundColor: glyphColor(key), width: `${(score / max) * 100}%` }]}
                />
              </View>
              {isExpanded ? (
                <Text style={[styles.detail, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
                  {categoryDetail(key, report.snapshot)}
                </Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  glyphWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  glyph: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  main: {
    flex: 1,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 15,
    lineHeight: 21,
    flexShrink: 1,
    marginRight: 12,
  },
  score: {
    fontSize: 13,
    lineHeight: 16,
  },
  track: {
    height: 2,
    borderRadius: 1,
    marginTop: 8,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 1,
  },
  detail: {
    fontSize: 11,
    lineHeight: 16,
    marginTop: 6,
  },
});