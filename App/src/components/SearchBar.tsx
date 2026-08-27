/**
 * Search bar — large rounded field with globe icon, inline clear button and a
 * filled primary scan button. Primary-tinted focus state with a soft glow.
 */

import React, { useState, useMemo } from 'react';
import { StyleSheet, TextInput, View, Pressable, Text } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { validateUrl } from '../domain/validate/validateUrl';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SearchBar({ value, onChangeText, onSubmit, placeholder = 'Paste a URL to hunt its SEO…', disabled }: SearchBarProps) {
  const { palette, typography, radius, sizes, shadows } = useTheme();
  const [focused, setFocused] = useState(false);
  
  const validation = useMemo(() => {
    if (!value.trim()) return null;
    return validateUrl(value);
  }, [value]);

  const isValid = validation?.ok === true;
  const showValidation = value.trim().length > 0 && !disabled;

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
          ...shadows.card(palette),
        },
        focused && styles.focusedGlow,
      ]}
    >
      <View style={styles.leftIcon} accessibilityElementsHidden>
        <Feather name="globe" size={20} color={palette.accent} />
      </View>
      <TextInput
        style={[styles.input, { fontFamily: typography.fonts.body, color: palette.text }]}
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
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          hitSlop={8}
          style={({ pressed }) => [styles.clear, { opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Clear URL"
          testID="search-clear"
        >
          <Feather name="x" size={18} color={palette.textTertiary} />
        </Pressable>
      ) : null}
      {showValidation && (
        <View style={styles.validation} accessibilityElementsHidden>
          <Feather
            name={isValid ? 'check-circle' : 'alert-circle'}
            size={18}
            color={isValid ? palette.ok : palette.danger}
          />
        </View>
      )}
      <Pressable
        onPress={onSubmit}
        disabled={disabled || !isValid}
        style={({ pressed }) => [
          styles.submit,
          {
            backgroundColor: pressed ? palette.primaryPressed : palette.primary,
            borderRadius: radius.field,
            opacity: disabled || !isValid ? 0.5 : 1,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel={isValid ? 'Scan' : 'Enter a valid URL to scan'}
        testID="scan-button"
      >
        <Feather name="arrow-right" size={22} color={palette.onPrimary} />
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
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 15,
  },
  clear: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  validation: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  submit: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
});