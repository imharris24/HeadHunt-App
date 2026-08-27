/**
 * Error screen — typed icon + copy + Retry (primary) + Edit URL (accent).
 * Failed scans never save / show ads.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useScan } from '../hooks/useScan';
import { errorCopy } from '../domain/errors';
import type { ScanError, ScanErrorCode } from '../domain/model/types';

function errorIcon(code: ScanErrorCode): { name: keyof typeof Feather.glyphMap; color: 'danger' | 'caution' | 'textTertiary' } {
  switch (code) {
    case 'NO_NETWORK':
      return { name: 'wifi-off', color: 'danger' };
    case 'DNS_FAIL':
      return { name: 'compass', color: 'danger' };
    case 'UNREACHABLE':
      return { name: 'x-octagon', color: 'danger' };
    case 'TLS_ERROR':
      return { name: 'shield-off', color: 'danger' };
    case 'HTTP_403':
    case 'HTTP_404':
      return { name: 'slash', color: 'danger' };
    case 'HTTP_429':
      return { name: 'clock', color: 'caution' };
    case 'HTTP_4XX':
    case 'HTTP_5XX':
      return { name: 'alert-triangle', color: 'caution' };
    case 'NOT_HTML':
      return { name: 'file-text', color: 'caution' };
    case 'BLANK_PAGE':
      return { name: 'eye-off', color: 'caution' };
    case 'PAGE_TOO_LARGE':
      return { name: 'maximize-2', color: 'caution' };
    case 'TIMEOUT':
      return { name: 'clock', color: 'caution' };
    case 'EXTRACTION_FAILED':
    case 'INVALID_URL':
    case 'UNKNOWN':
      return { name: 'alert-circle', color: 'textTertiary' };
  }
}

interface ErrorScreenProps {
  error: ScanError;
}

export function ErrorScreen({ error }: ErrorScreenProps) {
  const { palette, typography, radius, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { retry, editUrl, goHome } = useScan();
  const copy = errorCopy(error);
  const icon = errorIcon(error.code);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.background, paddingTop: insets.top, paddingBottom: insets.bottom },
      ]}
      testID="error-screen"
    >
      <Pressable
        onPress={goHome}
        hitSlop={12}
        style={({ pressed }) => [styles.back, { opacity: pressed ? 0.6 : 1 }]}
        accessibilityRole="button"
        accessibilityLabel="Back to home"
        testID="error-back"
      >
        <Feather name="arrow-left" size={22} color={palette.text} />
      </Pressable>

      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.hero, ...shadows.raised(palette) }]}>
        <View style={[styles.iconRing, { backgroundColor: palette.surfaceAlt }]} accessibilityElementsHidden>
          <Feather name={icon.name} size={34} color={palette[icon.color]} />
        </View>

        <Text style={[styles.title, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>{copy.title}</Text>
        <Text style={[styles.body, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>{copy.body}</Text>
        {error.httpStatus ? (
          <Text style={[styles.status, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
            HTTP {error.httpStatus}
          </Text>
        ) : null}

        <View style={styles.actions}>
          <Pressable
            onPress={retry}
            style={({ pressed }) => [
              styles.button,
              {
                backgroundColor: pressed ? palette.primaryPressed : palette.primary,
                borderRadius: radius.pill,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Retry scan"
            testID="retry-button"
          >
            <Text style={[styles.buttonText, { fontFamily: typography.fonts.bodySemiBold, color: palette.onPrimary }]}>Retry</Text>
          </Pressable>

          <Pressable
            onPress={editUrl}
            style={({ pressed }) => [
              styles.button,
              {
                borderColor: palette.accent,
                borderRadius: radius.pill,
                backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Edit URL"
            testID="edit-url-button"
          >
            <Text style={[styles.buttonText, { fontFamily: typography.fonts.bodySemiBold, color: palette.accent }]}>Edit URL</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  back: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  card: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 40,
    paddingBottom: 60,
    borderWidth: 1,
    marginTop: 8,
  },
  iconRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 8,
  },
  status: {
    fontSize: 13,
    lineHeight: 16,
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 28,
  },
  button: {
    minHeight: 50,
    paddingHorizontal: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginHorizontal: 6,
  },
  buttonText: {
    fontSize: 15,
    lineHeight: 21,
  },
});