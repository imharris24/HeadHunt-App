/**
 * MetaInspector — raw <head> metadata dump: titles, descriptions, keywords,
 * robots directives, canonical, language, hreflang, pagination, redirects and
 * author/generator signals.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { DetailRow, statusColor } from './DetailRow';
import { Pill } from './Pill';
import type { Snapshot } from '../../domain/model/types';

interface MetaInspectorProps {
  snapshot: Snapshot;
}

function Stack({ label, children }: { label: string; children: React.ReactNode }) {
  const { palette, typography } = useTheme();
  return (
    <View style={styles.stack}>
      <Text style={[styles.stackLabel, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>{label}</Text>
      {children}
    </View>
  );
}

function Value({ children }: { children: React.ReactNode }) {
  const { palette, typography } = useTheme();
  return <Text style={[styles.stackValue, { fontFamily: typography.fonts.body, color: palette.text }]}>{children}</Text>;
}

export function MetaInspector({ snapshot }: MetaInspectorProps) {
  const { palette, typography } = useTheme();
  const b = snapshot.basic || {};
  const t = snapshot.technical || {};
  const redirected = snapshot.finalUrl !== snapshot.url;

  const hreflang = b.hreflang || [];
  const pagination = b.pagination || { prev: null, next: null };
  const titleLen = b.titleLength ?? 0;
  const descLen = b.descriptionLength ?? 0;
  const titleTone = titleLen >= 30 && titleLen <= 60 ? 'ok' : titleLen > 0 ? 'warn' : 'bad';
  const descTone = descLen >= 120 && descLen <= 160 ? 'ok' : descLen > 0 ? 'warn' : 'bad';
  const robots = String(b.robots || '');
  const robotsTone = /noindex/i.test(robots) ? 'bad' : /nofollow/i.test(robots) ? 'warn' : robots ? 'ok' : 'bad';
  const titleColor = statusColor(titleTone, palette);
  const descColor = statusColor(descTone, palette);

  return (
    <SectionCard title="Page metadata" icon="info" collapsible testID="meta-inspector">
      <Stack label="TITLE">
        <Value>{b.title || '—'}</Value>
      </Stack>
      <Text style={[styles.bytes, { fontFamily: typography.fonts.mono, color: titleColor }]}>
        {titleLen} characters{titleTone === 'ok' ? ' · ideal' : titleLen > 0 ? ' · aim for 30–60' : ''}
      </Text>

      <Stack label="META DESCRIPTION">
        <Value>{b.metaDescription || '—'}</Value>
      </Stack>
      <Text style={[styles.bytes, { fontFamily: typography.fonts.mono, color: descColor }]}>
        {descLen} characters{descTone === 'ok' ? ' · ideal' : descLen > 0 ? ' · aim for 120–160' : ''}
      </Text>

      {b.keywords ? (
        <>
          <Stack label="KEYWORDS">
            <View style={styles.pills}>
              {String(b.keywords)
                .split(',')
                .map((k) => k.trim())
                .filter(Boolean)
                .map((k) => (
                  <Pill key={k} mono bordered color={palette.textSecondary}>
                    {k}
                  </Pill>
                ))}
            </View>
          </Stack>
        </>
      ) : null}

      <View style={styles.rows}>
        <DetailRow label="Robots" value={robots || '—'} mono status={robotsTone} />
        <DetailRow label="Googlebot" value={b.googlebot || '—'} mono />
        <DetailRow label="Canonical" value={b.canonical || '—'} mono status={b.canonicalMatchesFinal === false ? 'warn' : undefined} />
        <DetailRow label="Language" value={b.language || '—'} mono />
        <DetailRow label="Viewport" value={b.viewport || '—'} mono />
        <DetailRow label="Charset" value={b.charset || '—'} mono />
        <DetailRow label="Theme color" value={b.themeColor || '—'} mono />
        <DetailRow label="Author" value={b.author || '—'} mono />
        <DetailRow label="Generator" value={b.generator || '—'} mono />
        <DetailRow label="Rating" value={b.rating || '—'} mono />
        <DetailRow label="Revisit-after" value={b.revisit || '—'} mono />
      </View>

      {hreflang.length > 0 ? (
        <Stack label="HREFLANG">
          <View style={styles.pills}>
            {hreflang.map((h, i) => (
              <Pill key={i} mono bordered color={palette.accent}>
                {h.lang}
              </Pill>
            ))}
          </View>
        </Stack>
      ) : null}

      {(pagination.prev || pagination.next) ? (
        <View style={styles.rows}>
          <DetailRow label="Prev link" value={pagination.prev || '—'} mono />
          <DetailRow label="Next link" value={pagination.next || '—'} mono />
        </View>
      ) : null}

      {redirected ? (
        <View style={styles.rows}>
          <DetailRow
            label="Redirected from"
            value={snapshot.url}
            mono
            status="warn"
          />
          <DetailRow label="Final URL" value={snapshot.finalUrl} mono status="ok" last />
        </View>
      ) : null}

      <View style={styles.rows}>
        <DetailRow label="HTML version" value={t.htmlVersion || '—'} mono />
        <DetailRow label="Server" value={t.serverInfo || '—'} mono />
        <DetailRow label="Powered by" value={t.poweredBy || '—'} mono last />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  stack: {
    marginBottom: 4,
  },
  stackLabel: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 4,
    marginTop: 12,
  },
  stackValue: {
    fontSize: 14,
    lineHeight: 20,
  },
  bytes: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 8,
  },
  rows: {
    marginTop: 8,
  },
});