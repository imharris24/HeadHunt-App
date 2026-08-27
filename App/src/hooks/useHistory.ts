/**
 * Thin React binding over the history store.
 */

import { useHistoryStore } from '../store/historyStore';
import { useScanStore } from '../store/scanStore';

export function useHistory() {
  const entries = useHistoryStore((s) => s.entries);
  const loaded = useHistoryStore((s) => s.loaded);
  const refresh = useHistoryStore((s) => s.refresh);
  const deleteEntry = useHistoryStore((s) => s.deleteEntry);
  const clearAll = useHistoryStore((s) => s.clearAll);
  const getReport = useHistoryStore((s) => s.getReport);

  const openEntry = (id: number) => {
    const report = getReport(id);
    if (report) {
      useScanStore.getState().openHistoryReport(report);
    }
  };

  return { entries, loaded, refresh, deleteEntry, clearAll, openEntry };
}