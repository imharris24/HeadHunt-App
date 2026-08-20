/**
 * DetailRow — label/value pair used across report detail sections. Value may be
 * plain text or a custom node, optionally tinted by a status.
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../../theme';

type RowStatus = 'ok' | 'warn' | 'bad' | 'neutral';

interface DetailRowProps {
  label: string;
  value?: React.ReactNode;
  status?: RowStatus;
  mono?: boolean;
  last?: boolean;
}

export function statusColor(status: RowStatus, palette: ReturnType<typeof useTheme>['palette']): string {
  switch (status) {
    case 'ok':
      return palette.ok;
    case 'warn':
      return palette.caution;
    case 'bad':
      return palette.danger;
    default:
      return palette.textSecondary;
  }
}

export function statusIcon(status: RowStatus): keyof typeof Feather.glyphMap {
  switch (status) {
    case 'ok':
      return 'check-circle';
    case 'warn':
      return 'alert-triangle';
    case 'bad':
      return 'x-circle';
    default:
      return 'minus';
  }
}

export function DetailRow({ label, value, status, mono, last }: DetailRowProps) {
  const { palette, typography } = useTheme();
  const color = statusColor(status ?? 'neutral', palette);

  return (
    <View style={[styles.row, !last && { borderBottomColor: palette.stroke, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Text style={[styles.label, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>{label}</Text>
      {value === undefined || value === null || value === '' ? (
        <Text style={[styles.empty, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>—</Text>
      ) : typeof value === 'string' || typeof value === 'number' ? (
        <Text
          style={[
            styles.value,
            {
              fontFamily: mono ? typography.fonts.mono : typography.fonts.bodySemiBold,
              color: status ? color : palette.text,
            },
          ]}
        >
          {value}
        </Text>
      ) : (
        <View style={styles.valueNode}>{value}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: 16,
  },
  label: {
    fontSize: 13,
    lineHeight: 18,
    flexShrink: 1,
  },
  value: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
    flexShrink: 1,
  },
  valueNode: {
    flexShrink: 1,
    alignItems: 'flex-end',
  },
  empty: {
    fontSize: 13,
    lineHeight: 18,
  },
});