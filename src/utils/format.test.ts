import { formatCompact, formatWords, formatBytes, formatLatency, formatDuration, formatRelativeTime, statusGlyph, yesNo } from './format';

describe('formatCompact', () => {
  it('renders plain numbers under 1000', () => {
    expect(formatCompact(0)).toBe('0');
    expect(formatCompact(47)).toBe('47');
    expect(formatCompact(999)).toBe('999');
  });

  it('renders compact suffixes', () => {
    expect(formatCompact(1000)).toBe('1.0k');
    expect(formatCompact(1240)).toBe('1.2k');
    expect(formatCompact(1500)).toBe('1.5k');
    expect(formatCompact(2_000_000)).toBe('2.0M');
  });

  it('falls back for non-finite', () => {
    expect(formatCompact(Number.NaN)).toBe('—');
    expect(formatCompact(Infinity)).toBe('—');
  });
});

describe('formatWords', () => {
  it('renders plain counts without a tilde', () => {
    expect(formatWords(17)).toBe('17');
    expect(formatWords(999)).toBe('999');
  });

  it('rounds thousands with a tilde', () => {
    expect(formatWords(1000)).toBe('~1.0k');
    expect(formatWords(1240)).toBe('~1.2k');
  });
});

describe('formatBytes', () => {
  it('renders units', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1024)).toBe('1.0 KB');
    expect(formatBytes(84_000)).toBe('82.0 KB');
  });

  it('falls back for invalid input', () => {
    expect(formatBytes(-1)).toBe('—');
    expect(formatBytes(Number.NaN)).toBe('—');
  });
});

describe('formatLatency / formatDuration', () => {
  it('renders milliseconds and seconds', () => {
    expect(formatLatency(0)).toBe('0ms');
    expect(formatLatency(420)).toBe('420ms');
    expect(formatLatency(1234)).toBe('1.2s');
    expect(formatDuration(2500)).toBe('2.5s');
  });

  it('falls back for invalid input', () => {
    expect(formatLatency(Number.NaN)).toBe('—');
  });
});

describe('formatRelativeTime', () => {
  const now = Date.UTC(2026, 0, 10, 12, 0, 0);

  it('renders relative labels', () => {
    expect(formatRelativeTime(now - 10_000, now)).toBe('just now');
    expect(formatRelativeTime(now - 2 * 60_000, now)).toBe('2m ago');
    expect(formatRelativeTime(now - 3 * 3_600_000, now)).toBe('3h ago');
  });

  it('renders yesterday and dates', () => {
    expect(formatRelativeTime(now - 86_400_000, now)).toBe('Yesterday');
    expect(formatRelativeTime(Date.UTC(2026, 0, 5, 12, 0, 0), now)).toBe('Jan 5');
  });
});

describe('statusGlyph', () => {
  it('returns full/partial/none glyphs', () => {
    expect(statusGlyph(15, 15)).toBe('✓');
    expect(statusGlyph(7, 15)).toBe('~');
    expect(statusGlyph(0, 15)).toBe('—');
  });
});

describe('yesNo', () => {
  it('renders Yes/No', () => {
    expect(yesNo(true)).toBe('Yes');
    expect(yesNo(false)).toBe('No');
  });
});