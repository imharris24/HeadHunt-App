/**
 * In-memory HeadhuntDb used by repository tests. Handles the exact statement
 * shapes issued by db.ts and the repositories.
 */

import type { HeadhuntDb } from '../data/source/local/db';

export class FakeDb implements HeadhuntDb {
  rows: Record<string, unknown>[] = [];
  nextId = 1;
  userVersion = 0;
  execStatements: string[] = [];
  runStatements: { sql: string; params: (string | number | null)[] }[] = [];

  execSync(sql: string): void {
    const userVersionMatch = sql.match(/PRAGMA user_version = (\d+)/);
    if (userVersionMatch) {
      this.userVersion = Number(userVersionMatch[1]);
      return;
    }
    this.execStatements.push(sql);
  }

  runSync(sql: string, params: (string | number | null)[] = []): void {
    this.runStatements.push({ sql, params });
    const trimmed = sql.trim();

    const insert = trimmed.match(/INSERT INTO scans \(([^)]*)\)\s*VALUES/i);
    if (insert) {
      const columns = insert[1].split(',').map((c) => c.trim());
      const row: Record<string, unknown> = { id: this.nextId };
      columns.forEach((column, index) => {
        row[column] = params[index];
      });
      this.nextId += 1;
      this.rows.push(row);
      return;
    }

    const deleteWhere = trimmed.match(/DELETE FROM scans WHERE id = \?/i);
    if (deleteWhere) {
      const id = Number(params[0]);
      this.rows = this.rows.filter((row) => row.id !== id);
      return;
    }

    if (/^DELETE FROM scans/i.test(trimmed)) {
      this.rows = [];
      return;
    }
  }

  getAllSync<T = Record<string, unknown>>(sql: string, params: (string | number | null)[] = []): T[] {
    const trimmed = sql.trim();
    if (/^SELECT \* FROM scans/i.test(trimmed)) {
      let rows = [...this.rows];
      if (/created_at DESC, id DESC/i.test(trimmed)) {
        rows.sort((a, b) => {
          if (Number(b.created_at) !== Number(a.created_at)) {
            return Number(b.created_at) - Number(a.created_at);
          }
          return Number(b.id) - Number(a.id);
        });
      }
      const limitMatch = trimmed.match(/LIMIT \?/i);
      if (limitMatch) {
        rows = rows.slice(0, Number(params[0]));
      }
      return rows as T[];
    }
    return [] as T[];
  }

  getFirstSync<T = Record<string, unknown>>(sql: string, params: (string | number | null)[] = []): T | null {
    const trimmed = sql.trim();
    if (/^PRAGMA user_version$/i.test(trimmed)) {
      return { user_version: this.userVersion } as T;
    }
    if (/^SELECT \* FROM scans WHERE id = \?/i.test(trimmed)) {
      const row = this.rows.find((r) => r.id === Number(params[0]));
      return (row ?? null) as T | null;
    }
    if (/^SELECT COUNT\(\*\) AS c FROM scans/i.test(trimmed)) {
      return { c: this.rows.length } as T;
    }
    return null;
  }
}