import {
  buildExtractorSource,
  buildSettleProbe,
  parseExtractorMessage,
  httpStatusToError,
  webViewErrorToError,
} from './jsExtractor';
import { makeSnapshot } from '../../../testing/fixtures';

describe('jsExtractor', () => {
  describe('buildExtractorSource', () => {
    const source = buildExtractorSource({
      url: 'https://example.com/path',
      fetchTimeMs: 1234,
      httpStatus: 200,
      responseHeaders: { server: 'cloudflare', 'x-powered-by': null },
    });

    it('embeds the full extractor as a string (no function source reliance)', () => {
      expect(source).toContain('function extractSnapshot(doc, url, meta)');
      expect(source).not.toContain('[native code]');
    });

    it('wraps extraction and posts the snapshot', () => {
      expect(source).toContain('window.__headhuntExtract(document,');
      expect(source).toContain('window.ReactNativeWebView.postMessage');
    });

    it('embeds url, status and headers into the injected meta', () => {
      expect(source).toContain('"https://example.com/path"');
      expect(source).toContain('httpStatus: 200');
      expect(source).toContain('"server":"cloudflare"');
    });

    it('reads the final URL from the live page location', () => {
      expect(source).toContain('finalUrl: window.location.href');
    });
  });

  describe('buildSettleProbe', () => {
    const probe = buildSettleProbe();

    it('detects SPA hydration markers', () => {
      expect(probe).toContain('#__next');
      expect(probe).toContain('#__nuxt');
      expect(probe).toContain('window.__NEXT_DATA__');
    });

    it('posts a settle message', () => {
      expect(probe).toContain("__hhKind: 'settle'");
      expect(probe).toContain('window.ReactNativeWebView.postMessage');
    });
  });

  describe('parseExtractorMessage', () => {
    it('accepts a valid snapshot', () => {
      const snapshot = makeSnapshot({
        basic: { title: 'Hello', titleLength: 5 },
        content: { wordCount: 10 },
        links: { counts: { total: 1, internal: 1, external: 0, nofollow: 0, emptyText: 0 } },
      });
      const event = parseExtractorMessage(JSON.stringify(snapshot));
      expect(event.kind).toBe('result');
      if (event.kind === 'result') {
        expect(event.snapshot.url).toBe('https://example.com/');
      }
    });

    it('maps a PAGE_TOO_LARGE error payload', () => {
      const event = parseExtractorMessage(JSON.stringify({ error: 'PAGE_TOO_LARGE', message: 'too big' }));
      expect(event.kind).toBe('error');
      if (event.kind === 'error') {
        expect(event.error.code).toBe('PAGE_TOO_LARGE');
      }
    });

    it('classifies a blank snapshot as BLANK_PAGE', () => {
      const blank = makeSnapshot();
      const event = parseExtractorMessage(JSON.stringify(blank));
      expect(event.kind).toBe('error');
      if (event.kind === 'error') {
        expect(event.error.code).toBe('BLANK_PAGE');
      }
    });

    it('recognises a settle probe message', () => {
      const event = parseExtractorMessage(JSON.stringify({ __hhKind: 'settle', spa: true }));
      expect(event.kind).toBe('settle');
      if (event.kind === 'settle') {
        expect(event.spa).toBe(true);
      }
    });

    it('rejects malformed JSON', () => {
      const event = parseExtractorMessage('not-json{{{');
      expect(event.kind).toBe('error');
      if (event.kind === 'error') {
        expect(event.error.code).toBe('EXTRACTION_FAILED');
      }
    });

    it('rejects an unexpected payload shape', () => {
      const event = parseExtractorMessage(JSON.stringify({ hello: 'world' }));
      expect(event.kind).toBe('error');
      if (event.kind === 'error') {
        expect(event.error.code).toBe('EXTRACTION_FAILED');
      }
    });
  });

  describe('httpStatusToError', () => {
    it.each([
      [403, 'HTTP_403'],
      [404, 'HTTP_404'],
      [410, 'HTTP_404'],
      [429, 'HTTP_429'],
      [500, 'HTTP_5XX'],
      [502, 'HTTP_5XX'],
      [401, 'HTTP_4XX'],
      [418, 'HTTP_4XX'],
    ])('maps %i to %s', (status, expected) => {
      expect(httpStatusToError(status).code).toBe(expected);
      expect(httpStatusToError(status).httpStatus).toBe(status);
    });
  });

  describe('webViewErrorToError', () => {
    it.each([
      [-2, 'DNS_FAIL'],
      [-6, 'UNREACHABLE'],
      [-3, 'UNREACHABLE'],
      [-8, 'TIMEOUT'],
      [-9, 'UNREACHABLE'],
      [-11, 'TLS_ERROR'],
      [-15, 'HTTP_429'],
      [-99, 'UNREACHABLE'],
    ])('maps code %i to %s', (code, expected) => {
      expect(webViewErrorToError(code).code).toBe(expected);
    });
  });
});