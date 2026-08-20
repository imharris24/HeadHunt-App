/**
 * SocialPreview — renders how this page would look when shared on social
 * platforms (Open Graph / Twitter Card) plus a tag-presence checklist.
 */

import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { DetailRow } from './DetailRow';
import { Pill } from './Pill';
import type { Snapshot } from '../../domain/model/types';

interface SocialPreviewProps {
  snapshot: Snapshot;
}

const OG_LABELS: Record<string, string> = {
  title: 'og:title',
  description: 'og:description',
  image: 'og:image',
  type: 'og:type',
  url: 'og:url',
  site_name: 'og:site_name',
  locale: 'og:locale',
  'image:alt': 'og:image:alt',
};

function RemoteImage({ uri, height }: { uri?: string; height: number }) {
  const { palette, radius } = useTheme();
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View style={[styles.imgFallback, { height, backgroundColor: palette.surfaceAlt, borderBottomColor: palette.stroke }]}>
        <Text style={[styles.imgFallbackText, { fontFamily: 'JetBrainsMono-400', color: palette.textTertiary }]}>
          no preview image
        </Text>
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      style={{ width: '100%', height, borderTopLeftRadius: radius.card, borderTopRightRadius: radius.card }}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

export function SocialPreview({ snapshot }: SocialPreviewProps) {
  const { palette, typography, radius } = useTheme();
  const og = snapshot.openGraph || {};
  const tw = snapshot.twitter || {};
  const host = (() => {
    try {
      return new URL(snapshot.url).hostname.replace(/^www\./i, '');
    } catch {
      return snapshot.url;
    }
  })();

  const ogTitle = og.title || snapshot.basic?.title || 'Untitled page';
  const ogDesc = og.description || snapshot.basic?.metaDescription || 'No description provided for this page.';
  const ogImage = og.image || og['image:url'] || og['image:secure_url'];

  const ogKeys = Object.keys(og);
  const ogPresent = ogKeys.filter((k) => OG_LABELS[k]).length;
  const ogTotal = Object.keys(OG_LABELS).length;
  const hasOg = ogPresent > 0;

  const twKeys = Object.keys(tw);
  const hasTw = twKeys.length > 0;

  return (
    <SectionCard title="Social sharing preview" icon="share-2" testID="social-preview">
      <View style={[styles.preview, { backgroundColor: palette.background, borderColor: palette.stroke, borderRadius: radius.card }]}>
        <RemoteImage uri={ogImage} height={140} />
        <View style={styles.previewBody}>
          <Text style={[styles.previewDomain, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]} numberOfLines={1}>
            {og['site_name'] || host}
          </Text>
          <Text style={[styles.previewTitle, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]} numberOfLines={2}>
            {ogTitle}
          </Text>
          <Text style={[styles.previewDesc, { fontFamily: typography.fonts.body, color: palette.textSecondary }]} numberOfLines={3}>
            {ogDesc}
          </Text>
        </View>
      </View>

      <View style={styles.checks}>
        <View style={styles.checkCol}>
          <Text style={[styles.colTitle, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
            OPEN GRAPH
          </Text>
          <View style={styles.chipGrid}>
            {Object.entries(OG_LABELS).map(([key, label]) => (
              <Pill
                key={key}
                mono
                bordered
                color={og[key] ? palette.ok : palette.danger}
              >
                {og[key] ? '✓ ' : '✕ '}
                {label}
              </Pill>
            ))}
          </View>
        </View>

        <View style={styles.checkCol}>
          <Text style={[styles.colTitle, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
            TWITTER CARD
          </Text>
          <View style={styles.chipGrid}>
            {['card', 'title', 'description', 'image'].map((key) => (
              <Pill
                key={key}
                mono
                bordered
                color={tw[key] ? palette.ok : palette.danger}
              >
                {tw[key] ? '✓ ' : '✕ '}
                twitter:{key}
              </Pill>
            ))}
          </View>
        </View>
      </View>

      <View style={styles.rows}>
        <DetailRow
          label="OG tags found"
          value={hasOg ? `${ogPresent}/${ogTotal} essential` : 'None'}
          status={ogPresent === 0 ? 'bad' : ogPresent <= 3 ? 'warn' : 'ok'}
          last
        />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  preview: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  imgFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  imgFallbackText: {
    fontSize: 12,
  },
  previewBody: {
    padding: 12,
  },
  previewDomain: {
    fontSize: 11,
    lineHeight: 14,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewTitle: {
    fontSize: 15,
    lineHeight: 20,
    marginTop: 6,
  },
  previewDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  checks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    marginTop: 16,
  },
  checkCol: {
    flex: 1,
    minWidth: 150,
  },
  colTitle: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 8,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  rows: {
    marginTop: 8,
  },
});