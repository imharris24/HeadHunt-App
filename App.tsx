import { StatusBar } from 'expo-status-bar';
import { BackHandler, Platform, Linking } from 'react-native';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as ExpoLinking from 'expo-linking';
import { ThemeProvider } from './src/theme';
import { useHeadhuntFonts } from './src/theme/fonts';
import { useScanStore, initScanStore } from './src/store/scanStore';
import { useHistoryStore } from './src/store/historyStore';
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
import { validateUrl } from './src/domain/validate/validateUrl';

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
  const { runScan, openHistoryReport, goHome } = useScanStore();
  const { getReport } = useHistoryStore();

  useEffect(() => {
    useHistoryStore.getState().refresh();
    if (Platform.OS === 'android') {
      initializeAds();
    }
    initNetworkQualityMonitor();

    const handleLink = (url: string | null) => {
      if (!url) return;
      try {
        const parsed = ExpoLinking.parse(url);
        const { scheme, hostname, path, queryParams } = parsed;

        if (scheme !== 'headhunt') return;

        switch (hostname) {
          case 'scan': {
            const targetUrl = queryParams?.url as string | undefined;
            if (targetUrl) {
              const validated = validateUrl(targetUrl);
              if (validated.ok) {
                runScan(targetUrl);
              } else {
                goHome();
              }
            }
            break;
          }
          case 'history':
            goHome();
            break;
          case 'result': {
            const idStr = path?.replace(/^\//, '');
            const id = idStr ? parseInt(idStr, 10) : NaN;
            if (!Number.isNaN(id)) {
              const report = getReport(id);
              if (report) openHistoryReport(report);
            }
            break;
          }
        }
      } catch {
        // Ignore malformed URLs
      }
    };

    Linking.getInitialURL().then(handleLink);
    const sub = Linking.addEventListener('url', ({ url }) => handleLink(url));
    return () => sub.remove();
  }, [runScan, openHistoryReport, goHome, getReport]);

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