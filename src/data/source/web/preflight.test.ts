import { runPreflight } from './preflight';

const originalFetch = global.fetch;

function mockResponse(status: number, headers: Record<string, string>, url = 'https://example.com/final') {
  return {
    status,
    url,
    headers: {
      get: (name: string) => headers[name.toLowerCase()] ?? null,
      forEach: (cb: (value: string, key: string) => void) => {
        for (const [key, value] of Object.entries(headers)) cb(value, key);
      },
    },
  };
}

describe('runPreflight', () => {
  const signal = new AbortController().signal;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('skips when fetch is unavailable', async () => {
    global.fetch = undefined as unknown as typeof fetch;
    await expect(runPreflight('https://example.com/', signal)).resolves.toEqual({ ok: 'skipped' });
  });

  it('returns status, headers and final URL on an HTML 2xx', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockResponse(200, { 'content-type': 'text/html', server: 'nginx' }));
    const result = await runPreflight('https://example.com/', signal);
    expect(result).toEqual({
      ok: true,
      httpStatus: 200,
      responseHeaders: { 'content-type': 'text/html', server: 'nginx' },
      finalUrl: 'https://example.com/final',
    });
  });

  it('reports NOT_HTML for a non-HTML content-type', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockResponse(200, { 'content-type': 'application/pdf' }));
    const result = await runPreflight('https://example.com/doc', signal);
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.error.code).toBe('NOT_HTML');
    }
  });

  it('maps 404/410 to HTTP_404', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockResponse(404, { 'content-type': 'text/html' }));
    const result = await runPreflight('https://example.com/missing', signal);
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.error.code).toBe('HTTP_404');
    }
  });

  it('maps 5xx to HTTP_5XX', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockResponse(503, { 'content-type': 'text/html' }));
    const result = await runPreflight('https://example.com/down', signal);
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.error.code).toBe('HTTP_5XX');
    }
  });

  it('skips inconclusive 403/429 HEAD responses (WebView is authoritative)', async () => {
    global.fetch = jest.fn().mockResolvedValue(mockResponse(403, { 'content-type': 'text/html' }));
    await expect(runPreflight('https://example.com/', signal)).resolves.toEqual({ ok: 'skipped' });
  });

  it('maps a network failure to NO_NETWORK', async () => {
    global.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
    const result = await runPreflight('https://example.com/', signal);
    expect(result.ok).toBe(false);
    if (result.ok === false) {
      expect(result.error.code).toBe('NO_NETWORK');
    }
  });

  it('skips on an internal timeout (AbortError from the preflight timer)', async () => {
    global.fetch = jest.fn().mockRejectedValue(new DOMException('timeout', 'AbortError'));
    await expect(runPreflight('https://example.com/', signal)).resolves.toEqual({ ok: 'skipped' });
  });

  it('rethrows when the outer signal is aborted (store handles cancellation)', async () => {
    global.fetch = jest.fn().mockRejectedValue(new DOMException('aborted', 'AbortError'));
    const controller = new AbortController();
    controller.abort();
    await expect(runPreflight('https://example.com/', controller.signal)).rejects.toThrow('aborted');
  });
});
