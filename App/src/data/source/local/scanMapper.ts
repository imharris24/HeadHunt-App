/**
 * Row <-> domain mapping for the scans table.
 */

import type { HistoryEntry, Report } from '../../../domain/model/types';

export interface ScanRow {
  id: number;
  url: string;
  final_url: string | null;
  host: string;
  score: number;
  grade: string;
  summary: string | null;
  report_json: string;
  created_at: number;
}

/** Same host extraction used by the extractor: scheme://host[:port]/path. */
export function hostOf(url: string): string | null {
  const match = url.match(/^[a-z][a-z0-9+.-]*:\/\/([^/?#]*)/i);
  if (!match) return null;
  return match[1].split(':')[0].toLowerCase().replace(/\.$/, '');
}

export function reportToRow(report: Report, now = Date.now()): Omit<ScanRow, 'id'> {
  return {
    url: report.url,
    final_url: report.finalUrl || null,
    host: hostOf(report.url) || report.url,
    score: report.overallScore,
    grade: report.grade,
    summary: report.summary || null,
    report_json: JSON.stringify(report),
    created_at: now,
  };
}

export function rowToReport(row: ScanRow): Report | null {
  try {
    return JSON.parse(row.report_json) as Report;
  } catch {
    return null;
  }
}

export function rowToHistoryEntry(row: ScanRow): HistoryEntry {
  return {
    id: row.id,
    url: row.url,
    finalUrl: row.final_url || row.url,
    host: row.host,
    score: row.score,
    grade: row.grade,
    summary: row.summary,
    reportJson: row.report_json,
    createdAt: row.created_at,
  };
}