/**
 * History list — host + favicon avatar + grade badge + score + relative time.
 * Tap re-opens from saved JSON; long-press opens a delete / clear-all menu.
 * When `limit` is set, only the most recent N entries are rendered.
 */

import React from 'react';
import { Alert, FlatList, StyleSheet, Text, View, Pressable, type ListRenderItem } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { formatRelativeTime } from '../utils/format';
import { GradeBadge } from './common/GradeBadge';
import { FaviconAvatar } from './FaviconAvatar';
import type { HistoryEntry } from '../domain/model/types';

interface HistoryListProps {
  entries: HistoryEntry[];
  onOpen: (id: number) => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
  limit?: number;
  onShowAll?: () => void;
}

export function HistoryList({ entries, onOpen, onDelete, onClearAll, limit, onShowAll }: HistoryListProps) {
  const { palette, typography, radius, shadows } = useTheme();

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
        {
          backgroundColor: pressed ? palette.surfaceAlt : palette.surface,
          borderBottomColor: palette.stroke,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={`Open scan of ${item.host}`}
      testID="history-row"
    >
      <FaviconAvatar host={item.host} size={44} />
      <View style={styles.main}>
        <Text style={[styles.host, { fontFamily: typography.fonts.bodySemiBold, color: palette.text }]} numberOfLines={1}>
          {item.host}
        </Text>
        <Text style={[styles.time, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>
          {formatRelativeTime(item.createdAt)}
        </Text>
      </View>
      <GradeBadge grade={item.grade} size="sm" />
      <Text style={[styles.score, { fontFamily: typography.fonts.monoBold, color: palette.textSecondary }]}>
        {item.score}
      </Text>
      <Text style={[styles.scoreSuffix, { fontFamily: typography.fonts.body, color: palette.textTertiary }]}>/100</Text>
    </Pressable>
  );

  const data = limit ? entries.slice(0, limit) : entries;

  return (
    <View style={[styles.card, { backgroundColor: palette.surface, borderColor: palette.stroke, borderWidth: 1, borderRadius: radius.card, ...shadows.card(palette) }]} testID="history-list">
      {limit ? (
        <View testID="recent-list">
          {data.map((item) => (
            <View key={String(item.id)}>{renderRow({ item, index: data.indexOf(item), separators: { highlight: () => {}, unhighlight: () => {}, updateProps: () => {} } })}</View>
          ))}
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderRow}
          testID="history-list-full"
        />
      )}
      {limit && data.length > 0 && onShowAll ? (
        <Pressable
          onPress={onShowAll}
          style={({ pressed }) => [
            styles.showAll,
            { borderTopColor: palette.stroke, backgroundColor: pressed ? palette.surfaceAlt : 'transparent' },
          ]}
          accessibilityRole="button"
          accessibilityLabel="View all history"
          testID="show-all-history"
        >
          <Text style={[styles.showAllText, { fontFamily: typography.fonts.bodySemiBold, color: palette.primary }]}>
            View all history
          </Text>
          <Feather name="chevron-right" size={18} color={palette.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 68,
  },
  main: {
    flex: 1,
    marginLeft: 12,
    marginRight: 12,
  },
  host: {
    fontSize: 16,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    lineHeight: 15,
    marginTop: 2,
  },
  score: {
    fontSize: 15,
    lineHeight: 18,
    marginLeft: 10,
  },
  scoreSuffix: {
    fontSize: 11,
    lineHeight: 18,
  },
  showAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  showAllText: {
    fontSize: 14,
    lineHeight: 18,
  },
});