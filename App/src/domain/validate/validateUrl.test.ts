import { validateUrl } from './validateUrl';

describe('validateUrl', () => {
  const cases: Array<{ name: string; input: string; ok: boolean; url?: string; note?: string }> = [
    {
      name: 'plain domain gets https prefix',
      input: 'example.com',
      ok: true,
      url: 'https://example.com/',
    },
    {
      name: 'https scheme preserved',
      input: 'https://example.com',
      ok: true,
      url: 'https://example.com/',
    },
    {
      name: 'http scheme accepted (cleartext)',
      input: 'http://example.com',
      ok: true,
      url: 'http://example.com/',
      note: 'unencrypted HTTP',
    },
    {
      name: 'ftp scheme rejected',
      input: 'ftp://x.example',
      ok: false,
    },
    {
      name: 'file scheme rejected',
      input: 'file:///etc/passwd',
      ok: false,
    },
    {
      name: 'data URL rejected',
      input: 'data:text/html,hello',
      ok: false,
    },
    {
      name: 'about:blank rejected',
      input: 'about:blank',
      ok: false,
    },
    {
      name: 'javascript URL rejected',
      input: 'javascript:alert(1)',
      ok: false,
    },
    {
      name: 'mailto rejected',
      input: 'mailto:hi@example.com',
      ok: false,
    },
    {
      name: 'empty input rejected',
      input: '',
      ok: false,
    },
    {
      name: 'whitespace-only input rejected',
      input: '   ',
      ok: false,
    },
    {
      name: 'leading/trailing whitespace trimmed',
      input: '  example.com  ',
      ok: true,
      url: 'https://example.com/',
    },
    {
      name: 'IDN normalized to punycode',
      input: 'naïve.com',
      ok: true,
      url: 'https://xn--nave-6pa.com/',
    },
    {
      name: 'IDN with explicit scheme normalized',
      input: 'https://naïve.com',
      ok: true,
      url: 'https://xn--nave-6pa.com/',
    },
    {
      name: 'localhost allowed with private note',
      input: 'localhost:8080',
      ok: true,
      url: 'https://localhost:8080/',
      note: 'Private network',
    },
    {
      name: 'private IP allowed with private note',
      input: '192.168.1.1',
      ok: true,
      url: 'https://192.168.1.1/',
      note: 'Private network',
    },
    {
      name: 'space in URL rejected',
      input: 'https://exa mple.com',
      ok: false,
    },
    {
      name: 'very long URL rejected',
      input: `https://example.com/${'a'.repeat(2100)}`,
      ok: false,
    },
    {
      name: 'URL at exactly 2048 chars accepted',
      input: `https://example.com/${'a'.repeat(2028)}`,
      ok: true,
    },
    {
      name: 'query and path pass through',
      input: 'example.com/path?q=1&x=2',
      ok: true,
      url: 'https://example.com/path?q=1&x=2',
    },
  ];

  cases.forEach((c) => {
    it(c.name, () => {
      const result = validateUrl(c.input);
      expect(result.ok).toBe(c.ok);
      if (c.ok && result.ok) {
        if (c.url) {
          expect(result.normalizedUrl).toBe(c.url);
        }
        if (c.note) {
          expect(result.note).toContain(c.note);
        }
      }
    });
  });

  it('flags http targets as cleartext and https as secure', () => {
    const http = validateUrl('http://example.com');
    expect(http.ok).toBe(true);
    if (http.ok) {
      expect(http.isHttp).toBe(true);
      expect(http.note).toContain('unencrypted HTTP');
    }

    const https = validateUrl('https://example.com');
    expect(https.ok).toBe(true);
    if (https.ok) {
      expect(https.isHttp).toBe(false);
    }
  });
});