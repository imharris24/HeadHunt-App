/**
 * Hidden WebView that acquires the page and returns a compact DOM snapshot
 * (docs/ARCHITECTURE.md §5.2). Rendered by the app while a scan is active; the
 * flow is driven by the pending request registered in webViewBridge.ts.
 *
 * Load → settle probe (SPA hydration detection) → inject seo-extractor →
 * postMessage snapshot → resolve the acquisition.
 */

import React, { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { consumeRequest, finishFetch } from './webViewBridge';
import { runPreflight, type PreflightResult } from './preflight';
import {
  buildExtractorSource,
  buildSettleProbe,
  parseExtractorMessage,
  webViewErrorToError,
  SETTLE_DELAY_MS,
  SPA_EXTRA_DELAY_MS,
  LOAD_TIMEOUT_MS,
} from './jsExtractor';

const ALLOWED_SCHEMES = /^(https?):\/\//i;

export function ScanWebView() {
  const webviewRef = useRef<WebView>(null);
  const urlRef = useRef('');
  const startedAtRef = useRef(0);
  const phaseRef = useRef<'loading' | 'settling' | 'extracting' | 'done'>('loading');
  const preflightRef = useRef<PreflightResult>({ ok: 'skipped' });
  const [source, setSource] = useState<string | null>(null);

  React.useEffect(() => {
    const request = consumeRequest();
    if (!request) return;

    const { url, signal, onStage } = request;
    urlRef.current = url;
    startedAtRef.current = Date.now();
    phaseRef.current = 'loading';

    onStage('Loading');
    setSource(url);

    let watchdog: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      if (phaseRef.current !== 'done') {
        phaseRef.current = 'done';
        finishFetch({ ok: false, error: webViewErrorToError(-8, 'load timeout') });
      }
    }, LOAD_TIMEOUT_MS);

    runPreflight(url, signal)
      .then((result) => {
        if (phaseRef.current === 'done') return;
        if (result.ok === false) {
          phaseRef.current = 'done';
          if (watchdog) clearTimeout(watchdog);
          finishFetch({ ok: false, error: result.error });
          return;
        }
        preflightRef.current = result;
      })
      .catch(() => {
        // Abort rejection — the store already transitioned to Idle.
      });

    return () => {
      if (watchdog) clearTimeout(watchdog);
    };
  }, []);

  const handleMessage = (event: WebViewMessageEvent) => {
    if (phaseRef.current === 'done') return;
    const parsed = parseExtractorMessage(event.nativeEvent.data);

    if (parsed.kind === 'settle') {
      if (phaseRef.current !== 'settling') return;
      phaseRef.current = 'extracting';
      const delay = parsed.spa ? SPA_EXTRA_DELAY_MS : SETTLE_DELAY_MS;
      setTimeout(() => {
        if (phaseRef.current !== 'extracting') return;
        const pre = preflightRef.current;
        const meta = {
          url: urlRef.current,
          fetchTimeMs: Date.now() - startedAtRef.current,
          httpStatus: pre.ok === true ? pre.httpStatus : null,
          responseHeaders: pre.ok === true ? pre.responseHeaders : {},
        };
        webviewRef.current?.injectJavaScript(buildExtractorSource(meta));
      }, delay);
      return;
    }

    if (parsed.kind === 'result') {
      phaseRef.current = 'done';
      finishFetch({ ok: true, snapshot: parsed.snapshot });
      return;
    }

    if (parsed.kind === 'error') {
      phaseRef.current = 'done';
      finishFetch({ ok: false, error: parsed.error });
    }
  };

  const handleLoadEnd = () => {
    if (phaseRef.current !== 'loading') return;
    phaseRef.current = 'settling';
    webviewRef.current?.injectJavaScript(buildSettleProbe());
  };

  const handleError = (event: { nativeEvent: { code?: number; description?: string } }) => {
    if (phaseRef.current === 'done') return;
    phaseRef.current = 'done';
    finishFetch({
      ok: false,
      error: webViewErrorToError(event.nativeEvent.code ?? -1, event.nativeEvent.description),
    });
  };

  return (
    <View style={styles.host} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {source ? (
        <WebView
          ref={webviewRef}
          source={{ uri: source }}
          originWhitelist={['*']}
          style={styles.webview}
          javaScriptEnabled
          domStorageEnabled
          setSupportMultipleWindows={false}
          allowFileAccess={false}
          allowFileAccessFromFileURLs={false}
          allowUniversalAccessFromFileURLs={false}
          mixedContentMode="never"
          incognito
          cacheEnabled={false}
          onLoadEnd={handleLoadEnd}
          onError={handleError}
          onMessage={handleMessage}
          onShouldStartLoadWithRequest={(request) => ALLOWED_SCHEMES.test(request.url)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0,
    overflow: 'hidden',
  },
  webview: {
    width: 1,
    height: 1,
    backgroundColor: 'transparent',
  },
});