import { StatusBar } from 'expo-status-bar';
import { BackHandler, Platform } from 'react-native';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/theme';
import { useHeadhuntFonts } from './src/theme/fonts';
import { useScanStore } from './src/store/scanStore';
import { useHistoryStore } from './src/store/historyStore';
import { initScanStore } from './src/store/scanStore';
import { openNativeDb } from './src/data/source/local/nativeDb';
import { createScanRepository } from './src/data/repository/scanRepository';
import { makeWebViewAcquirer } from './src/data/source/web/acquirer';
import { initializeAds } from './src/data/ads/adManager';
import { initNetworkQualityMonitor } from './src/data/source/web/networkQuality';
import { MainTabs } from './src/screens/MainTabs';
import { ScanScreen } from './src/screens/ScanScreen';
import { ResultScreen } from './src/screens/ResultScreen';
import { ErrorScreen } from './src/screens/ErrorScreen';
import type { ScanUiState } from './src/domain/model/types';

// Bootstrap the data layer before any screen can hit the repositories. The
// native handle is opened once; scan deps are wired to the WebView acquirer.
openNativeDb();
initScanStore({ acquire: makeWebViewAcquirer(), saveScan: createScanRepository().saveScan });

function isScanning(stage: ScanUiState['stage']): boolean {
  return (
    stage === 'Validating' ||
    stage === 'Preflight' ||
    stage === 'Loading' ||
    stage === 'Extracting' ||
    stage === 'Scoring'
  );
}

export default function App() {
  const { fontsLoaded, fontError } = useHeadhuntFonts();
  const ui = useScanStore((s) => s.ui);

  useEffect(() => {
    useHistoryStore.getState().refresh();
    if (Platform.OS === 'android') {
      initializeAds();
    }
    initNetworkQualityMonitor();
  }, []);

  // Back cancels a running scan, returns Home from result and error; HOME
  // exits the app (default).
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      const state = useScanStore.getState().ui.stage;
      if (state === 'Idle') return false;
      const store = useScanStore.getState();
      if (isScanning(state)) store.cancel();
      else store.goHome();
      return true;
    });
    return () => subscription.remove();
  }, []);

  if (!fontsLoaded && !fontError) return null;

  let screen: React.ReactNode;
  switch (ui.stage) {
    case 'Idle':
      screen = <MainTabs />;
      break;
    case 'Validating':
    case 'Preflight':
    case 'Loading':
    case 'Extracting':
    case 'Scoring':
      screen = <ScanScreen />;
      break;
    case 'Success':
      screen = <ResultScreen report={ui.report} />;
      break;
    case 'Error':
      screen = <ErrorScreen error={ui.error} />;
      break;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <StatusBar style="auto" />
        {screen}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}