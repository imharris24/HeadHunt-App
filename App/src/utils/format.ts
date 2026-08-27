/**
 * Display formatting for the instrument-readout UI (docs/DESIGN.md §4: numbers
 * are typography). Pure functions, unit-tested.
 */

const UNITS = ['B', 'KB', 'MB', 'GB'];

export function formatCompact(n: number, maxDigits = 1): string {
  if (!Number.isFinite(n)) return '—';
  if (n < 1000) return String(Math.round(n));
  const units = ['k', 'M', 'B'];
  let value = n;
  let unit = '';
  for (const u of units) {
    value /= 1000;
    unit = u;
    if (Math.abs(value) < 1000) break;
  }
  const digits = value >= 100 ? 0 : maxDigits;
  return `${value.toFixed(digits)}${unit}`;
}

/** 1240 → "~1.2k" (word-count style), 17 → "17". */
export function formatWords(n: number): string {
  if (n < 1000) return String(Math.round(n));
  return `~${formatCompact(n)}`;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  let value = bytes;
  let unit = 0;
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 100 ? Math.round(value) : value.toFixed(1)} ${UNITS[unit]}`;
}

export function formatLatency(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '—';
  if (ms < 1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

export function formatDuration(ms: number): string {
  return formatLatency(ms);
}

const MINUTE = 60_000;
const HOUR = 3_600_000;
const DAY = 86_400_000;

/** Relative timestamp: "just now", "2m ago", "3h ago", "Yesterday", "Mar 4". */
export function formatRelativeTime(epochMs: number, now = Date.now()): string {
  const diff = now - epochMs;
  if (diff < 45_000) return 'just now';
  if (diff < MINUTE * 59) return `${Math.max(1, Math.round(diff / MINUTE))}m ago`;
  if (diff < DAY && new Date(epochMs).getDate() === new Date(now).getDate()) {
    return `${Math.round(diff / HOUR)}h ago`;
  }
  const then = new Date(epochMs);
  const today = new Date(now);
  const yesterday = new Date(now - DAY);
  if (then.toDateString() === yesterday.toDateString()) return 'Yesterday';
  if (then.toDateString() === today.toDateString()) return 'Today';
  return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** ✓ full marks, ~ partial, — zero. Mirrors the CLI's ✓/~/— language. */
export function statusGlyph(score: number, max: number): '✓' | '~' | '—' {
  if (score >= max) return '✓';
  if (score > 0) return '~';
  return '—';
}

/** HTTPS yes/no chip text. */
export function yesNo(value: boolean): string {
  return value ? 'Yes' : 'No';
}