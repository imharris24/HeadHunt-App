/**
 * Home tab — search hero + the 5 most recent scans. Full history lives in the
 * History tab.
 */

import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, Keyboard } from 'react-native';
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
          <Text style={[styles.eyebrow, { fontFamily: typography.fonts.mono, color: palette.accent }]}>
            SEO AUDIT TOOL
          </Text>
          <Text style={[styles.brand, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>
            HeadHunt
          </Text>
          <Text style={[styles.tagline, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>
            Paste a URL and hunt down its SEO.
          </Text>
        </View>

        <SearchBar value={value} onChangeText={setValue} onSubmit={submit} disabled={active} />

        <View style={[styles.listHeader, { marginTop: spacing.xxl }]}>
          <Text style={[styles.listTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>
            Recent
          </Text>
          {recents.length > 0 ? (
            <Text style={[styles.listCount, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
              {recents.length} of {entries.length}
            </Text>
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
    marginBottom: 18,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.6,
    marginBottom: 8,
  },
  brand: {
    fontSize: 38,
    lineHeight: 44,
  },
  tagline: {
    fontSize: 15,
    lineHeight: 21,
    marginTop: 4,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 24,
    lineHeight: 30,
  },
  listCount: {
    fontSize: 13,
    lineHeight: 16,
  },
});