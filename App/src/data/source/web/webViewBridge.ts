/**
 * Bridge between the scan store's acquisition runner (imperative) and the
 * hidden WebView component (declarative). The runner begins a fetch by
 * registering a pending request; the mounted ScanWebView consumes it and
 * resolves it with the extracted snapshot or a typed error.
 */

import type { AcquireInput, AcquireResult } from '../../../store/scanStore';

export interface WebViewRequest extends AcquireInput {
  resolve: (result: AcquireResult) => void;
  reject: (error: unknown) => void;
}

let current: WebViewRequest | null = null;

export function beginFetch(input: Omit<WebViewRequest, 'resolve' | 'reject'>): Promise<AcquireResult> {
  return new Promise((resolve, reject) => {
    const request: WebViewRequest = { ...input, resolve, reject };

    if (current) {
      current.reject(new DOMException('Superseded', 'AbortError'));
    }
    current = request;

    const onAbort = () => {
      if (current === request) {
        current = null;
        request.reject(new DOMException('Aborted', 'AbortError'));
      }
    };

    if (input.signal.aborted) {
      onAbort();
    } else {
      input.signal.addEventListener('abort', onAbort);
    }
  });
}

export function consumeRequest(): WebViewRequest | null {
  return current;
}

export function finishFetch(result: AcquireResult): boolean {
  if (!current) return false;
  current.resolve(result);
  current = null;
  return true;
}