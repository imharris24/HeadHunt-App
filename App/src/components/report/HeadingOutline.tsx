/**
 * HeadingOutline — visual H1–H6 outline of the page with hierarchy-jump
 * highlighting.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import type { Snapshot } from '../../domain/model/types';

interface HeadingOutlineProps {
  snapshot: Snapshot;
}

const MAX_ROWS = 40;

export function HeadingOutline({ snapshot }: HeadingOutlineProps) {
  const { palette, typography, radius } = useTheme();
  const order = snapshot.headings?.order || [];
  const issues = snapshot.headings?.hierarchyIssues || [];

  const rows = order.slice(0, MAX_ROWS);

  return (
    <SectionCard
      title="Heading structure"
      icon="list"
      collapsible
      testID="heading-outline"
    >
      {rows.length === 0 ? (
        <Text style={[styles.empty, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>
          No headings detected on this page.
        </Text>
      ) : (
        <View>
          {rows.map((h, index) => {
            const prevLevel = index > 0 ? rows[index - 1].level : null;
            const skipped = prevLevel !== null && h.level > prevLevel + 1;
            const indent = (h.level - 1) * 14;
            return (
              <View
                key={`${h.level}-${index}`}
                style={[
                  styles.row,
                  { paddingLeft: Math.min(14 + indent, 84), borderLeftColor: skipped ? palette.danger : palette.primary },
                ]}
              >
                <Text style={[styles.level, { fontFamily: typography.fonts.monoBold, color: skipped ? palette.danger : palette.primary }]}>
                  H{h.level}
                </Text>
                <Text
                  style={[styles.text, { fontFamily: typography.fonts.body, color: palette.text }]}
                  numberOfLines={2}
                >
                  {h.text}
                </Text>
              </View>
            );
          })}
          {order.length > MAX_ROWS ? (
            <Text style={[styles.more, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
              +{order.length - MAX_ROWS} more headings
            </Text>
          ) : null}
        </View>
      )}

      {issues.length > 0 ? (
        <View style={[styles.issues, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Text style={[styles.issuesTitle, { fontFamily: typography.fonts.bodySemiBold, color: palette.danger }]}>
            {issues.length} hierarchy jump{issues.length === 1 ? '' : 's'}
          </Text>
          {issues.slice(0, 3).map((issue, i) => (
            <Text key={i} style={[styles.issueText, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>
              · {issue}
            </Text>
          ))}
        </View>
      ) : null}
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  empty: {
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 3,
    paddingVertical: 6,
    paddingRight: 8,
  },
  level: {
    fontSize: 11,
    lineHeight: 16,
    width: 26,
  },
  text: {
    flex: 1,
    fontSize: 14,
    lineHeight: 18,
  },
  more: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  issues: {
    marginTop: 12,
    padding: 12,
  },
  issuesTitle: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  issueText: {
    fontSize: 12,
    lineHeight: 17,
  },
});