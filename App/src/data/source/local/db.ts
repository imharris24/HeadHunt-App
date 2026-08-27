/**
 * Local persistence core (docs/ARCHITECTURE.md §7).
 *
 * `db.ts` is deliberately free of expo-sqlite imports so the repository layer
 * stays unit-testable in Node (inject a fake). The native handle is opened in
 * `nativeDb.ts` and registered here via `initDb`.
 */

export interface HeadhuntDb {
  execSync(sql: string): void;
  runSync(sql: string, params?: (string | number | null)[]): { lastInsertRowId?: number; changes?: number } | void;
  getAllSync<T = Record<string, unknown>>(sql: string, params?: (string | number | null)[]): T[];
  getFirstSync<T = Record<string, unknown>>(sql: string, params?: (string | number | null)[]): T | null;
}

const SCHEMA_V1: string[] = [
  `CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    url TEXT NOT NULL,
    final_url TEXT,
    host TEXT NOT NULL,
    score INTEGER NOT NULL,
    grade TEXT NOT NULL,
    summary TEXT,
    report_json TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );`,
  'CREATE INDEX IF NOT EXISTS idx_scans_created_at ON scans(created_at DESC);',
];

let database: HeadhuntDb | null = null;

export function initDb(handle: HeadhuntDb): void {
  database = handle;
  migrate(handle);
}

export function getDb(): HeadhuntDb {
  if (!database) {
    throw new Error('Data layer not initialised — call initDb() first');
  }
  return database;
}

export function migrate(handle: HeadhuntDb): void {
  const row = handle.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const version = row ? Number(row.user_version) : 0;

  if (version < 1) {
    for (const statement of SCHEMA_V1) {
      handle.execSync(statement);
    }
    handle.execSync('PRAGMA user_version = 1;');
  }
}