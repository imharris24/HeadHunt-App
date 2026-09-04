/**
 * Hidden WebView that acquires the page and returns a compact DOM snapshot
 * (docs/ARCHITECTURE.md §5.2). Rendered by the app while a scan is active; the
 * flow is driven by the pending request registered in webViewBridge.ts.
 *
 * Load → settle probe (SPA hydration detection) → inject seo-extractor →
 * postMessage snapshot → resolve the acquisition.
 */

import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import { consumeRequest, finishFetch } from './webViewBridge';
import { runPreflight, type PreflightResult } from './preflight';
import {
  buildExtractorSource,
  buildSettleProbe,
  buildMutationObserver,
  parseExtractorMessage,
  webViewErrorToError,
  SETTLE_DELAY_MS,
  SPA_EXTRA_DELAY_MS,
  LOAD_TIMEOUT_MS,
} from './jsExtractor';
import { webViewPool } from './webViewPool';

const ALLOWED_SCHEMES = /^(https?):\/\//i;
const MAX_RETRIES = 2;
const RETRYABLE_CODES = new Set(['HTTP_403', 'HTTP_429', 'HTTP_5XX']);

// Default timeouts (used when networkConfig is not provided)
const DEFAULT_LOAD_TIMEOUT_MS = LOAD_TIMEOUT_MS;
const DEFAULT_PREFLIGHT_TIMEOUT_MS = 5000;
const DEFAULT_EXTRACTION_TIMEOUT_MS = 5000;
const DEFAULT_SETTLE_DELAY_MS = SETTLE_DELAY_MS;
const DEFAULT_SPA_EXTRA_DELAY_MS = SPA_EXTRA_DELAY_MS;

