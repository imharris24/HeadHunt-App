/**
 * Score hero (docs/DESIGN.md §6.2) — OVERALL SEO SCORE mono label, big count-up
 * readout, /100, grade badge, 4dp score bar, one-line summary. Count-up respects
 * the user's reduce-motion preference.
 */

import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useTheme, gradeColor } from '../theme';
import { GradeBadge } from './common/GradeBadge';

interface ScoreHeroProps {
  score: number;
  grade: string;
  summary: string;
}

function useCountUp(target: number, duration = 800): number {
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
  }, [target, duration, reduceMotion]);

  return value;
}

export function ScoreHero({ score, grade, summary }: ScoreHeroProps) {
  const { palette, typography, radius, sizes } = useTheme();
  const color = gradeColor(grade, palette);
  const shown = useCountUp(score);

  return (
    <View
      style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.hero }]}
      accessible
      accessibilityLabel={`Overall SEO score ${score} out of 100, grade ${grade}`}
      testID="score-hero"
    >
      <Text style={[styles.label, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
        OVERALL SEO SCORE
      </Text>
      <View style={styles.readoutRow}>
        <Text style={[styles.score, { fontFamily: typography.fonts.monoBold, color: palette.text }]}>{shown}</Text>
        <Text style={[styles.outOf, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>/100</Text>
        <GradeBadge grade={grade} />
      </View>
      <View style={[styles.track, { backgroundColor: palette.surfaceAlt }]}>
        <View
          style={[styles.fill, { backgroundColor: color, width: `${Math.max(0, Math.min(100, score))}%` }]}
          testID="score-bar"
        />
      </View>
      {summary ? (
        <Text style={[styles.summary, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>{summary}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 20,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  readoutRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  score: {
    fontSize: 40,
    lineHeight: 44,
    marginRight: 6,
  },
  outOf: {
    fontSize: 15,
    lineHeight: 21,
    marginRight: 12,
  },
  track: {
    height: 4,
    borderRadius: 2,
    marginTop: 14,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
  summary: {
    fontSize: 15,
    lineHeight: 21,
    marginTop: 12,
  },
});