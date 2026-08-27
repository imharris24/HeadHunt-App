/**
 * BottomTabBar — floating pill navigation with Home / History tabs. Pads for
 * the platform's navigation insets (3-button and gesture nav on Android,
 * home indicator on iOS) via the safe-area context.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';

export type MainTab = 'home' | 'history';

interface BottomTabBarProps {
  active: MainTab;
  onChange: (tab: MainTab) => void;
  bottomInset: number;
}

const TABS: { key: MainTab; label: string; icon: keyof typeof Feather.glyphMap }[] = [
  { key: 'home', label: 'Home', icon: 'home' },
  { key: 'history', label: 'History', icon: 'clock' },
];

export function BottomTabBar({ active, onChange, bottomInset }: BottomTabBarProps) {
  const { palette, typography, radius, shadows } = useTheme();

  return (
    <View
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(bottomInset, 10), backgroundColor: palette.background },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            backgroundColor: palette.surface,
            borderRadius: radius.pill,
            borderColor: palette.stroke,
            ...shadows.raised(palette),
          },
        ]}
      >
        {TABS.map((tab) => {
          const isActive = active === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onChange(tab.key)}
              style={({ pressed }) => [
                styles.tab,
                {
                  backgroundColor: isActive ? palette.surfaceAlt : 'transparent',
                  borderRadius: radius.pill,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              testID={`tab-${tab.key}`}
            >
              <View
                style={[
                  styles.iconWrap,
                  { backgroundColor: isActive ? palette.primary : 'transparent', borderRadius: radius.pill },
                ]}
              >
                <Feather
                  name={tab.icon}
                  size={18}
                  color={isActive ? palette.onPrimary : palette.textTertiary}
                />
              </View>
              <Text
                style={[
                  styles.label,
                  {
                    fontFamily: typography.fonts.bodySemiBold,
                    color: isActive ? palette.text : palette.textTertiary,
                  },
                ]}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    borderWidth: StyleSheet.hairlineWidth,
    padding: 6,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  iconWrap: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  label: {
    fontSize: 14,
    lineHeight: 18,
  },
});