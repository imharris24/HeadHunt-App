/**
 * SchemaReport — structured data (JSON-LD + microdata) types and payload
 * previews.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { Pill } from './Pill';
import { DetailRow } from './DetailRow';
import type { Snapshot } from '../../domain/model/types';

interface SchemaReportProps {
  snapshot: Snapshot;
}

function typeOf(node: unknown): string {
  if (Array.isArray(node)) {
    return node.map((n) => typeOf(n)).filter(Boolean).join(', ') || 'Array';
  }
  if (typeof node === 'object' && node !== null) {
    const t = (node as { '@type'?: unknown })['@type'];
    if (Array.isArray(t)) return t.join(', ');
    if (typeof t === 'string') return t;
  }
  return 'Unknown';
}

function compactPreview(node: unknown, max = 160): string {
  try {
    const json = JSON.stringify(node);
    return json.length > max ? `${json.slice(0, max)}…` : json;
  } catch {
    return 'unreadable';
  }
}

export function SchemaReport({ snapshot }: SchemaReportProps) {
  const { palette, typography, radius } = useTheme();
  const schema = snapshot.schema;
  if (!schema) return null;

  const jsonLd = schema.jsonLd || [];
  const microdataTypes = Object.keys(schema.microdata || {});
  const types = schema.schemaTypes || [];

  return (
    <SectionCard
      title="Structured data"
      icon="code"
      collapsible
      right={
        <Pill mono color={jsonLd.length > 0 ? palette.ok : palette.textTertiary}>
          {jsonLd.length} block{jsonLd.length === 1 ? '' : 's'}
        </Pill>
      }
      testID="schema-report"
    >
      {types.length > 0 ? (
        <View style={styles.chips}>
          {types.map((t) => (
            <Pill key={t} mono bordered color={palette.accent}>
              {t}
            </Pill>
          ))}
        </View>
      ) : (
        <Text style={[styles.empty, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>
          No structured data detected on this page.
        </Text>
      )}

      {jsonLd.length > 0 ? (
        <View style={styles.blocks}>
          {jsonLd.slice(0, 4).map((block, i) => {
            const t = typeOf(block);
            return (
              <View key={i} style={[styles.block, { backgroundColor: palette.surfaceAlt, borderColor: palette.stroke, borderRadius: radius.chip }]}>
                <View style={styles.blockHeader}>
                  <Feather name="code" size={14} color={palette.accent} />
                  <Text style={[styles.blockType, { fontFamily: typography.fonts.monoBold, color: palette.text }]} numberOfLines={1}>
                    {t}
                  </Text>
                </View>
                <Text style={[styles.blockJson, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
                  {compactPreview(block)}
                </Text>
              </View>
            );
          })}
          {jsonLd.length > 4 ? (
            <Text style={[styles.more, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
              +{jsonLd.length - 4} more JSON-LD block{jsonLd.length - 4 === 1 ? '' : 's'}
            </Text>
          ) : null}
        </View>
      ) : null}

      {microdataTypes.length > 0 ? (
        <View style={styles.microdata}>
          <Text style={[styles.subTitle, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>MICRODATA</Text>
          <View style={styles.chips}>
            {microdataTypes.map((t) => (
              <Pill key={t} mono color={palette.warn}>
                {t}
              </Pill>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.rows}>
        <DetailRow label="JSON-LD blocks" value={String(jsonLd.length)} mono />
        <DetailRow label="Schema.org types" value={String(types.length)} mono />
        <DetailRow label="Microdata scopes" value={String(microdataTypes.length)} mono last />
      </View>
    </SectionCard>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  empty: {
    fontSize: 14,
    lineHeight: 20,
  },
  blocks: {
    marginTop: 16,
    gap: 8,
  },
  block: {
    borderWidth: StyleSheet.hairlineWidth,
    padding: 10,
  },
  blockHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  blockType: {
    fontSize: 12,
    lineHeight: 16,
    flex: 1,
  },
  blockJson: {
    fontSize: 11,
    lineHeight: 16,
  },
  more: {
    fontSize: 12,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: 4,
  },
  microdata: {
    marginTop: 16,
  },
  subTitle: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 8,
  },
  rows: {
    marginTop: 16,
  },
});