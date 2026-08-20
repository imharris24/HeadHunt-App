/**
 * Home screen (docs/DESIGN.md §6.1, §6.6, §6.8) — search hero + history.
 */

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Keyboard } from 'react-native';
import { useTheme } from '../theme';
import { useScan } from '../hooks/useScan';
import { useHistory } from '../hooks/useHistory';
import { SearchBar } from '../components/SearchBar';
import { HistoryList } from '../components/HistoryList';
import { EmptyState } from '../components/common/EmptyState';

export function HomeScreen() {
  const { palette, typography, spacing, gutters } = useTheme();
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

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.header}>
        <Text style={[styles.brand, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>SEO Health</Text>
        <Text style={[styles.tagline, { fontFamily: typography.fonts.body, color: palette.textSecondary }]}>
          Paste a URL to hunt its SEO.
        </Text>
      </View>

      <SearchBar value={value} onChangeText={setValue} onSubmit={submit} disabled={active} />

      <View style={[styles.listHeader, { marginTop: gutters.vertical }]}>
        <Text style={[styles.listTitle, { fontFamily: typography.fonts.display, color: palette.text }]}>History</Text>
        {entries.length > 0 ? (
          <Text style={[styles.listCount, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
            {entries.length} scans
          </Text>
        ) : null}
      </View>

      {loaded && entries.length === 0 ? (
        <EmptyState />
      ) : (
        <HistoryList entries={entries} onOpen={openEntry} onDelete={deleteEntry} onClearAll={clearAll} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  header: {
    marginBottom: 16,
  },
  brand: {
    fontSize: 32,
    lineHeight: 36,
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
    marginBottom: 8,
  },
  listTitle: {
    fontSize: 22,
    lineHeight: 26,
  },
  listCount: {
    fontSize: 13,
    lineHeight: 16,
  },
});