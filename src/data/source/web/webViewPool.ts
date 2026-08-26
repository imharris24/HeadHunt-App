/**
 * WebView Pool - Reuses WebView instances to reduce memory pressure.
 * Maintains a pool of WebViews that can be acquired/released for scans.
 */

import { WebView, type WebViewMessageEvent } from 'react-native-webview';

export interface PooledWebView {
  id: number;
  webview: WebView | null;
  inUse: boolean;
  lastUsed: number;
}

const MAX_POOL_SIZE = 2;
const WEBVIEW_IDLE_TIMEOUT_MS = 60000; // Destroy idle WebViews after 60s

class WebViewPool {
  private pool: PooledWebView[] = [];
  private nextId = 1;
  private cleanupTimer: ReturnType<typeof setTimeout> | null = null;

  acquire(): PooledWebView | null {
    // Find available WebView
    const pooled = this.pool.find((p) => !p.inUse);
    
    if (pooled) {
      pooled.inUse = true;
      pooled.lastUsed = Date.now();
      this.scheduleCleanup();
      return pooled;
    }
    
    if (this.pool.length < MAX_POOL_SIZE) {
      // Create new pool entry (WebView component will be created by caller)
      const newPooled: PooledWebView = {
        id: this.nextId++,
        webview: null,
        inUse: true,
        lastUsed: Date.now(),
      };
      this.pool.push(newPooled);
      this.scheduleCleanup();
      return newPooled;
    }
    
    // Pool at max size, no available WebView
    return null;
  }

  release(id: number): void {
    const pooled = this.pool.find((p) => p.id === id);
    if (pooled) {
      pooled.inUse = false;
      pooled.lastUsed = Date.now();
    }
  }

  registerWebView(id: number, webview: WebView): void {
    const pooled = this.pool.find((p) => p.id === id);
    if (pooled) {
      pooled.webview = webview;
    }
  }

  getWebView(id: number): WebView | null {
    const pooled = this.pool.find((p) => p.id === id);
    return pooled?.webview ?? null;
  }

  clearCache(id: number): void {
    const pooled = this.pool.find((p) => p.id === id);
    if (pooled?.webview) {
      // Clear cache by navigating to about:blank
      pooled.webview.injectJavaScript(`
        if (window.caches) {
          caches.keys().then(names => names.forEach(name => caches.delete(name)));
        }
        localStorage.clear();
        sessionStorage.clear();
      `);
    }
  }

  private scheduleCleanup(): void {
    if (this.cleanupTimer) clearTimeout(this.cleanupTimer);
    this.cleanupTimer = setTimeout(() => this.cleanup(), WEBVIEW_IDLE_TIMEOUT_MS);
  }

  private cleanup(): void {
    const now = Date.now();
    this.pool = this.pool.filter((pooled) => {
      if (!pooled.inUse && now - pooled.lastUsed > WEBVIEW_IDLE_TIMEOUT_MS) {
        if (pooled.webview) {
          pooled.webview.injectJavaScript('window.close();');
        }
        return false;
      }
      return true;
    });
    
    if (this.pool.length > 0) {
      this.scheduleCleanup();
    }
  }

  destroy(): void {
    if (this.cleanupTimer) {
      clearTimeout(this.cleanupTimer);
      this.cleanupTimer = null;
    }
    this.pool.forEach((pooled) => {
      if (pooled.webview) {
        pooled.webview.injectJavaScript('window.close();');
      }
    });
    this.pool = [];
  }

  getStats(): { total: number; inUse: number; idle: number } {
    return {
      total: this.pool.length,
      inUse: this.pool.filter((p) => p.inUse).length,
      idle: this.pool.filter((p) => !p.inUse).length,
    };
  }
}

export const webViewPool = new WebViewPool();

/**
 * Hook for managing a pooled WebView lifecycle.
 * Usage:
 *   const { webviewRef, poolId, acquire, release } = useWebViewPool();
 * 
 *   // In effect:
 *   const id = acquire();
 *   // ... use webviewRef.current ...
 *   // On cleanup:
 *   release(id);
 */
export function useWebViewPool() {
  // This is a placeholder for the hook - actual implementation would use React refs
  // For now, the pool is managed imperatively
  return {
    acquire: () => webViewPool.acquire(),
    release: (id: number) => webViewPool.release(id),
    registerWebView: (id: number, webview: WebView) => webViewPool.registerWebView(id, webview),
    getWebView: (id: number) => webViewPool.getWebView(id),
    clearCache: (id: number) => webViewPool.clearCache(id),
  };
}