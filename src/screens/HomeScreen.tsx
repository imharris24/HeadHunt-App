/**
 * Home tab — search hero + the 5 most recent scans. Full history lives in the
 * History tab.
 */

import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Keyboard } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useScan } from '../hooks/useScan';
import { useHistory } from '../hooks/useHistory';
import { SearchBar } from '../components/SearchBar';
import { HistoryList } from '../components/HistoryList';
import { EmptyState } from '../components/common/EmptyState';

interface HomeScreenProps {
  onOpenHistory: () => void;
}

const RECENT_LIMIT = 5;

export function HomeScreen({ onOpenHistory }: HomeScreenProps) {
  const { palette, typography, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const { ui, runScan } = useScan();
  const { entries, loaded, refresh, deleteEntry, clearAll, openEntry } = useHistory();
  const [value, setValue] = useState('');

  const active = ui.stage === 'Validating' || ui.stage === 'Preflight' || ui.stage === 'Loading';

  useEffect(() => {
    refresh();
  }, [refresh]);

  const submit = () => {
    Keyboard.dismiss();
    if (value.trim()) {
      runScan(value);
    }
  };

  const recents = entries.slice(0, RECENT_LIMIT);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: 12 },
        ]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={[styles.eyebrowBadge, { backgroundColor: palette.surfaceAlt, borderColor: palette.stroke }]}>
            <Feather name="search" size={12} color={palette.accent} />
            <Text style={[styles.eyebrow, { fontFamily: typography.fonts.monoBold, color: palette.accent }]}>
              SEO AUDIT ENGINE
            </Text>
          </View>
          <Text style={[styles.brand, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>
            HeadHunt
          </Text>
          <Text style={[styles.tagline, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>
            Analyze, inspect, and elevate any website's SEO performance.
          </Text>
        </View>

        <SearchBar value={value} onChangeText={setValue} onSubmit={submit} disabled={active} />

        <View style={[styles.listHeader, { marginTop: spacing.xxl }]}>
          <Text style={[styles.listTitle, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>
            Recent Hunts
          </Text>
          {recents.length > 0 ? (
            <View style={[styles.countPill, { backgroundColor: palette.surfaceAlt }]}>
              <Text style={[styles.listCount, { fontFamily: typography.fonts.monoBold, color: palette.textSecondary }]}>
                {recents.length} of {entries.length}
              </Text>
            </View>
          ) : null}
        </View>

        {loaded && recents.length === 0 ? (
          <EmptyState
            title="No hunts yet"
            hint="Paste a URL above to run your first SEO scan."
          />
        ) : (
          <HistoryList
            entries={recents}
            onOpen={openEntry}
            onDelete={deleteEntry}
            onClearAll={clearAll}
            limit={RECENT_LIMIT}
            onShowAll={onOpenHistory}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: 20,
  },
  header: {
    marginBottom: 20,
  },
  eyebrowBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    marginBottom: 10,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
  },
  brand: {
    fontSize: 40,
    lineHeight: 46,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  listTitle: {
    fontSize: 22,
    lineHeight: 28,
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  listCount: {
    fontSize: 12,
    lineHeight: 16,
  },
});