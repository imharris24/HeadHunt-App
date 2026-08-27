/**
 * Persists successful scan reports (docs/ARCHITECTURE.md §7). Failed scans are
 * never written here — that decision lives in the scan store.
 */

import { getDb, type HeadhuntDb } from '../source/local/db';
import { reportToRow } from '../source/local/scanMapper';
import type { Report } from '../../domain/model/types';

export interface ScanRepository {
  saveScan(report: Report): Promise<void>;
}

export function createScanRepository(database: HeadhuntDb = getDb()): ScanRepository {
  return {
    saveScan: async (report: Report) => {
      const row = reportToRow(report);
      database.runSync(
        `INSERT INTO scans (url, final_url, host, score, grade, summary, report_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [row.url, row.final_url, row.host, row.score, row.grade, row.summary, row.report_json, row.created_at],
      );
    },
  };
}