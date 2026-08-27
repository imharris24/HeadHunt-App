/**
 * PerformanceReport — payload size, script/style loading strategy and a
 * resource-weight bar chart.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../theme';
import { SectionCard } from './SectionCard';
import { DetailRow } from './DetailRow';
import { Pill } from './Pill';
import { formatLatency, formatBytes } from '../../utils/format';
import type { Snapshot } from '../../domain/model/types';

interface PerformanceReportProps {
  snapshot: Snapshot;
}

export function PerformanceReport({ snapshot }: PerformanceReportProps) {
  const { palette, typography, radius } = useTheme();
  const p = snapshot.performance;
  if (!p) return null;

  const htmlKB = p.htmlSizeKB ?? Math.round((p.htmlSizeBytes ?? 0) / 1024);
  const totalKB = p.estimated?.totalPageKB ?? htmlKB;
  const externalKB = Math.max(0, totalKB - htmlKB);
  const htmlPct = totalKB > 0 ? Math.round((htmlKB / totalKB) * 100) : 0;
  const htmlColor = htmlKB > 100 ? palette.danger : htmlKB > 50 ? palette.caution : palette.ok;
  const totalColor = totalKB > 2000 ? palette.danger : totalKB > 1000 ? palette.caution : palette.ok;
  const latency = p.fetchTimeMs ?? 0;
  const latencyColor = latency < 1000 ? palette.ok : latency < 3000 ? palette.caution : palette.danger;

  return (
    <SectionCard title="Performance" icon="zap" testID="performance-report">
      <View style={styles.grid}>
        <Tile label="HTML size" value={`${htmlKB} KB`} color={htmlColor} />
        <Tile label="Est. total" value={`${totalKB} KB`} color={totalColor} />
        <Tile label="Fetch time" value={formatLatency(latency)} color={latencyColor} />
        <Tile label="Stylesheets" value={String(p.totalStylesheets ?? 0)} />
      </View>

      {totalKB > 0 ? (
        <View style={styles.weightWrap}>
          <Text style={[styles.subTitle, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
            ESTIMATED PAGE WEIGHT
          </Text>
          <View style={[styles.weightBar, { backgroundColor: palette.surfaceAlt, borderRadius: radius.pill }]}>
            <View style={[styles.weightHtml, { width: `${htmlPct}%`, backgroundColor: htmlColor, borderTopLeftRadius: radius.pill, borderBottomLeftRadius: radius.pill }]} />
            <View style={[styles.weightExt, { flex: 1, backgroundColor: palette.accent, borderTopRightRadius: radius.pill, borderBottomRightRadius: radius.pill }]} />
          </View>
          <View style={styles.legend}>
            <Text style={[styles.legendText, { fontFamily: typography.fonts.mono, color: htmlColor }]}>
              ■ {htmlKB} KB markup
            </Text>
            <Text style={[styles.legendText, { fontFamily: typography.fonts.mono, color: palette.accent }]}>
              ■ {externalKB} KB resources
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.rows}>
        <DetailRow
          label="Scripts"
          value={
            <Text style={[styles.mono, { fontFamily: typography.fonts.mono, color: palette.text }]}>
              {p.totalScripts ?? 0} total · {p.totalExternalScripts ?? 0} external · {p.totalInlineScripts ?? 0} inline
            </Text>
          }
          mono
        />
        <DetailRow
          label="Loading strategy"
          value={
            <Text style={[styles.mono, { fontFamily: typography.fonts.mono, color: palette.text }]}>
              {p.deferScripts ?? 0} defer · {p.asyncScripts ?? 0} async · {p.moduleScripts ?? 0} module
            </Text>
          }
          mono
        />
        <DetailRow
          label="Render-blocking risk"
          value={
            p.renderBlockingRisk ? (
              <Pill color={(p.headScripts ?? 0) >= 3 ? palette.danger : (p.headScripts ?? 0) >= 1 ? palette.caution : palette.ok} bg={palette.surfaceAlt} mono>
                {(p.headScripts ?? 0) >= 1 ? `${p.headScripts} blocking in head` : 'async/deferred'}
              </Pill>
            ) : (
              <Pill color={palette.ok} bg={palette.surfaceAlt} mono>
                none
              </Pill>
            )
          }
        />
        <DetailRow label="HTML payload" value={`${formatBytes(p.htmlSizeBytes ?? 0)}`} mono status={(p.htmlSizeBytes ?? 0) > 100 * 1024 ? 'bad' : (p.htmlSizeBytes ?? 0) > 50 * 1024 ? 'warn' : 'ok'} last />
      </View>
    </SectionCard>
  );
}

function Tile({ label, value, color }: { label: string; value: string; color?: string }) {
  const { palette, typography, radius } = useTheme();
  return (
    <View style={[styles.tile, { backgroundColor: palette.surfaceAlt, borderRadius: radius.chip }]}>
      <Text style={[styles.tileValue, { fontFamily: typography.fonts.monoBold, color: color ?? palette.text }]}>{value}</Text>
      <Text style={[styles.tileLabel, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -4,
  },
  tile: {
    flexBasis: '45%',
    flexGrow: 1,
    margin: 4,
    padding: 14,
  },
  tileValue: {
    fontSize: 18,
    lineHeight: 22,
  },
  tileLabel: {
    fontSize: 12,
    lineHeight: 16,
    marginTop: 2,
  },
  weightWrap: {
    marginTop: 18,
  },
  subTitle: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1,
    marginBottom: 8,
  },
  weightBar: {
    height: 10,
    borderRadius: 5,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  weightHtml: {
    height: '100%',
  },
  weightExt: {
    height: '100%',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  legendText: {
    fontSize: 11,
    lineHeight: 14,
  },
  rows: {
    marginTop: 12,
  },
  mono: {
    fontSize: 12,
    lineHeight: 18,
  },
});