/**
 * Scanning screen (docs/DESIGN.md §6.8 Loading) — pulsing primary bar + mono
 * stage ticker. Mounts the hidden WebView so the acquisition pipeline runs.
 */

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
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
  const { palette, typography, radius } = useTheme();
  const { ui } = useScan();
  const pulse = useRef(new Animated.Value(0)).current;
  const [elapsed, setElapsed] = useState(0);

  const stage = ui.stage as ScanStage;
  const step = currentStep(stage);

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

  const translateX = pulse.interpolate({ inputRange: [0, 1], outputRange: [-120, 320] });

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.card }]} testID="scan-progress">
        <Text style={[styles.eyebrow, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
          HUNTING SEO · {formatDuration(elapsed)}
        </Text>

        <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
          <Animated.View
            style={[styles.bar, { backgroundColor: palette.primary, transform: [{ translateX }] }]}
            testID="progress-bar"
          />
        </View>

        <View style={styles.ticker} accessibilityLiveRegion="polite">
          {TICKER.map((stepItem, index) => {
            const done = index < step;
            const current = index === step;
            return (
              <View key={stepItem.key} style={styles.step}>
                <Text style={[styles.stepGlyph, { fontFamily: typography.fonts.monoBold, color: done ? palette.ok : current ? palette.primary : palette.textTertiary }]}>
                  {done ? '✓' : '·'}
                </Text>
                <Text
                  style={[
                    styles.stepLabel,
                    { fontFamily: typography.fonts.mono, color: current ? palette.text : done ? palette.textSecondary : palette.textTertiary },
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
    paddingHorizontal: 16,
  },
  card: {
    borderWidth: 1,
    padding: 20,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  track: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  bar: {
    width: 120,
    height: '100%',
    borderRadius: 2,
  },
  ticker: {
    marginTop: 18,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 3,
  },
  stepGlyph: {
    width: 16,
    fontSize: 13,
    lineHeight: 16,
  },
  stepLabel: {
    fontSize: 13,
    lineHeight: 16,
  },
});