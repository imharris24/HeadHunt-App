/**
 * Score hero — radial gauge (SVG) with count-up readout, grade badge and a
 * one-line summary. Count-up respects the user's reduce-motion preference.
 */

import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useTheme, gradeColor } from '../theme';
import { GradeBadge } from './common/GradeBadge';
import { ScoreRing } from './ScoreRing';

interface ScoreHeroProps {
  score: number;
  grade: string;
  summary: string;
  isFromHistory?: boolean;
}

function useCountUp(target: number, trigger?: number, duration = 800): number {
  const [value, setValue] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const raf = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (mounted) setReduceMotion(enabled);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      setValue(target);
      return;
    }
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        raf.current = requestAnimationFrame(tick);
      }
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [target, duration, reduceMotion, trigger]);

  return value;
}

export function ScoreHero({ score, grade, summary, isFromHistory }: ScoreHeroProps) {
  const { palette, typography, radius, shadows } = useTheme();
  const { width } = useWindowDimensions();
  const color = gradeColor(grade, palette);
  const prevIsFromHistory = useRef(isFromHistory);
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    if (!prevIsFromHistory.current && isFromHistory) {
      setTrigger((t) => t + 1);
    }
    prevIsFromHistory.current = isFromHistory;
  }, [isFromHistory]);

  const shown = useCountUp(score, trigger);
  const wide = width >= 560;
  const ringSize = wide ? 200 : 168;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: palette.surface,
          borderColor: palette.stroke,
          borderRadius: radius.hero,
          ...shadows.raised(palette),
        },
      ]}
      accessible
      accessibilityLabel={`Overall SEO score ${score} out of 100, grade ${grade}`}
      testID="score-hero"
    >
      <View style={[styles.row, wide && styles.rowWide]}>
        <ScoreRing score={score} color={color} size={ringSize} strokeWidth={14}>
          <Text style={[styles.score, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{shown}</Text>
          <Text style={[styles.outOf, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>of 100</Text>
        </ScoreRing>

        <View style={[styles.copy, wide && styles.copyWide]}>
          <Text style={[styles.label, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
            OVERALL SEO SCORE
          </Text>
          <View style={styles.gradeRow}>
            <GradeBadge grade={grade} />
          </View>
          {summary ? (
            <Text style={[styles.summary, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>{summary}</Text>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 20,
  },
  row: {
    alignItems: 'center',
  },
  rowWide: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 28,
  },
  copy: {
    alignItems: 'center',
    marginTop: 16,
  },
  copyWide: {
    flex: 1,
    alignItems: 'flex-start',
    marginTop: 0,
  },
  score: {
    fontSize: 42,
    lineHeight: 46,
  },
  outOf: {
    fontSize: 14,
    lineHeight: 18,
    marginTop: 2,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    textAlign: 'center',
  },
  gradeRow: {
    marginTop: 10,
    marginBottom: 8,
  },
  summary: {
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
  },
});