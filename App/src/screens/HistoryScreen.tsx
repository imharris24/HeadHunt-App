/**
 * History tab — full scan history with clear-all behind a destructive
 * confirmation dialog (with loading state).
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { useHistory } from '../hooks/useHistory';
import { HistoryList } from '../components/HistoryList';
import { EmptyState } from '../components/common/EmptyState';
import { ConfirmModal } from '../components/common/ConfirmModal';

export function HistoryScreen() {
  const { palette, typography, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const { entries, loaded, refresh, deleteEntry, clearAll, openEntry } = useHistory();
  const [confirmVisible, setConfirmVisible] = React.useState(false);
  const [clearing, setClearing] = React.useState(false);

  React.useEffect(() => {
    refresh();
  }, [refresh]);

  const requestClearAll = () => {
    setConfirmVisible(true);
  };

  const confirmClearAll = () => {
    setClearing(true);
    setTimeout(() => {
      clearAll();
      setClearing(false);
      setConfirmVisible(false);
    }, 450);
  };

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]} testID="history-screen">
      <View style={[styles.header, { paddingTop: insets.top + 16 }]}>
        <View style={styles.headerText}>
          <Text style={[styles.eyebrow, { fontFamily: typography.fonts.mono, color: palette.accent }]}>
            HEADHUNT · ARCHIVE
          </Text>
          <Text style={[styles.title, { fontFamily: typography.fonts.displayBold, color: palette.text }]}>
            History
          </Text>
        </View>
        {entries.length > 0 ? (
          <Pressable
            onPress={requestClearAll}
            style={({ pressed }) => [
              styles.clearBtn,
              { backgroundColor: palette.surfaceAlt, borderRadius: radius.pill, opacity: pressed ? 0.7 : 1 },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Clear all history"
            testID="clear-all"
          >
            <Feather name="trash-2" size={16} color={palette.danger} />
            <Text style={[styles.clearText, { fontFamily: typography.fonts.bodySemiBold, color: palette.danger }]}>
              Clear
            </Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.countRow}>
        <Text style={[styles.count, { fontFamily: typography.fonts.mono, color: palette.textTertiary }]}>
          {loaded ? `${entries.length} scan${entries.length === 1 ? '' : 's'} saved on this device` : 'Loading…'}
        </Text>
      </View>

      {loaded && entries.length === 0 ? (
        <View style={styles.emptyWrap}>
          <EmptyState
            title="No hunts yet"
            hint="Scan your first URL from the Home tab and it will show up here."
          />
        </View>
      ) : (
        <View style={styles.listWrap}>
          <HistoryList entries={entries} onOpen={openEntry} onDelete={deleteEntry} onClearAll={requestClearAll} />
        </View>
      )}

      <ConfirmModal
        visible={confirmVisible}
        title="Clear all history?"
        message={`This removes ${entries.length} saved scan${entries.length === 1 ? '' : 's'} from this device. This can't be undone.`}
        confirmLabel="Clear all"
        loading={clearing}
        onCancel={() => setConfirmVisible(false)}
        onConfirm={confirmClearAll}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
  },
  headerText: {
    flexShrink: 1,
  },
  eyebrow: {
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  title: {
    fontSize: 30,
    lineHeight: 36,
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  clearText: {
    fontSize: 13,
    lineHeight: 16,
  },
  countRow: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
  },
  count: {
    fontSize: 12,
    lineHeight: 16,
  },
  emptyWrap: {
    flex: 1,
  },
  listWrap: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
});