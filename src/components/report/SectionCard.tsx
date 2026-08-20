/**
 * SectionCard — titled card container used by every report detail section.
 * When `collapsible`, the header becomes a toggle that collapses/expands the
 * body, with a chevron indicator.
 */

import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';

interface SectionCardProps {
  title: string;
  icon?: keyof typeof Feather.glyphMap;
  right?: React.ReactNode;
  children: React.ReactNode;
  testID?: string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
}

export function SectionCard({ title, icon, right, children, testID, collapsible = false, defaultCollapsed = false }: SectionCardProps) {
  const { palette, typography, radius, shadows } = useTheme();
  const [expanded, setExpanded] = useState(!defaultCollapsed);

  const header = (
    <View style={styles.titleWrap}>
      {icon ? (
        <View style={[styles.iconWrap, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
          <Feather name={icon} size={16} color={palette.primary} />
        </View>
      ) : null}
      <Text style={[styles.title, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]}>{title}</Text>
    </View>
  );

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.card, ...shadows.card(palette) },
      ]}
      testID={testID}
    >
      {collapsible ? (
        <Pressable
          onPress={() => setExpanded((v) => !v)}
          style={({ pressed }) => [styles.header, { borderBottomColor: palette.stroke }, pressed && styles.headerPressed]}
          accessibilityRole="button"
          accessibilityState={{ expanded }}
          accessibilityLabel={`${title}, ${expanded ? 'expanded' : 'collapsed'}`}
          testID={`${testID}-toggle`}
        >
          {header}
          <View style={styles.headerRight}>
            {right}
            <Feather name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={palette.textTertiary} />
          </View>
        </Pressable>
      ) : (
        <View style={[styles.header, { borderBottomColor: palette.stroke }]}>
          {header}
          {right}
        </View>
      )}
      {expanded ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerPressed: {
    backgroundColor: 'rgba(128, 128, 128, 0.06)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    marginRight: 12,
  },
  iconWrap: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    flexShrink: 1,
  },
  body: {
    padding: 16,
  },
});