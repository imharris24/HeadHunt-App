import { initScanStore, useScanStore, type AcquireResult } from './scanStore';
import { makeSnapshot } from '../testing/fixtures';
import { buildReport } from '../domain/score/seoScorer';
import type { Report } from '../domain/model/types';

function deferred<T>() {
  let resolve!: (v: T) => void;
  let reject!: (e: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const tick = () => new Promise((r) => setTimeout(r, 0));

const ui = () => useScanStore.getState().ui;

describe('scanStore', () => {
  beforeEach(() => {
    useScanStore.setState({ ui: { stage: 'Idle' }, lastInput: '' });
    initScanStore({
      acquire: async () => ({ ok: true, snapshot: makeSnapshot() }),
      saveScan: async () => {},
    });
  });

  it('rejects an invalid URL with a typed error and never acquires', async () => {
    let acquireCalls = 0;
    initScanStore({
      acquire: async () => {
        acquireCalls += 1;
        return { ok: false, error: { code: 'UNKNOWN', message: '' } };
      },
    });

    await useScanStore.getState().runScan('ftp://example.com/file');

    expect(acquireCalls).toBe(0);
    const state = ui();
    expect(state.stage).toBe('Error');
    if (state.stage === 'Error') {
      expect(state.error.code).toBe('INVALID_URL');
      expect(state.url).toBe('ftp://example.com/file');
    }
  });

  it('walks the full state machine to Success and persists the report', async () => {
    const gate = deferred<AcquireResult>();
    const stages: string[] = [];
    let saved: Report | null = null;
    initScanStore({
      acquire: async ({ onStage }) => {
        await tick();
        onStage('Loading');
        stages.push('loading');
        await tick();
        onStage('Extracting');
        stages.push('extracting');
        await tick();
        return gate.promise;
      },
      saveScan: async (report) => {
        saved = report;
      },
    });

    const p = useScanStore.getState().runScan('example.com');
    expect(ui().stage).toBe('Preflight');

    gate.resolve({ ok: true, snapshot: makeSnapshot() });
    await p;

    expect(stages).toEqual(['loading', 'extracting']);
    const state = ui();
    expect(state.stage).toBe('Success');
    if (state.stage === 'Success') {
      expect(state.report.url).toBe('https://example.com/');
      expect(state.isFromHistory ?? false).toBe(false);
      expect(state.report.overallScore).toBeGreaterThanOrEqual(0);
      expect(state.report.overallScore).toBeLessThanOrEqual(100);
    }
    expect(saved).not.toBeNull();
  });

  it('maps an acquisition failure to the matching typed error', async () => {
    initScanStore({
      acquire: async () => ({ ok: false, error: { code: 'HTTP_404', message: 'Not found' } }),
    });

    await useScanStore.getState().runScan('https://example.com/');

    const state = ui();
    expect(state.stage).toBe('Error');
    if (state.stage === 'Error') {
      expect(state.error.code).toBe('HTTP_404');
      expect(state.url).toBe('https://example.com/');
    }
  });

  it('never saves on failure', async () => {
    let saveCalls = 0;
    initScanStore({
      acquire: async () => ({ ok: false, error: { code: 'TIMEOUT', message: 'slow' } }),
      saveScan: async () => {
        saveCalls += 1;
      },
    });

    await useScanStore.getState().runScan('https://example.com/');
    expect(saveCalls).toBe(0);
    expect(ui().stage).toBe('Error');
  });

  it('cancel aborts the in-flight scan, returns to Idle, and never saves', async () => {
    const gate = deferred<AcquireResult>();
    let saveCalls = 0;
    let signal: AbortSignal | undefined;
    initScanStore({
      acquire: async ({ signal: sig }) => {
        signal = sig;
        return gate.promise;
      },
      saveScan: async () => {
        saveCalls += 1;
      },
    });

    const p = useScanStore.getState().runScan('https://example.com/');
    await tick();
    expect(['Preflight', 'Loading'].includes(ui().stage)).toBe(true);

    useScanStore.getState().cancel();

    expect(signal?.aborted).toBe(true);
    expect(ui().stage).toBe('Idle');

    gate.resolve({ ok: true, snapshot: makeSnapshot() });
    await p;
    expect(ui().stage).toBe('Idle');
    expect(saveCalls).toBe(0);
  });

  it('onStage drives Loading and Extracting UI stages', async () => {
    let onStageRef: ((stage: 'Preflight' | 'Loading' | 'Extracting') => void) | undefined;
    initScanStore({
      acquire: async ({ signal, onStage }) => {
        onStageRef = onStage;
        return new Promise<AcquireResult>((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
        });
      },
    });

    const p = useScanStore.getState().runScan('https://example.com/');
    await tick();
    expect(ui().stage).toBe('Preflight');

    onStageRef?.('Loading');
    await tick();
    const loading = ui();
    expect(loading.stage).toBe('Loading');
    if (loading.stage === 'Loading') expect(loading.startedAt).toBeGreaterThan(0);

    onStageRef?.('Extracting');
    await tick();
    expect(ui().stage).toBe('Extracting');

    useScanStore.getState().cancel();
    await p;
  });

  it('ignores a submit while a scan is already in flight (single-flight)', async () => {
    const gate = deferred<AcquireResult>();
    let acquireCalls = 0;
    initScanStore({
      acquire: async () => {
        acquireCalls += 1;
        return gate.promise;
      },
    });

    const p1 = useScanStore.getState().runScan('https://a.example/');
    await tick();
    const p2 = useScanStore.getState().runScan('https://b.example/');
    await p2;

    expect(acquireCalls).toBe(1);
    expect(ui().stage).not.toBe('Error');

    useScanStore.getState().cancel();
    gate.resolve({ ok: true, snapshot: makeSnapshot() });
    await p1;
  });

  it('retry re-runs the last submitted input', async () => {
    const calls: string[] = [];
    initScanStore({
      acquire: async ({ url }) => {
        calls.push(url);
        return { ok: true, snapshot: makeSnapshot({ url }) };
      },
    });

    await useScanStore.getState().runScan('example.org');
    expect(ui().stage).toBe('Success');
    await useScanStore.getState().retry();
    expect(calls).toEqual(['https://example.org/', 'https://example.org/']);
  });

  it('openHistoryReport renders a saved report without scanning', async () => {
    const snapshot = makeSnapshot();
    const report: Report = {
      ...buildReport(snapshot),
      overallScore: 66,
      grade: 'B-',
    };

    useScanStore.getState().openHistoryReport(report);

    const state = ui();
    expect(state.stage).toBe('Success');
    if (state.stage === 'Success') {
      expect(state.isFromHistory).toBe(true);
      expect(state.report.overallScore).toBe(66);
    }
  });

  it('editUrl cancels back to Idle (prefills last input)', async () => {
    const gate = deferred<AcquireResult>();
    initScanStore({
      acquire: async () => gate.promise,
    });

    const p = useScanStore.getState().runScan('https://example.com/');
    await tick();
    expect(useScanStore.getState().lastInput).toBe('https://example.com/');

    useScanStore.getState().editUrl();
    expect(ui().stage).toBe('Idle');

    gate.resolve({ ok: true, snapshot: makeSnapshot() });
    await p;
  });

  it('a failed saveScan does not hide a successful result', async () => {
    initScanStore({
      acquire: async () => ({ ok: true, snapshot: makeSnapshot() }),
      saveScan: async () => {
        throw new Error('disk full');
      },
    });

    await useScanStore.getState().runScan('https://example.com/');
    expect(ui().stage).toBe('Success');
  });
});