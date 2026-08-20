/**
 * Opens the real expo-sqlite database. Imported only by the app bootstrap, so
 * the repository layer stays testable without the native module.
 */

import * as SQLite from 'expo-sqlite';
import type { SQLiteBindParams } from 'expo-sqlite';
import { initDb, type HeadhuntDb } from './db';

let opened = false;

export function openNativeDb(): void {
  if (opened) return;
  const handle = SQLite.openDatabaseSync('headhunt.db');
  handle.execSync('PRAGMA journal_mode = WAL;');
  initDb(toHeadhuntDb(handle));
  opened = true;
}

function toHeadhuntDb(handle: SQLite.SQLiteDatabase): HeadhuntDb {
  return {
    execSync(sql: string): void {
      handle.execSync(sql);
    },
    runSync(sql: string, params: (string | number | null)[] = []): void {
      handle.runSync(sql, params as SQLiteBindParams);
    },
    getAllSync<T>(sql: string, params: (string | number | null)[] = []): T[] {
      return handle.getAllSync<T>(sql, params as SQLiteBindParams);
    },
    getFirstSync<T>(sql: string, params: (string | number | null)[] = []): T | null {
      return handle.getFirstSync<T>(sql, params as SQLiteBindParams);
    },
  };
}