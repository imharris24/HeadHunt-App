/**
 * History list (docs/DESIGN.md §6.6) — host + grade badge + score chip +
 * relative time + mint initial avatar. Tap re-opens from saved JSON; long-press
 * opens a delete / clear-all menu.
 */

import React from 'react';
import { Alert, FlatList, StyleSheet, Text, View, Pressable, type ListRenderItem } from 'react-native';
import { useTheme } from '../theme';
import { formatRelativeTime } from '../utils/format';
import { GradeBadge } from './common/GradeBadge';
import type { HistoryEntry } from '../domain/model/types';

interface HistoryListProps {
  entries: HistoryEntry[];
  onOpen: (id: number) => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
}

export function HistoryList({ entries, onOpen, onDelete, onClearAll }: HistoryListProps) {
  const { palette, typography, spacing, radius, sizes } = useTheme();

  const handleLongPress = (entry: HistoryEntry) => {
    Alert.alert(entry.host, undefined, [
      { text: 'Delete this entry', style: 'destructive', onPress: () => onDelete(entry.id) },
      { text: 'Clear all history', style: 'destructive', onPress: onClearAll },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const renderRow: ListRenderItem<HistoryEntry> = ({ item }) => (
    <Pressable
      onPress={() => onOpen(item.id)}
      onLongPress={() => handleLongPress(item)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? palette.surfaceAlt : palette.surface, borderBottomColor: palette.stroke },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Open scan of ${item.host}`}
      testID="history-row"
    >
      <View
        style={[styles.avatar, { backgroundColor: palette.secondary }]}
        accessibilityElementsHidden
      >
        <Text style={[styles.avatarText, { color: palette.onSecondary, fontFamily: typography.fonts.monoBold }]}>
          {item.host.charAt(0).toUpperCase()}
        </Text>
      </View>
      <View style={styles.main}>
        <Text style={[styles.host, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]} numberOfLines={1}>
          {item.host}
        </Text>
        <Text style={[styles.time, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>
          {formatRelativeTime(item.createdAt)}
        </Text>
      </View>
      <GradeBadge grade={item.grade} size="sm" />
      <Text style={[styles.score, { fontFamily: typography.fonts.mono, color: palette.textSecondary }]}>
        {item.score}/100
      </Text>
    </Pressable>
  );

  return (
    <FlatList
      data={entries}
      keyExtractor={(item) => String(item.id)}
      renderItem={renderRow}
      contentContainerStyle={{ borderRadius: radius.card, overflow: 'hidden' }}
      style={styles.list}
      testID="history-list"
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 64,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    lineHeight: 20,
  },
  main: {
    flex: 1,
    marginRight: 12,
  },
  host: {
    fontSize: 17,
    lineHeight: 22,
  },
  time: {
    fontSize: 11,
    lineHeight: 14,
    marginTop: 2,
  },
  score: {
    fontSize: 13,
    lineHeight: 16,
    marginLeft: 10,
  },
});