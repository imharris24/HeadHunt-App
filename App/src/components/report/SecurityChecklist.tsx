/**
 * SecurityChecklist — pass/fail grid of technical, security and crawlability
 * signals.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import type { Snapshot } from '../../domain/model/types';

interface SecurityChecklistProps {
  snapshot: Snapshot;
}

interface CheckItem {
  label: string;
  pass: boolean;
  note?: string;
  warnOnly?: boolean;
}

export function SecurityChecklist({ snapshot }: SecurityChecklistProps) {
  const { palette, typography, radius } = useTheme();
  const t = snapshot.technical;
  if (!t) return null;

  const ogCount = Object.keys(snapshot.openGraph || {}).length;

  const checks: CheckItem[] = [
    { label: 'HTTPS', pass: !!t.https },
    { label: 'HSTS header', pass: !!t.hsts },
    { label: 'X-Frame-Options', pass: !!t.xFrameOptions },
    { label: 'X-Content-Type-Options', pass: !!t.xContentTypeOptions },
    { label: 'Content Security Policy', pass: !!t.csp },
    { label: 'Referrer-Policy', pass: !!t.referrerPolicy },
    { label: 'Permissions-Policy', pass: !!t.permissionsPolicy },
    { label: 'Viewport meta', pass: !!t.hasViewport },
    { label: 'Charset declared', pass: !!t.hasCharset },
    { label: 'Canonical URL', pass: !!t.hasCanonical },
    { label: 'Robots meta', pass: !!t.hasRobots },
    { label: 'Open Graph tags', pass: ogCount > 0, note: `${ogCount} found` },
    { label: 'Favicon', pass: !!t.hasFavicon },
    { label: 'Web manifest', pass: !!t.hasManifest },
    { label: 'Sitemap link', pass: !!t.hasSitemap, note: t.sitemapUrl || undefined },
    { label: 'RSS feed', pass: !!t.hasRSS },
    { label: 'AMP version', pass: !!t.hasAMP, warnOnly: true },
    { label: 'hreflang tags', pass: (snapshot.basic?.hreflang?.length ?? 0) > 0, note: `${snapshot.basic?.hreflang?.length ?? 0} locales` },
    { label: 'Service worker', pass: !!t.hasServiceWorker },
    { label: 'Resource preconnect', pass: !!t.hasPreconnect, note: t.preconnectCount ? `${t.preconnectCount} hints` : undefined },
  ];

  const passed = checks.filter((c) => c.pass).length;

  return (
    <SectionCard
      title="Technical & security signals"
      icon="shield"
      right={
        <Text style={[styles.summary, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
          {passed}/{checks.length}
        </Text>
      }
      testID="security-checklist"
    >
      <View style={styles.grid}>
        {checks.map((item) => {
          const color = item.pass ? palette.ok : item.warnOnly ? palette.textTertiary : palette.danger;
          return (
            <View key={item.label} style={[styles.check, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
              <Feather name={item.pass ? 'check-circle' : 'x-circle'} size={15} color={color} />
              <View style={styles.checkText}>
                <Text style={[styles.checkLabel, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]}>{item.label}</Text>
                {item.note ? (
                  <Text style={[styles.checkNote, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]} numberOfLines={1}>
                    {item.note}
                  </Text>
                ) : null}
              </View>
            </View>
          );
        })}
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  summary: {
    fontSize: 13,
    lineHeight: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -4,
  },
  check: {
    flexBasis: '46%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    margin: 4,
    padding: 12,
    gap: 8,
  },
  checkText: {
    flex: 1,
  },
  checkLabel: {
    fontSize: 13,
    lineHeight: 17,
  },
  checkNote: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
});