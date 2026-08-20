/**
 * Thin React binding over the scan store.
 */

import { useScanStore } from '../store/scanStore';

export function useScan() {
  const ui = useScanStore((s) => s.ui);
  const lastInput = useScanStore((s) => s.lastInput);
  const runScan = useScanStore((s) => s.runScan);
  const cancel = useScanStore((s) => s.cancel);
  const retry = useScanStore((s) => s.retry);
  const editUrl = useScanStore((s) => s.editUrl);
  const goHome = useScanStore((s) => s.goHome);

  return { ui, lastInput, runScan, cancel, retry, editUrl, goHome };
}