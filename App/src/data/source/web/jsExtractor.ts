/**
 * JS bridge between the hidden WebView and the scan store (docs/ARCHITECTURE.md
 * §5.2). Builds the extraction script to inject, parses the snapshot the
 * extractor posts back, and maps WebView failures to typed ScanErrors.
 *
 * This module is pure (no React Native imports) so it is fully unit-testable
 * in Node/jsdom.
 */

import extractorSource from '../../../engine/seo-extractor.inline.js';
import type { Snapshot, ScanError } from '../../../domain/model/types';

export const SETTLE_DELAY_MS = 400;
export const SPA_EXTRA_DELAY_MS = 1500;
export const EXTRACTION_TIMEOUT_MS = 5000;
export const LOAD_TIMEOUT_MS = 30000;

export interface ExtractionMeta {
  url: string;
  fetchTimeMs: number;
  httpStatus: number | null;
  responseHeaders: Record<string, string | null>;
}

export type ExtractorEvent =
  | { kind: 'settle'; spa: boolean }
  | { kind: 'mutation-settled'; spa: boolean }
  | { kind: 'result'; snapshot: Snapshot }
  | { kind: 'error'; error: ScanError };

/**
 * Builds the JavaScript to inject into the loaded page. The extractor runs in
 * the page scope and posts the compact JSON snapshot via postMessage.
 */
export function buildExtractorSource(meta: ExtractionMeta): string {
  const wrapper = [
    '(function () {',
    '  var __hhMeta = {',
    '    finalUrl: window.location.href,',
    '    fetchTimeMs: ' + (Math.round(meta.fetchTimeMs) || 0) + ',',
    '    httpStatus: ' + (meta.httpStatus ?? 'null') + ',',
    '    responseHeaders: ' + JSON.stringify(meta.responseHeaders || {}) + ',',
    '  };',
    '  var __hhResult = window.__headhuntExtract(document, ' + JSON.stringify(meta.url) + ', __hhMeta);',
    '  if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {',
    '    window.ReactNativeWebView.postMessage(JSON.stringify(__hhResult));',
    '  }',
    '})();',
  ].join('\n');

  return extractorSource + '\n' + wrapper;
}

/** Probes for SPA hydration markers so the native side knows when to extract. */
export function buildSettleProbe(): string {
  return [
    '(function () {',
    "  var spa = !!(window.__NEXT_DATA__ || document.querySelector('#__next') || document.querySelector('#__nuxt'));",
    '  if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {',
    "    window.ReactNativeWebView.postMessage(JSON.stringify({ __hhKind: 'settle', spa: spa }));",
    '  }',
    '})();',
  ].join('\n');
}

