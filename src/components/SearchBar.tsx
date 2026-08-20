/**
 * Search bar (docs/DESIGN.md §6.1) — 56dp card, teal globe icon left, filled
 * primary scan arrow right, primary focus border.
 */

import React, { useState } from 'react';
import { StyleSheet, TextInput, View, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SearchBar({ value, onChangeText, onSubmit, placeholder = 'Paste a URL to hunt its SEO…', disabled }: SearchBarProps) {
  const { palette, typography, radius, spacing, sizes } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View
      collapsable={false}
      style={[
        styles.container,
        {
          height: sizes.searchBarHeight,
          backgroundColor: palette.surface,
          borderColor: focused ? palette.primary : palette.stroke,
          borderRadius: radius.field,
        },
        focused && styles.focusedGlow,
      ]}
    >
      <View style={styles.leftIcon} accessibilityElementsHidden>
        <Feather name="globe" size={20} color={palette.accent} />
      </View>
      <TextInput
        style={[
          styles.input,
          { fontFamily: typography.fonts.body, color: palette.text },
        ]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={palette.textTertiary}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        returnKeyType="go"
        editable={!disabled}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        accessibilityLabel="URL to scan"
        testID="search-input"
      />
      <Pressable
        onPress={onSubmit}
        disabled={disabled}
        style={({ pressed }) => [
          styles.submit,
          {
            backgroundColor: pressed ? palette.primaryPressed : palette.primary,
            borderRadius: radius.field,
            opacity: disabled ? 0.5 : 1,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Scan"
        testID="scan-button"
      >
        <Feather name="arrow-right" size={20} color={palette.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 14,
    paddingRight: 6,
  },
  focusedGlow: {
    shadowColor: '#C6BF4D',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
  },
  submit: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
});