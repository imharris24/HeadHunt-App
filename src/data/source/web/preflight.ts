/**
 * Optional network preflight (docs/ARCHITECTURE.md §5.2.1): a fast fetch HEAD
 * that fails fast on DNS / no-route / down hosts before the WebView spins up.
 *
 * Inconclusive results (timeout, blocked HEAD) skip and let the WebView be
 * authoritative. Network-level failures map to NO_NETWORK; a definitive non-HTML
 * content-type maps to NOT_HTML.
 */

import { httpStatusToError } from './jsExtractor';
import type { ScanError } from '../../../domain/model/types';

export const PREFLIGHT_TIMEOUT_MS = 5000;

export type PreflightResult =
  | {
      ok: true;
      httpStatus: number;
      responseHeaders: Record<string, string | null>;
      finalUrl: string;
    }
  | { ok: false; error: ScanError }
  | { ok: 'skipped' };

const HTML_TYPES = /text\/html|application\/xhtml\+xml/i;

export async function runPreflight(
  url: string,
  signal: AbortSignal,
  timeoutMs = PREFLIGHT_TIMEOUT_MS,
): Promise<PreflightResult> {
  if (typeof fetch !== 'function') {
    return { ok: 'skipped' };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const onOuterAbort = () => controller.abort();
  signal.addEventListener('abort', onOuterAbort);

  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: controller.signal });

    const headers: Record<string, string | null> = {};
    res.headers.forEach((value, key) => {
      headers[key] = value;
    });

    const contentType = res.headers.get('content-type') || '';

    if (res.status >= 200 && res.status < 400) {
      if (contentType && !HTML_TYPES.test(contentType)) {
        return { ok: false, error: { code: 'NOT_HTML', message: 'Only web pages can be analyzed', httpStatus: res.status } };
      }
      return {
        ok: true,
        httpStatus: res.status,
        responseHeaders: headers,
        finalUrl: res.url || url,
      };
    }

    if (res.status === 404 || res.status === 410) {
      return { ok: false, error: httpStatusToError(res.status) };
    }

    if (res.status >= 500) {
      return { ok: false, error: httpStatusToError(res.status) };
    }

    // 403/429/other 4xx on a HEAD request is inconclusive: the real GET may
    // succeed in the browser-grade WebView. Skip and let the WebView decide.
    return { ok: 'skipped' };
  } catch (err) {
    if (signal.aborted) {
      throw err; // Outer cancellation — the store handles the transition to Idle.
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { ok: 'skipped' }; // Preflight timeout — inconclusive.
    }
    return { ok: false, error: { code: 'NO_NETWORK', message: 'You\u2019re offline \u2014 connect and try again' } };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', onOuterAbort);
  }
}

