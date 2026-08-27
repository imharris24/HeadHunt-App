/**
 * MainTabs — Idle-state shell holding the two tabs (Home, History) and the
 * floating bottom navigation bar. Bottom padding respects the platform's
 * navigation insets; screens pad the top for the status bar.
 */

import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../theme';
import { BottomTabBar, type MainTab } from '../components/BottomTabBar';
import { HomeScreen } from './HomeScreen';
import { HistoryScreen } from './HistoryScreen';

export function MainTabs() {
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<MainTab>('home');

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View style={styles.content} key={tab}>
        {tab === 'home' ? <HomeScreen onOpenHistory={() => setTab('history')} /> : <HistoryScreen />}
      </View>
      <BottomTabBar active={tab} onChange={setTab} bottomInset={insets.bottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});