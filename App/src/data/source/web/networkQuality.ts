/**
 * Network Quality Adapter - Detects connection quality and adjusts scan parameters.
 * Uses NetInfo to monitor connection type and effective bandwidth.
 */

import NetInfo, { NetInfoState, NetInfoCellularGeneration } from '@react-native-community/netinfo';

export type ConnectionQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'offline';

export interface NetworkQualityConfig {
  loadTimeoutMs: number;
  preflightTimeoutMs: number;
  extractionTimeoutMs: number;
  maxLinks: number;
  maxImages: number;
  maxHtmlBytes: number;
  settleDelayMs: number;
  spaExtraDelayMs: number;
}

export const NETWORK_CONFIGS: Record<ConnectionQuality, NetworkQualityConfig> = {
  excellent: {
    loadTimeoutMs: 20000,
    preflightTimeoutMs: 3000,
    extractionTimeoutMs: 3000,
    maxLinks: 2000,
    maxImages: 500,
    maxHtmlBytes: 5 * 1024 * 1024,
    settleDelayMs: 300,
    spaExtraDelayMs: 1000,
  },
  good: {
    loadTimeoutMs: 25000,
    preflightTimeoutMs: 4000,
    extractionTimeoutMs: 4000,
    maxLinks: 1500,
    maxImages: 400,
    maxHtmlBytes: 4 * 1024 * 1024,
    settleDelayMs: 400,
    spaExtraDelayMs: 1200,
  },
  fair: {
    loadTimeoutMs: 35000,
    preflightTimeoutMs: 6000,
    extractionTimeoutMs: 6000,
    maxLinks: 1000,
    maxImages: 300,
    maxHtmlBytes: 3 * 1024 * 1024,
    settleDelayMs: 500,
    spaExtraDelayMs: 1500,
  },
  poor: {
    loadTimeoutMs: 45000,
    preflightTimeoutMs: 8000,
    extractionTimeoutMs: 8000,
    maxLinks: 500,
    maxImages: 200,
    maxHtmlBytes: 2 * 1024 * 1024,
    settleDelayMs: 800,
    spaExtraDelayMs: 2000,
  },
  offline: {
    loadTimeoutMs: 5000,
    preflightTimeoutMs: 2000,
    extractionTimeoutMs: 2000,
    maxLinks: 100,
    maxImages: 50,
    maxHtmlBytes: 1 * 1024 * 1024,
    settleDelayMs: 200,
    spaExtraDelayMs: 500,
  },
};

let currentQuality: ConnectionQuality = 'good';
let listeners: Set<(quality: ConnectionQuality) => void> = new Set();
let netInfoUnsubscribe: (() => void) | null = null;

function classifyQuality(state: NetInfoState): ConnectionQuality {
  if (!state.isConnected || !state.isInternetReachable) {
    return 'offline';
  }

  const type = state.type;
  const details = state.details;

  // Cellular connection - use effectiveType and generation
  if (type === 'cellular') {
    const cellularDetails = details as { effectiveType?: string; cellularGeneration?: string } | undefined;
    const effectiveType = cellularDetails?.effectiveType;
    const generation = cellularDetails?.cellularGeneration;

    if (effectiveType === '4g' || generation === '4g' || generation === '5g') {
      return 'excellent';
    }
    if (effectiveType === '3g') {
      return 'good';
    }
    if (effectiveType === '2g') {
      return 'fair';
    }
    if (effectiveType === 'slow-2g') {
      return 'poor';
    }
    // Default for unknown cellular
    return 'fair';
  }

  // WiFi connection - generally good, but check signal strength if available
  if (type === 'wifi') {
    // On Android, we can check signal strength from details
    const wifiDetails = details as { signalStrength?: number } | undefined;
    const signalStrength = wifiDetails?.signalStrength;
    if (signalStrength !== undefined) {
      // signalStrength is typically 0-4 or 0-5 (higher = better)
      if (signalStrength >= 4) return 'excellent';
      if (signalStrength >= 3) return 'good';
      if (signalStrength >= 2) return 'fair';
      return 'poor';
    }
    return 'good';
  }

  // Ethernet or other
  if (type === 'ethernet' || type === 'vpn') {
    return 'excellent';
  }

  // Unknown/other
  return 'fair';
}

function updateQuality(state: NetInfoState): void {
  const newQuality = classifyQuality(state);
  if (newQuality !== currentQuality) {
    if (__DEV__) console.log(`[NetworkQuality] Quality changed: ${currentQuality} -> ${newQuality}`);
    currentQuality = newQuality;
    listeners.forEach((listener) => listener(newQuality));
  }
}

/**
 * Initialize network quality monitoring.
 * Call once at app startup.
 */
export function initNetworkQualityMonitor(): void {
  if (netInfoUnsubscribe) return; // Already initialized

  netInfoUnsubscribe = NetInfo.addEventListener((state) => {
    updateQuality(state);
  });

  // Get initial state
  NetInfo.fetch().then(updateQuality);
}

/**
 * Stop network quality monitoring.
 */
export function stopNetworkQualityMonitor(): void {
  if (netInfoUnsubscribe) {
    netInfoUnsubscribe();
    netInfoUnsubscribe = null;
  }
}

/**
 * Get current connection quality.
 */
export function getNetworkQuality(): ConnectionQuality {
  return currentQuality;
}

/**
 * Get configuration for current network quality.
 */
export function getNetworkConfig(): NetworkQualityConfig {
  return NETWORK_CONFIGS[currentQuality];
}

/**
 * Subscribe to network quality changes.
 */
export function onNetworkQualityChange(listener: (quality: ConnectionQuality) => void): () => void {
  listeners.add(listener);
  // Immediately call with current quality
  listener(currentQuality);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Force refresh network quality check.
 */
export async function refreshNetworkQuality(): Promise<ConnectionQuality> {
  const state = await NetInfo.fetch();
  updateQuality(state);
  return currentQuality;
}

/**
 * Check if we're on a slow connection (fair or poor).
 */
export function isSlowConnection(): boolean {
  return currentQuality === 'fair' || currentQuality === 'poor' || currentQuality === 'offline';
}

/**
 * Check if we're offline.
 */
export function isOffline(): boolean {
  return currentQuality === 'offline';
}