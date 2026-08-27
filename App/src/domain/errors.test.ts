import { errorCopy } from './errors';
import type { ScanError, ScanErrorCode } from './model/types';

function err(code: ScanErrorCode, message = '', httpStatus?: number): ScanError {
  return { code, message, httpStatus };
}

describe('errorCopy', () => {
  it('maps every static error code', () => {
    const cases: ScanErrorCode[] = [
      'NO_NETWORK',
      'DNS_FAIL',
      'UNREACHABLE',
      'TLS_ERROR',
      'HTTP_403',
      'HTTP_404',
      'HTTP_429',
      'NOT_HTML',
      'BLANK_PAGE',
      'PAGE_TOO_LARGE',
      'TIMEOUT',
      'EXTRACTION_FAILED',
      'INVALID_URL',
      'UNKNOWN',
    ];
    for (const code of cases) {
      const { title, body } = errorCopy(err(code));
      expect(title.length).toBeGreaterThan(0);
      expect(body.length).toBeGreaterThan(0);
    }
  });

  it('renders the HTTP status for 4xx/5xx', () => {
    expect(errorCopy(err('HTTP_4XX', '', 404)).title).toBe('The server responded 404');
    expect(errorCopy(err('HTTP_5XX', '', 502)).title).toBe('The server responded 502');
  });

  it('falls back to a sensible status when none is given', () => {
    expect(errorCopy(err('HTTP_4XX')).title).toBe('The server responded 400');
    expect(errorCopy(err('HTTP_5XX')).title).toBe('The server responded 500');
  });

  it('falls back to the message for unknown codes', () => {
    const unknown = { code: 'NOT_A_REAL_CODE' } as unknown as ScanError;
    const copy = errorCopy(unknown);
    expect(copy.title).toBe('Unexpected error');
    expect(copy.body).toBe('Please try again');
  });
});