export function ScanWebView() {
  const webviewRef = useRef<WebView>(null);
  const urlRef = useRef('');
  const startedAtRef = useRef(0);
  const phaseRef = useRef<'loading' | 'settling' | 'extracting' | 'done'>('loading');
  const preflightRef = useRef<PreflightResult>({ ok: 'skipped' });
  const [source, setSource] = useState<string | null>(null);
  const retryCountRef = useRef(0);
  const baseUrlRef = useRef('');
  const poolIdRef = useRef<number | null>(null);
  // Network-adaptive config (populated from request)
  const netConfigRef = useRef({
    loadTimeoutMs: DEFAULT_LOAD_TIMEOUT_MS,
    preflightTimeoutMs: DEFAULT_PREFLIGHT_TIMEOUT_MS,
    extractionTimeoutMs: DEFAULT_EXTRACTION_TIMEOUT_MS,
    settleDelayMs: DEFAULT_SETTLE_DELAY_MS,
    spaExtraDelayMs: DEFAULT_SPA_EXTRA_DELAY_MS,
  });

  // Acquire pooled WebView on mount, release on unmount
  useEffect(() => {
    const pooled = webViewPool.acquire();
    if (pooled) {
      poolIdRef.current = pooled.id;
    }
    return () => {
      if (poolIdRef.current !== null) {
        webViewPool.release(poolIdRef.current);
        poolIdRef.current = null;
      }
    };
  }, []);

  // Register WebView ref with pool when it mounts
  useEffect(() => {
    if (webviewRef.current && poolIdRef.current !== null) {
      webViewPool.registerWebView(poolIdRef.current, webviewRef.current);
    }
  }, [webviewRef.current]);

  const addCacheBuster = (url: string): string => {
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}hunt=${Date.now()}`;
  };

  useEffect(() => {
    const request = consumeRequest();
    if (!request) return;

    const { url, signal, onStage, networkConfig } = request;
    urlRef.current = url;
    baseUrlRef.current = url;
    startedAtRef.current = Date.now();
    phaseRef.current = 'loading';
    retryCountRef.current = 0;

    // Use network-adaptive timeouts or defaults
    const loadTimeoutMs = networkConfig?.loadTimeoutMs ?? DEFAULT_LOAD_TIMEOUT_MS;
    const preflightTimeoutMs = networkConfig?.preflightTimeoutMs ?? DEFAULT_PREFLIGHT_TIMEOUT_MS;
    const extractionTimeoutMs = networkConfig?.extractionTimeoutMs ?? DEFAULT_EXTRACTION_TIMEOUT_MS;
    const settleDelayMs = networkConfig?.settleDelayMs ?? DEFAULT_SETTLE_DELAY_MS;
    const spaExtraDelayMs = networkConfig?.spaExtraDelayMs ?? DEFAULT_SPA_EXTRA_DELAY_MS;

    // Store in ref for access in callbacks
    netConfigRef.current = {
      loadTimeoutMs,
      preflightTimeoutMs,
      extractionTimeoutMs,
      settleDelayMs,
      spaExtraDelayMs,
    };

    // Clear cache from previous scan if using pooled WebView
    if (poolIdRef.current !== null) {
      webViewPool.clearCache(poolIdRef.current);
    }

    onStage('Loading');
    setSource(url);

    let watchdog: ReturnType<typeof setTimeout> | null = setTimeout(() => {
      if (phaseRef.current !== 'done') {
        phaseRef.current = 'done';
        finishFetch({ ok: false, error: webViewErrorToError(-8, 'load timeout') });
      }
    }, loadTimeoutMs);

    runPreflight(url, signal, preflightTimeoutMs)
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

  // Helper to check if phase is done (avoids TypeScript narrowing issues)
  const isPhaseDone = () => phaseRef.current === 'done';
  const setPhaseDone = () => { phaseRef.current = 'done'; };
  const setPhaseLoading = () => { phaseRef.current = 'loading'; };

  const handleMessage = (event: WebViewMessageEvent) => {
    if (isPhaseDone()) return;
    const parsed = parseExtractorMessage(event.nativeEvent.data);

    const { settleDelayMs, spaExtraDelayMs } = netConfigRef.current;

    if (parsed.kind === 'settle') {
      if (phaseRef.current !== 'settling') return;
      // If SPA detected, inject mutation observer to wait for dynamic content
      if (parsed.spa) {
        phaseRef.current = 'settling';
        webviewRef.current?.injectJavaScript(buildMutationObserver());
      } else {
        phaseRef.current = 'extracting';
        const delay = settleDelayMs;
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
      }
      return;
    }

    if (parsed.kind === 'mutation-settled') {
      if (phaseRef.current !== 'settling') return;
      phaseRef.current = 'extracting';
      const delay = settleDelayMs;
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
      setPhaseDone();
      finishFetch({ ok: true, snapshot: parsed.snapshot });
      return;
    }

    if (parsed.kind === 'error') {
      const error = parsed.error;
      // Check if we should retry with cache-buster
      if (
        retryCountRef.current < MAX_RETRIES &&
        RETRYABLE_CODES.has(error.code) &&
        !isPhaseDone()
      ) {
        retryCountRef.current++;
        if (__DEV__) console.log(`[ScanWebView] Retry ${retryCountRef.current}/${MAX_RETRIES} for ${error.code} with cache-buster`);
        setPhaseLoading();
        const newUrl = addCacheBuster(baseUrlRef.current);
        urlRef.current = newUrl;
        setSource(newUrl);
        return;
      }
      setPhaseDone();
      finishFetch({ ok: false, error });
    }
  };

  const handleLoadEnd = () => {
    if (phaseRef.current !== 'loading') return;
    phaseRef.current = 'settling';
    webviewRef.current?.injectJavaScript(buildSettleProbe());
  };

  const handleError = (event: { nativeEvent: { code?: number; description?: string } }) => {
    if (isPhaseDone()) return;
    const error = webViewErrorToError(event.nativeEvent.code ?? -1, event.nativeEvent.description);
    if (
      retryCountRef.current < MAX_RETRIES &&
      RETRYABLE_CODES.has(error.code) &&
      !isPhaseDone()
    ) {
      retryCountRef.current++;
      console.log(`[ScanWebView] Retry ${retryCountRef.current}/${MAX_RETRIES} for ${error.code} with cache-buster`);
      setPhaseLoading();
      const newUrl = addCacheBuster(baseUrlRef.current);
      urlRef.current = newUrl;
      setSource(newUrl);
      return;
    }
    setPhaseDone();
    finishFetch({ ok: false, error });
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