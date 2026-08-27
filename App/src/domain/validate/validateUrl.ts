/**
 * URL input validation per docs/SYSTEM_FEATURES.md §3.
 *
 * All rules are enforced identically across every entry point: the search bar,
 * deep links and the share sheet.
 */

import { toASCII } from 'punycode';

const MAX_URL_LENGTH = 2048;

export type UrlValidationErrorCode = 'EMPTY' | 'SCHEME' | 'MALFORMED' | 'TOO_LONG' | 'NO_HOST';

export type UrlValidationResult =
  | {
      ok: true;
      normalizedUrl: string;
      host: string;
      isHttp: boolean;
      isPrivate: boolean;
      isLocalhost: boolean;
      note?: string;
    }
  | { ok: false; code: UrlValidationErrorCode; reason: string };

const PRIVATE_HOST_RE =
  /^(10\.|192\.168\.|127\.|0\.)|^(172\.(1[6-9]|2\d|3[01])\.)|^localhost$|\.local$/i;

function parseInput(input: string): { parsed: URL; scheme: string | null } {
  try {
    const parsed = new URL(input);
    return { parsed, scheme: parsed.protocol.slice(0, -1).toLowerCase() };
  } catch {
    const parsed = new URL(`https://${input}`);
    return { parsed, scheme: null };
  }
}

export function validateUrl(rawInput: string): UrlValidationResult {
  const trimmed = rawInput.trim();

  if (!trimmed) {
    return { ok: false, code: 'EMPTY', reason: 'Enter a URL' };
  }

  if (trimmed.length > MAX_URL_LENGTH) {
    return {
      ok: false,
      code: 'TOO_LONG',
      reason: 'URL exceeds the 2048 character limit',
    };
  }

  const isHostPort = /^[a-z0-9.-]+:\d+([/?#].*)?$/i.test(trimmed);
  const { parsed, scheme } = isHostPort ? { parsed: new URL(`https://${trimmed}`), scheme: null } : parseInput(trimmed);

  if (scheme && scheme !== 'http' && scheme !== 'https') {
    return {
      ok: false,
      code: 'SCHEME',
      reason: 'Only http(s) URLs can be scanned',
    };
  }

  if (!parsed.hostname) {
    return { ok: false, code: 'NO_HOST', reason: 'That doesn\'t look like a valid URL' };
  }

  if (!parsed.hostname.includes('.')) {
    if (parsed.hostname !== 'localhost' && !parsed.hostname.startsWith('127.')) {
      return {
        ok: false,
        code: 'MALFORMED',
        reason: 'That doesn\'t look like a valid URL',
      };
    }
  }

  // IDN → punycode (naïve.com → xn--nave-6pa.com). The URL parser may keep
  // unicode hostnames on some platforms, so convert explicitly for parity
  // with the CLI (Node's URL converts IDN to punycode).
  const hostname = parsed.hostname;
  const asciiHost = /[\u0080-\uffff]/.test(hostname) ? toASCII(hostname) : hostname;
  parsed.hostname = asciiHost;

  const normalizedUrl = parsed.toString();
  const host = parsed.hostname;
  const isLocalhost = host === 'localhost' || host.startsWith('127.');
  const isPrivate = isLocalhost || PRIVATE_HOST_RE.test(host);
  const isHttp = parsed.protocol === 'http:';

  const notes: string[] = [];
  if (isHttp) notes.push('This page is served over unencrypted HTTP');
  if (isPrivate) notes.push('Private network / local address');

  return {
    ok: true,
    normalizedUrl,
    host,
    isHttp,
    isPrivate,
    isLocalhost,
    note: notes.length > 0 ? notes.join(' · ') : undefined,
  };
}