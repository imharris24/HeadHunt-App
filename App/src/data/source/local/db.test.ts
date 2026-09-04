import { migrate, initDb, getDb } from './db';
import { FakeDb } from '../../../testing/fakeDb';
import { createScanRepository } from '../../repository/scanRepository';
import { createHistoryRepository, HISTORY_LIMIT } from '../../repository/historyRepository';
import { reportToRow, rowToReport, rowToHistoryEntry, hostOf, type ScanRow } from './scanMapper';
import { makeSnapshot } from '../../../testing/fixtures';
import { buildReport } from '../../../domain/score/seoScorer';
import type { Report } from '../../../domain/model/types';

function makeReport(overrides: Partial<Report> = {}): Report {
  const report = buildReport(
    makeSnapshot({
      basic: { title: 'Example Domain', titleLength: 14 },
      content: { wordCount: 17 },
      technical: { https: true },
    }),
  );
  return { ...report, overallScore: 44, grade: 'D', ...overrides };
}

describe('db', () => {
  it('migrates schema v1 and is idempotent', () => {
    const db = new FakeDb();
    migrate(db);
    expect(db.userVersion).toBe(1);
    const createStatements = db.execStatements.join('\n');
    expect(createStatements).toContain('CREATE TABLE IF NOT EXISTS scans');
    expect(createStatements).toContain('idx_scans_created_at');

    const before = db.execStatements.length;
    migrate(db);
    expect(db.execStatements.length).toBe(before);
  });

  it('getDb throws before initDb', () => {
    expect(() => getDb()).toThrow(/initDb/);
  });

  it('initDb registers the handle and migrates it', () => {
    const db = new FakeDb();
    initDb(db);
    expect(getDb()).toBe(db);
    expect(db.userVersion).toBe(1);
  });
});

describe('scanMapper', () => {
  it('hostOf extracts the hostname', () => {
    expect(hostOf('https://example.com/')).toBe('example.com');
    expect(hostOf('http://localhost:8080/foo')).toBe('localhost');
    expect(hostOf('garbage')).toBeNull();
  });

  it('round-trips a report through a row', () => {
    const report = makeReport({ url: 'https://example.com/', finalUrl: 'https://example.com/' });
    const row = { id: 7, ...reportToRow(report, 12345) };
    expect(row.host).toBe('example.com');
    expect(row.score).toBe(44);
    expect(row.grade).toBe('D');
    expect(row.created_at).toBe(12345);

    const restored = rowToReport(row);
    expect(restored).not.toBeNull();
    expect(restored!.overallScore).toBe(44);
    expect(restored!.grade).toBe('D');
    expect(restored!.quickStats).toBeDefined();

    const entry = rowToHistoryEntry(row);
    expect(entry.id).toBe(7);
    expect(entry.host).toBe('example.com');
    expect(entry.finalUrl).toBe('https://example.com/');
    expect(entry.reportJson).toBe(row.report_json);
  });

  it('returns null for corrupted report_json', () => {
    const row: ScanRow = {
      id: 1,
      url: 'https://example.com/',
      final_url: null,
      host: 'example.com',
      score: 0,
      grade: 'F',
      summary: null,
      report_json: 'not valid json',
      created_at: 0,
    };
    expect(rowToReport(row)).toBeNull();
  });

  it('falls back to the request URL when finalUrl is missing', () => {
    const entry = rowToHistoryEntry({
      id: 1,
      url: 'https://a.example/',
      final_url: null,
      host: 'a.example',
      score: 1,
      grade: 'F',
      summary: null,
      report_json: '{}',
      created_at: 0,
    });
    expect(entry.finalUrl).toBe('https://a.example/');
  });
});

describe('scanRepository', () => {
  it('saves a report as a row', async () => {
    const db = new FakeDb();
    const repo = createScanRepository(db);
    await repo.saveScan(makeReport());

    expect(db.rows.length).toBe(1);
    expect(db.rows[0].score).toBe(44);
    expect(db.rows[0].host).toBe('example.com');
    expect(typeof db.rows[0].report_json).toBe('string');
  });
});

describe('historyRepository', () => {
  let db: FakeDb;
  let repo: ReturnType<typeof createHistoryRepository>;

  beforeEach(() => {
    db = new FakeDb();
    repo = createHistoryRepository(db);
  });

  it('lists newest-first', async () => {
    const scanRepo = createScanRepository(db);
    await scanRepo.saveScan(makeReport({ url: 'https://first.example/', finalUrl: 'https://first.example/' }));
    await new Promise((r) => setTimeout(r, 5));
    await scanRepo.saveScan(makeReport({ url: 'https://second.example/', finalUrl: 'https://second.example/' }));

    const list = repo.listHistory();
    expect(list.map((e) => e.host)).toEqual(['second.example', 'first.example']);
  });

  it('caps history at the limit', async () => {
    const scanRepo = createScanRepository(db);
    for (let i = 0; i < HISTORY_LIMIT + 10; i++) {
      await scanRepo.saveScan(makeReport({ url: `https://site${i}.example/`, finalUrl: `https://site${i}.example/` }));
    }
    expect(repo.count()).toBe(HISTORY_LIMIT + 10);
    expect(repo.listHistory().length).toBe(HISTORY_LIMIT);
  });

  it('re-opens a full report from stored JSON', async () => {
    const scanRepo = createScanRepository(db);
    const report = makeReport({ summary: 'stored summary' });
    await scanRepo.saveScan(report);

    const entry = repo.listHistory()[0];
    const restored = repo.getReport(entry.id);
    expect(restored).not.toBeNull();
    expect(restored?.summary).toBe('stored summary');
    expect(restored?.overallScore).toBe(44);
  });

  it('returns null for an unknown id', () => {
    expect(repo.getReport(999)).toBeNull();
  });

  it('deletes a single row', async () => {
    const scanRepo = createScanRepository(db);
    await scanRepo.saveScan(makeReport({ url: 'https://keep.example/' }));
    await scanRepo.saveScan(makeReport({ url: 'https://drop.example/' }));

    const drop = repo.listHistory().find((e) => e.host === 'drop.example')!;
    repo.deleteScan(drop.id);

    const hosts = repo.listHistory().map((e) => e.host);
    expect(hosts).toContain('keep.example');
    expect(hosts).not.toContain('drop.example');
  });

  it('clears all rows', async () => {
    const scanRepo = createScanRepository(db);
    await scanRepo.saveScan(makeReport());
    await scanRepo.saveScan(makeReport());

    repo.clearAll();
    expect(repo.count()).toBe(0);
    expect(repo.listHistory()).toEqual([]);
  });
});