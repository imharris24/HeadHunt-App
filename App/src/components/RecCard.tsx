/**
 * Recommendation cards (docs/DESIGN.md §6.5) — priority rail, mono index,
 * issue/fix, impact/effort chips. Tap opens a bottom sheet with the full text.
 */

import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme';
import type { Recommendation, RecommendationPriority } from '../domain/model/types';

export function priorityColor(priority: RecommendationPriority, palette: ReturnType<typeof useTheme>['palette']): string {
  switch (priority) {
    case 'CRITICAL':
      return palette.danger;
    case 'HIGH':
      return palette.caution;
    case 'MEDIUM':
      return palette.warn;
    case 'LOW':
      return palette.accent;
    case 'PASSED':
      return palette.ok;
  }
}

interface RecCardProps {
  recommendation: Recommendation;
  index: number;
}

export function RecCard({ recommendation, index }: RecCardProps) {
  const { palette, typography, radius } = useTheme();
  const [sheetOpen, setSheetOpen] = useState(false);
  const rail = priorityColor(recommendation.priority, palette);

  return (
    <>
      <Pressable
        onPress={() => setSheetOpen(true)}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
            borderColor: palette.stroke,
            borderRadius: radius.card,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={`${recommendation.priority}: ${recommendation.issue}`}
        testID={`rec-card-${index}`}
      >
        <View style={[styles.rail, { backgroundColor: rail }]} accessibilityElementsHidden />
        <View style={styles.body}>
          <View style={styles.header}>
            <Text style={[styles.index, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
              {String(index + 1).padStart(2, '0')}
            </Text>
            <View style={[styles.chip, { backgroundColor: rail }]}>
              <Text style={[styles.chipText, { fontFamily: typography.fonts.monoBold, color: '#FFFFFF' }]}>
                {recommendation.priority}
              </Text>
            </View>
            <Text style={[styles.category, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
              {recommendation.category}
            </Text>
          </View>
          <Text style={[styles.issue, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]} numberOfLines={2}>
            {recommendation.issue}
          </Text>
          <Text style={[styles.fix, { fontFamily: typography.fonts.body, color: palette.textSecondary }]} numberOfLines={2}>
            {recommendation.recommendation}
          </Text>
          <View style={styles.tags}>
            <View style={[styles.tag, { borderColor: palette.stroke }]}>
              <Text style={[styles.tagText, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
                Impact · {recommendation.impact}
              </Text>
            </View>
            <View style={[styles.tag, { borderColor: palette.stroke }]}>
              <Text style={[styles.tagText, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
                Effort · {recommendation.effort}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>

      <RecSheet
        visible={sheetOpen}
        recommendation={recommendation}
        rail={rail}
        onClose={() => setSheetOpen(false)}
      />
    </>
  );
}

interface RecSheetProps {
  visible: boolean;
  recommendation: Recommendation;
  rail: string;
  onClose: () => void;
}

export function RecSheet({ visible, recommendation, rail, onClose }: RecSheetProps) {
  const { palette, typography, radius, gutters } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      testID="rec-sheet"
    >
      <View style={styles.sheetRoot}>
        <Pressable style={styles.scrim} onPress={onClose} accessibilityLabel="Close" />
        <View
          style={[
            styles.sheet,
            { backgroundColor: palette.surface, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card },
          ]}
        >
          <View style={[styles.handle, { backgroundColor: palette.stroke }]} accessibilityElementsHidden />
          <ScrollView contentContainerStyle={styles.sheetBody}>
            <View style={[styles.rail, { backgroundColor: rail }]} accessibilityElementsHidden />
            <Text style={[styles.sheetTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>
              {recommendation.category}
            </Text>
            <Text style={[styles.sheetIssue, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]}>
              {recommendation.issue}
            </Text>
            <Text style={[styles.sheetFix, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>
              {recommendation.recommendation}
            </Text>
            <View style={styles.tags}>
              <Text style={[styles.tagText, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
                Impact · {recommendation.impact}   Effort · {recommendation.effort}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  rail: {
    width: 4,
  },
  body: {
    flex: 1,
    padding: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  index: {
    fontSize: 13,
    lineHeight: 16,
    marginRight: 10,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginRight: 10,
  },
  chipText: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '700',
  },
  category: {
    fontSize: 11,
    lineHeight: 14,
    flexShrink: 1,
  },
  issue: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 4,
  },
  fix: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 10,
  },
  tags: {
    flexDirection: 'row',
  },
  tag: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginRight: 8,
  },
  tagText: {
    fontSize: 11,
    lineHeight: 14,
  },
  sheetRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    maxHeight: '75%',
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 10,
  },
  sheetBody: {
    padding: 20,
    paddingBottom: 40,
  },
  sheetTitle: {
    fontSize: 22,
    lineHeight: 26,
    marginTop: 8,
    marginBottom: 8,
  },
  sheetIssue: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 8,
  },
  sheetFix: {
    fontSize: 15,
    lineHeight: 21,
    marginBottom: 12,
  },
});