/** Builds a mutation observer script to wait for dynamic content to stabilize. */
export function buildMutationObserver(): string {
  return [
    '(function () {',
    '  var observer = new MutationObserver(function () {',
    '    clearTimeout(window.__hhMutationTimer);',
    '    window.__hhMutationTimer = setTimeout(function () {',
    '      var spa = !!(window.__NEXT_DATA__ || document.querySelector(\'#__next\') || document.querySelector(\'#__nuxt\'));',
    '      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {',
    '        window.ReactNativeWebView.postMessage(JSON.stringify({ __hhKind: "mutation-settled", spa: spa }));',
    '      }',
    '      observer.disconnect();',
    '    }, 500);',
    '  });',
    '  observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true });',
    '  setTimeout(function () { observer.disconnect(); }, 8000);',
    '})();',
  ].join('\n');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isSettleMessage(parsed: unknown): parsed is { __hhKind: 'settle'; spa: boolean } {
  return isRecord(parsed) && parsed.__hhKind === 'settle';
}

function isMutationSettledMessage(parsed: unknown): parsed is { __hhKind: 'mutation-settled'; spa: boolean } {
  return isRecord(parsed) && parsed.__hhKind === 'mutation-settled';
}

function isErrorPayload(parsed: unknown): parsed is { error: string; message?: string } {
  return isRecord(parsed) && typeof parsed.error === 'string';
}

function isBlank(snapshot: Snapshot): boolean {
  return (
    snapshot.basic?.title == null &&
    snapshot.content?.wordCount === 0 &&
    snapshot.links?.counts?.total === 0 &&
    snapshot.images?.counts?.total === 0 &&
    (snapshot.schema?.jsonLd?.length ?? 0) === 0
  );
}

function validateSnapshot(parsed: unknown): Snapshot | null {
  if (!isRecord(parsed)) return null;
  if (typeof parsed.url !== 'string') return null;
  for (const key of ['basic', 'technical', 'headings', 'images', 'links', 'content', 'performance'] as const) {
    if (!isRecord(parsed[key])) return null;
  }
  return parsed as unknown as Snapshot;
}

function errorCodeFromPayload(error: string): ScanError['code'] {
  switch (error) {
    case 'PAGE_TOO_LARGE':
      return 'PAGE_TOO_LARGE';
    case 'BLANK_PAGE':
      return 'BLANK_PAGE';
    default:
      return 'EXTRACTION_FAILED';
  }
}

/** Parses a message posted by the extractor and classifies the outcome. */
export function parseExtractorMessage(raw: string): ExtractorEvent {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { kind: 'error', error: { code: 'EXTRACTION_FAILED', message: 'Unreadable extractor payload' } };
  }

  if (isSettleMessage(parsed)) {
    return { kind: 'settle', spa: parsed.spa === true };
  }

  if (isMutationSettledMessage(parsed)) {
    return { kind: 'mutation-settled', spa: parsed.spa === true };
  }

  if (isErrorPayload(parsed)) {
    return {
      kind: 'error',
      error: { code: errorCodeFromPayload(parsed.error), message: parsed.message || 'Analysis failed' },
    };
  }

  const snapshot = validateSnapshot(parsed);
  if (snapshot) {
    if (isBlank(snapshot)) {
      return { kind: 'error', error: { code: 'BLANK_PAGE', message: 'The page appears to be JavaScript-only' } };
    }
    return { kind: 'result', snapshot };
  }

  return { kind: 'error', error: { code: 'EXTRACTION_FAILED', message: 'Unexpected extractor payload' } };
}

/** Maps an HTTP status (from preflight) to a typed ScanError. */
export function httpStatusToError(status: number, message?: string): ScanError {
  if (status === 403) return { code: 'HTTP_403', message: message || 'That site blocks scanners', httpStatus: status };
  if (status === 404 || status === 410) return { code: 'HTTP_404', message: message || 'Page not found', httpStatus: status };
  if (status === 429) return { code: 'HTTP_429', message: message || 'Rate limited \u2014 try again in a moment', httpStatus: status };
  if (status >= 500) return { code: 'HTTP_5XX', message: message || `The server responded ${status}`, httpStatus: status };
  return { code: 'HTTP_4XX', message: message || `The server responded ${status}`, httpStatus: status };
}

/**
 * Maps a WebView navigation error code (Android ERROR_* values) to a typed
 * ScanError. iOS reports fewer codes; anything unrecognised degrades to
 * UNREACHABLE rather than crashing.
 */
export function webViewErrorToError(code: number, description?: string): ScanError {
  switch (code) {
    case -2:
      return { code: 'DNS_FAIL', message: 'Can\u2019t find that domain \u2014 check the address' };
    case -6:
    case -3:
      return { code: 'UNREACHABLE', message: 'That site refused the connection' };
    case -8:
      return { code: 'TIMEOUT', message: 'That page took too long to load' };
    case -9:
      return { code: 'UNREACHABLE', message: 'The page redirected too many times' };
    case -11:
      return { code: 'TLS_ERROR', message: 'The site\u2019s certificate couldn\u2019t be verified' };
    case -15:
      return { code: 'HTTP_429', message: 'Rate limited \u2014 try again in a moment' };
    default:
      return { code: 'UNREACHABLE', message: description || 'That site refused the connection' };
  }
}