/**
 * Scanning screen — pulsing primary bar + stage ticker with the URL under
 * audit. Mounts the hidden WebView so the acquisition pipeline runs.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useScan } from '../hooks/useScan';
import { ScanWebView } from '../data/source/web/webViewFetcher';
import { formatDuration } from '../utils/format';
import type { ScanStage } from '../domain/model/types';

interface TickerStep {
  key: 'fetching' | 'parsing' | 'scoring';
  label: string;
}

const TICKER: TickerStep[] = [
  { key: 'fetching', label: 'Fetching' },
  { key: 'parsing', label: 'Parsing' },
  { key: 'scoring', label: 'Scoring' },
];

function currentStep(stage: ScanStage): number {
  switch (stage) {
    case 'Validating':
    case 'Preflight':
    case 'Loading':
      return 0;
    case 'Extracting':
      return 1;
    case 'Scoring':
      return 2;
    default:
      return 0;
  }
}

export function ScanScreen() {
  const { palette, typography, radius, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { ui } = useScan();
  const pulse = useRef(new Animated.Value(0)).current;
  const [elapsed, setElapsed] = useState(0);

  const stage = ui.stage as ScanStage;
  const step = currentStep(stage);
  const url = ui.stage === 'Idle' ? '' : (ui as { url?: string }).url ?? '';

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - started), 100);
    return () => clearInterval(timer);
  }, []);

  const translateX = pulse.interpolate({ inputRange: [0, 1], outputRange: [-140, 340] });
  const opacity = pulse.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 1, 0.5] });

  return (
    <View style={[styles.container, { backgroundColor: palette.background, paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.hero, ...shadows.raised(palette) }]} testID="scan-progress">
        <View style={styles.eyebrowRow}>
          <View style={[styles.statusBadge, { backgroundColor: palette.surfaceAlt }]}>
            <View style={[styles.pulsingDot, { backgroundColor: palette.primary }]} />
            <Text style={[styles.eyebrow, { fontFamily: typography.fonts.monoBold, color: palette.textSecondary }]}>
              HUNTING SEO
            </Text>
          </View>
          <Text style={[styles.timer, { fontFamily: typography.fonts.monoBold, color: palette.accent }]}>
            {formatDuration(elapsed)}
          </Text>
        </View>

        {url ? (
          <Text style={[styles.url, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={2}>
            {url}
          </Text>
        ) : null}

        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <Animated.View
            style={[
              styles.bar,
              { backgroundColor: palette.primary, transform: [{ translateX }], opacity },
            ]}
            testID="progress-bar"
          />
        </View>

        <View style={styles.ticker} accessibilityLiveRegion="polite">
          {TICKER.map((stepItem, index) => {
            const done = index < step;
            const current = index === step;
            return (
              <View key={stepItem.key} style={styles.step}>
                <View
                  style={[
                    styles.glyphWrap,
                    { backgroundColor: done ? palette.ok : current ? palette.primary : palette.surfaceAlt, borderRadius: radius.pill },
                  ]}
                >
                  <Text
                    style={[
                      styles.stepGlyph,
                      {
                        fontFamily: typography.fonts.monoBold,
                        color: done ? palette.onPrimary : current ? palette.onPrimary : palette.textTertiary,
                      },
                    ]}
                  >
                    {done ? '✓' : current ? '▶' : '·'}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.stepLabel,
                    { fontFamily: typography.fonts.bodySemiBold, color: current ? palette.text : done ? palette.textSecondary : palette.textTertiary },
                  ]}
                >
                  {stepItem.label}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      <ScanWebView />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  card: {
    borderWidth: 1,
    padding: 24,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
  },
  timer: {
    fontSize: 12,
    lineHeight: 16,
  },
  url: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 18,
  },
  track: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  bar: {
    width: 140,
    height: '100%',
    borderRadius: 3,
  },
  ticker: {
    marginTop: 20,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  glyphWrap: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  stepGlyph: {
    fontSize: 13,
    lineHeight: 16,
  },
  stepLabel: {
    fontSize: 15,
    lineHeight: 20,
  },
});