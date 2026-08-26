/**
 * Result screen — report layout. Top of the page carries the essentials
 * (score gauge, site meta, quick stats, social preview); scrolling reveals the
 * detail: headings, content, links, images, the category breakdown,
 * recommendations, then deep technical signals. No ads.
 */

import React, { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useScan } from '../hooks/useScan';
import { ScoreHero } from '../components/ScoreHero';
import { QuickStats } from '../components/QuickStats';
import { CategoryList } from '../components/CategoryList';
import { RecCard } from '../components/RecCard';
import { FaviconAvatar } from '../components/FaviconAvatar';
import { SocialPreview } from '../components/report/SocialPreview';
import { HeadingOutline } from '../components/report/HeadingOutline';
import { ContentInsights } from '../components/report/ContentInsights';
import { LinkReport } from '../components/report/LinkReport';
import { ImageReport } from '../components/report/ImageReport';
import { SecurityChecklist } from '../components/report/SecurityChecklist';
import { PerformanceReport } from '../components/report/PerformanceReport';
import { SchemaReport } from '../components/report/SchemaReport';
import { MetaInspector } from '../components/report/MetaInspector';
import { hostOf } from '../data/source/local/scanMapper';
import { formatLatency } from '../utils/format';
import { preloadInterstitialAd, showInterstitialAd } from '../data/ads/adManager';
import type { Report } from '../domain/model/types';

interface ResultScreenProps {
  report: Report;
}

export function ResultScreen({ report }: ResultScreenProps) {
  const { palette, typography, radius, sizes, shadows } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { goHome, ui } = useScan();
  const isFromHistory = ui.stage === 'Success' && ui.isFromHistory === true;
  const redirected = report.finalUrl !== report.url;
  const cms = report.snapshot.basic.cms;
  const host = hostOf(report.url) ?? report.url;
  const contentMaxWidth = Math.min(width - 40, sizes.contentMaxWidth);

  useEffect(() => {
    let mounted = true;

    const loadAndShowAd = async () => {
      await preloadInterstitialAd();
      if (!mounted) return;
      
      await new Promise((resolve) => setTimeout(resolve, 2000));
      
      if (mounted) {
        await showInterstitialAd();
      }
    };

    loadAndShowAd();

    return () => {
      mounted = false;
    };
  }, [report]);

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={[styles.topBar, { paddingTop: insets.top + 6 }]}>
        <Pressable
          onPress={goHome}
          hitSlop={12}
          style={({ pressed }) => [styles.back, { backgroundColor: palette.surface, borderRadius: radius.pill, opacity: pressed ? 0.6 : 1 }]}
          accessibilityRole="button"
          accessibilityLabel="Back to home"
          testID="back-home"
        >
          <Feather name="arrow-left" size={22} color={palette.text} />
        </Pressable>
        <Text style={[styles.topTitle, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>Report</Text>
      </View>

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 32 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.content, { width: contentMaxWidth }]}>
          <ScoreHero score={report.overallScore} grade={report.grade} summary={report.summary} isFromHistory={isFromHistory} />

          <View
            style={[
              styles.meta,
              { backgroundColor: palette.surface, borderColor: palette.stroke, borderRadius: radius.card, ...shadows.card(palette) },
            ]}
          >
            <FaviconAvatar host={host} size={52} />
            <View style={styles.metaMain}>
              <Text style={[styles.metaHost, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]} numberOfLines={1}>
                {host}
              </Text>
              <Text style={[styles.metaUrl, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={2}>
                {report.url}
              </Text>
              <View style={styles.chipRow}>
                <View style={[styles.chip, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
                  <Text style={[styles.chipText, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
                    HTTP {report.httpStatus ?? '—'}
                  </Text>
                </View>
                <View style={[styles.chip, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
                  <Text style={[styles.chipText, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
                    {formatLatency(report.fetchTimeMs)}
                  </Text>
                </View>
                {cms ? (
                  <View style={[styles.chip, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
                    <Text style={[styles.chipText, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]} numberOfLines={1}>
                      {cms}
                    </Text>
                  </View>
                ) : null}
                {redirected ? (
                  <View style={[styles.chip, { backgroundColor: palette.accent, borderRadius: radius.chip }]}>
                    <Feather name="arrow-up-right" size={11} color={palette.onAccent} />
                    <Text style={[styles.chipText, { fontFamily: typography.fonts.mono, color: palette.onAccent }]}>Redirected</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>Quick stats</Text>
            <QuickStats stats={report.quickStats} />
          </View>

          <View style={styles.section}>
            <SocialPreview snapshot={report.snapshot} />
          </View>

          {report.recommendations.length > 0 ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>Recommendations</Text>
              {report.recommendations.map((rec, index) => (
                <View key={`${rec.category}-${index}`} style={styles.recSpacing}>
                  <RecCard recommendation={rec} index={index} />
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>Breakdown</Text>
            <CategoryList report={report} />
          </View>

          <View style={styles.section}>
            <PerformanceReport snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <SecurityChecklist snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <HeadingOutline snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <ContentInsights snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <LinkReport snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <ImageReport snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <SchemaReport snapshot={report.snapshot} />
          </View>

          <View style={styles.section}>
            <MetaInspector snapshot={report.snapshot} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  back: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  topTitle: {
    fontSize: 24,
    lineHeight: 30,
  },
  scroll: {
    paddingHorizontal: 20,
  },
  content: {
    alignSelf: 'center',
    paddingBottom: 8,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginTop: 14,
    borderWidth: StyleSheet.hairlineWidth,
  },
  metaMain: {
    flex: 1,
    marginLeft: 14,
  },
  metaHost: {
    fontSize: 17,
    lineHeight: 22,
  },
  metaUrl: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  chipText: {
    fontSize: 11,
    lineHeight: 14,
  },
  section: {
    marginTop: 22,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 30,
    marginBottom: 14,
  },
  recSpacing: {
    marginBottom: 10,
  },
});