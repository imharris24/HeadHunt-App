/**
 * History list state (docs/SYSTEM_FEATURES.md §5). Injected repository keeps it
 * testable; the default binds to the initialised expo-sqlite handle lazily.
 */

import { create } from 'zustand';
import { createHistoryRepository, HISTORY_LIMIT } from '../data/repository/historyRepository';
import type { HistoryEntry, Report } from '../domain/model/types';

export interface HistoryStoreDeps {
  listHistory: () => HistoryEntry[];
  getReport: (id: number) => Report | null;
  deleteScan: (id: number) => void;
  clearAll: () => void;
}

const DEFAULT_DEPS: HistoryStoreDeps = {
  listHistory: () => createHistoryRepository().listHistory(HISTORY_LIMIT),
  getReport: (id) => createHistoryRepository().getReport(id),
  deleteScan: (id) => createHistoryRepository().deleteScan(id),
  clearAll: () => createHistoryRepository().clearAll(),
};

let deps: HistoryStoreDeps = DEFAULT_DEPS;

export function initHistoryStore(overrides: Partial<HistoryStoreDeps>): void {
  deps = { ...deps, ...overrides };
}

interface HistoryStoreState {
  entries: HistoryEntry[];
  loaded: boolean;
  refresh: () => void;
  deleteEntry: (id: number) => void;
  clearAll: () => void;
  getReport: (id: number) => Report | null;
}

export const useHistoryStore = create<HistoryStoreState>()((set, get) => ({
  entries: [],
  loaded: false,

  refresh: () => {
    set({ entries: deps.listHistory(), loaded: true });
  },

  deleteEntry: (id: number) => {
    deps.deleteScan(id);
    set({ entries: get().entries.filter((entry) => entry.id !== id) });
  },

  clearAll: () => {
    deps.clearAll();
    set({ entries: [] });
  },

  getReport: (id: number) => deps.getReport(id),
}));