/**
 * Pill — small rounded tag used across report sections.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';

interface PillProps {
  children: React.ReactNode;
  color?: string;
  bg?: string;
  mono?: boolean;
  bordered?: boolean;
}

export function Pill({ children, color, bg, mono, bordered }: PillProps) {
  const { palette, typography, radius } = useTheme();

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: bg ?? palette.surfaceAlt,
          borderRadius: radius.pill,
          borderColor: bordered ? palette.stroke : 'transparent',
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontFamily: mono ? typography.fonts.mono : typography.fonts.bodySemiBold,
            color: color ?? palette.textSecondary,
          },
        ]}
      >
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    lineHeight: 16,
  },
});