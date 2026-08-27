/**
 * Typed-error → UX copy mapping (docs/SYSTEM_FEATURES.md §8). Pure function so
 * every screen renders identical copy for the same error.
 */

import type { ScanError, ScanErrorCode } from '../domain/model/types';

export interface ErrorCopy {
  title: string;
  body: string;
}

const STATIC_COPY: Partial<Record<ScanErrorCode, ErrorCopy>> = {
  NO_NETWORK: { title: "You're offline", body: 'Connect and try again' },
  DNS_FAIL: { title: "Can't find that domain", body: 'Check the address' },
  UNREACHABLE: { title: 'That site refused the connection', body: 'It may be down or blocking' },
  TLS_ERROR: { title: 'Secure connection failed', body: "The site's certificate couldn't be verified" },
  HTTP_403: { title: 'That site blocks scanners', body: 'Try again, some sites need a moment' },
  HTTP_404: { title: 'Page not found', body: 'The URL returned a 404' },
  HTTP_429: { title: 'Too many requests', body: 'Try again in a moment' },
  NOT_HTML: { title: 'Not an HTML page', body: 'Only web pages can be analyzed' },
  BLANK_PAGE: { title: 'Nothing to analyze', body: 'The page appears to be JavaScript-only' },
  PAGE_TOO_LARGE: { title: 'Page too large', body: 'This page exceeds the analysis limit' },
  TIMEOUT: { title: 'That page took too long', body: 'It may be very slow' },
  EXTRACTION_FAILED: { title: 'Analysis hiccup', body: 'Something went wrong during parsing' },
  INVALID_URL: { title: 'Invalid URL', body: 'Check the address and try again' },
  UNKNOWN: { title: 'Unexpected error', body: 'Please try again' },
};

export function errorCopy(error: ScanError): ErrorCopy {
  if (error.code === 'HTTP_4XX' || error.code === 'HTTP_5XX') {
    const code = error.httpStatus ?? (error.code === 'HTTP_4XX' ? 400 : 500);
    return { title: `The server responded ${code}`, body: 'The page may be unavailable' };
  }

  if (error.code === 'INVALID_URL') {
    return { title: 'Invalid URL', body: error.message?.trim() || 'Check the address and try again' };
  }

  const copy = STATIC_COPY[error.code];
  if (copy) return copy;

  const detail = error.message?.trim();
  return { title: 'Unexpected error', body: detail || 'Please try again' };
}