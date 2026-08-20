/**
 * Grade badge — letter + colored 40% border (docs/DESIGN.md §6.2).
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme, gradeColor } from '../../theme';

interface GradeBadgeProps {
  grade: string;
  size?: 'sm' | 'md';
}

export function gradeTint(color: string): string {
  return color.length === 7 ? `${color}66` : color;
}

export function GradeBadge({ grade, size = 'md' }: GradeBadgeProps) {
  const { palette, typography, spacing } = useTheme();
  const color = gradeColor(grade, palette);

  return (
    <View
      style={[
        styles.badge,
        { borderColor: gradeTint(color), backgroundColor: gradeTint(color) },
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
      ]}
      accessible
      accessibilityLabel={`Grade ${grade}`}
    >
      <Text style={[styles.text, { color, fontFamily: typography.fonts.monoBold }]}>{grade}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 2,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeMd: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  text: {
    fontSize: 13,
    lineHeight: 16,
    fontWeight: '700',
  },
});