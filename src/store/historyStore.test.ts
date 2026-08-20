import { useHistoryStore, initHistoryStore } from './historyStore';
import type { HistoryEntry, Report } from '../domain/model/types';
import type { HistoryStoreDeps } from './historyStore';

function makeEntry(id: number, host: string): HistoryEntry {
  return {
    id,
    url: `https://${host}/`,
    finalUrl: `https://${host}/`,
    host,
    score: 78,
    grade: 'B+',
    summary: 'summary',
    reportJson: '{}',
    createdAt: id * 1000,
  };
}

function makeDeps(entries: HistoryEntry[]): HistoryStoreDeps {
  return {
    listHistory: () => entries,
    getReport: (id) =>
      entries.find((e) => e.id === id)
        ? ({ url: 'https://x.example/', overallScore: 78, grade: 'B+' } as Report)
        : null,
    deleteScan: (id) => {
      entries = entries.filter((e) => e.id !== id);
    },
    clearAll: () => {
      entries = [];
    },
  };
}

describe('historyStore', () => {
  beforeEach(() => {
    initHistoryStore({});
    useHistoryStore.setState({ entries: [], loaded: false });
  });

  it('refresh loads entries from the repo', () => {
    initHistoryStore(makeDeps([makeEntry(2, 'a.example'), makeEntry(1, 'b.example')]));
    useHistoryStore.getState().refresh();
    expect(useHistoryStore.getState().entries.length).toBe(2);
    expect(useHistoryStore.getState().loaded).toBe(true);
  });

  it('deleteEntry removes a single row', () => {
    initHistoryStore(makeDeps([makeEntry(1, 'a.example'), makeEntry(2, 'b.example')]));
    useHistoryStore.getState().refresh();
    useHistoryStore.getState().deleteEntry(1);
    expect(useHistoryStore.getState().entries.map((e) => e.id)).toEqual([2]);
  });

  it('clearAll empties the list', () => {
    initHistoryStore(makeDeps([makeEntry(1, 'a.example')]));
    useHistoryStore.getState().refresh();
    useHistoryStore.getState().clearAll();
    expect(useHistoryStore.getState().entries).toEqual([]);
  });

  it('getReport delegates to the repo', () => {
    initHistoryStore(makeDeps([makeEntry(5, 'a.example')]));
    expect(useHistoryStore.getState().getReport(5)?.overallScore).toBe(78);
    expect(useHistoryStore.getState().getReport(99)).toBeNull();
  });
});