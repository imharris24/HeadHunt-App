/**
 * History list state (docs/SYSTEM_FEATURES.md §5): latest 50 scans newest-first,
 * re-open from stored JSON, swipe-delete, clear-all.
 */

import { getDb, type HeadhuntDb } from '../source/local/db';
import { rowToHistoryEntry, rowToReport, type ScanRow } from '../source/local/scanMapper';
import type { HistoryEntry, Report } from '../../domain/model/types';

export const HISTORY_LIMIT = 50;

export interface HistoryRepository {
  listHistory(limit?: number): HistoryEntry[];
  getReport(id: number): Report | null;
  deleteScan(id: number): void;
  clearAll(): void;
  count(): number;
}

export function createHistoryRepository(database: HeadhuntDb = getDb()): HistoryRepository {
  return {
    listHistory(limit = HISTORY_LIMIT): HistoryEntry[] {
      const rows = database.getAllSync<ScanRow>(
        'SELECT * FROM scans ORDER BY created_at DESC, id DESC LIMIT ?',
        [limit],
      );
      return rows.map(rowToHistoryEntry);
    },

    getReport(id: number): Report | null {
      const row = database.getFirstSync<ScanRow>('SELECT * FROM scans WHERE id = ?', [id]);
      return row ? rowToReport(row) : null;
    },

    deleteScan(id: number): void {
      database.runSync('DELETE FROM scans WHERE id = ?', [id]);
    },

    clearAll(): void {
      database.runSync('DELETE FROM scans');
    },

    count(): number {
      const row = database.getFirstSync<{ c: number }>('SELECT COUNT(*) AS c FROM scans');
      return row ? Number(row.c) : 0;
    },
  };
}