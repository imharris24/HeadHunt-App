/**
 * Scan state machine (docs/ROUTES.md §3, docs/SYSTEM_FEATURES.md §4).
 *
 * Single in-flight scan, cancellable to `Idle`, SUCCESS is the only terminal
 * state that persists and (later) triggers an ad. The acquisition runner is
 * injectable so tests can drive the full pipeline without a WebView.
 */

import { create } from 'zustand';
import { validateUrl } from '../domain/validate/validateUrl';
import { buildReport } from '../domain/score/seoScorer';
import * as Haptics from 'expo-haptics';
import { getNetworkConfig } from '../data/source/web/networkQuality';
import type { Report, ScanError, ScanUiState, Snapshot } from '../domain/model/types';

export type AcquireResult = { ok: true; snapshot: Snapshot } | { ok: false; error: ScanError };

export interface AcquireInput {
  url: string;
  signal: AbortSignal;
  onStage: (stage: 'Preflight' | 'Loading' | 'Extracting') => void;
  networkConfig?: {
    loadTimeoutMs: number;
    preflightTimeoutMs: number;
    extractionTimeoutMs: number;
    maxLinks: number;
    maxImages: number;
    maxHtmlBytes: number;
    settleDelayMs: number;
    spaExtraDelayMs: number;
  };
}

export type AcquisitionRunner = (input: AcquireInput) => Promise<AcquireResult>;

export interface ScanStoreDeps {
  acquire: AcquisitionRunner;
  saveScan: (report: Report) => Promise<void>;
}

const ACTIVE_STAGES = new Set<ScanUiState['stage']>(['Validating', 'Preflight', 'Loading', 'Extracting', 'Scoring']);

const DEFAULT_DEPS: ScanStoreDeps = {
  acquire: async () => ({ ok: false, error: { code: 'UNKNOWN', message: 'Acquisition not configured' } }),
  saveScan: async () => {},
};

let deps: ScanStoreDeps = DEFAULT_DEPS;
let activeController: AbortController | null = null;

export function initScanStore(overrides: Partial<ScanStoreDeps>): void {
  deps = { ...deps, ...overrides };
}

interface ScanStoreState {
  ui: ScanUiState;
  lastInput: string;
  runScan: (raw: string) => Promise<void>;
  cancel: () => void;
  retry: () => Promise<void>;
  editUrl: () => void;
  goHome: () => void;
  openHistoryReport: (report: Report) => void;
}

export const useScanStore = create<ScanStoreState>()((set, get) => ({
  ui: { stage: 'Idle' },
  lastInput: '',

  runScan: async (raw: string) => {
    const current = get().ui.stage;
    if (ACTIVE_STAGES.has(current)) {
      return;
    }

    set({ lastInput: raw });
    const validated = validateUrl(raw);
    if (!validated.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      set({
        ui: { stage: 'Error', url: raw, error: { code: 'INVALID_URL', message: validated.reason } },
      });
      return;
    }

    const url = validated.normalizedUrl;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    set({ ui: { stage: 'Validating', url } });

    const controller = new AbortController();
    activeController = controller;

    const onStage = (stage: 'Preflight' | 'Loading' | 'Extracting') => {
      if (controller.signal.aborted) return;
      if (stage === 'Preflight') {
        set({ ui: { stage: 'Preflight', url } });
      } else {
        set({ ui: { stage, url, startedAt: Date.now() } });
      }
    };

    set({ ui: { stage: 'Preflight', url } });

    // Get network-adaptive configuration
    const networkConfig = getNetworkConfig();

    let result: AcquireResult;
    try {
      result = await deps.acquire({ url, signal: controller.signal, onStage, networkConfig });
    } catch (err) {
      if (controller.signal.aborted) {
        if (activeController === controller) activeController = null;
        set({ ui: { stage: 'Idle' } });
        return;
      }
      if (activeController === controller) activeController = null;
      const error: ScanError = {
        code: 'UNKNOWN',
        message: err instanceof Error ? err.message : 'Unexpected error',
      };
      set({ ui: { stage: 'Error', url, error } });
      return;
    }

    if (controller.signal.aborted) {
      if (activeController === controller) activeController = null;
      set({ ui: { stage: 'Idle' } });
      return;
    }
    if (activeController === controller) activeController = null;

    if (!result.ok) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      set({ ui: { stage: 'Error', url, error: result.error } });
      return;
    }

    set({ ui: { stage: 'Scoring', url, startedAt: Date.now() } });

    try {
      const report = buildReport(result.snapshot);
      try {
        await deps.saveScan(report);
      } catch {
        // Non-fatal: a failed write must never hide the result.
      }
      if (controller.signal.aborted) {
        set({ ui: { stage: 'Idle' } });
        return;
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      set({ ui: { stage: 'Success', report } });
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      const error: ScanError = {
        code: 'UNKNOWN',
        message: err instanceof Error ? err.message : 'Unexpected error',
      };
      set({ ui: { stage: 'Error', url, error } });
    }
  },

  cancel: () => {
    activeController?.abort();
    activeController = null;
    set({ ui: { stage: 'Idle' } });
  },

  retry: async () => {
    const last = get().lastInput;
    if (last) {
      await get().runScan(last);
    }
  },

  editUrl: () => {
    activeController?.abort();
    activeController = null;
    set({ ui: { stage: 'Idle' } });
  },

  goHome: () => {
    activeController?.abort();
    activeController = null;
    set({ ui: { stage: 'Idle' } });
  },

  openHistoryReport: (report: Report) => {
    set({ ui: { stage: 'Success', report, isFromHistory: true } });
  },
}));