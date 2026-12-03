import { authManager } from "@/services/authManager";
import { debugLog, debugWarn } from "@/lib/debug";

class ClickTracker {
  private clickId: string | null = null;

  // Extract click_id from URL query parameters
  getClickIdFromUrl(): string | null {
    if (typeof window === 'undefined') return null;

    const params = new URLSearchParams(window.location.search);
    const clickId = params.get('click_id') || params.get('clickId') || params.get('cid');

    if (clickId) {
      sessionStorage.setItem('bk_click_id', clickId);
      this.clickId = clickId;
    }

    return this.clickId || sessionStorage.getItem('bk_click_id');
  }

  // Get stored click_id
  getClickId(): string | null {
    if (this.clickId) return this.clickId;

    if (typeof window === 'undefined') return null;

    this.clickId = sessionStorage.getItem('bk_click_id');
    return this.clickId;
  }

  // Get tracked link with exit ID via the server-side proxy (the partner token never
  // leaves our origin). Returns null on any failure so callers can fall back to the
  // original network URL.
  async getTrackedLink(targetUrl: string): Promise<{ url: string; exitid?: string } | null> {
    try {
      const response = await authManager.makeAuthenticatedRequest('/api/proxy/get-link', {
        method: 'POST',
        body: JSON.stringify({ url: targetUrl }),
      });

      if (!response.ok) {
        debugWarn('get-link failed with status', response.status);
        return null;
      }

      const res = await response.json().catch(() => null);
      const payload = res?.data ?? res;
      if (!payload || typeof payload !== 'object') return null;

      const pick = (...values: unknown[]) =>
        values.find((v): v is string | number => (typeof v === 'string' && v.trim() !== '') || typeof v === 'number');

      const finalUrl = pick(payload.url, payload.link, payload.redirect_url, payload.exit_url, payload.exit_link);
      const exitId = pick(payload.exitid, payload.exit_id, payload.exitId, payload.exit_link_id, payload.id);

      if (!finalUrl) {
        debugWarn('get-link returned no URL; using original network URL');
        return null;
      }

      debugLog('get-link resolved', { hasExitId: Boolean(exitId) });
      return { url: String(finalUrl), ...(exitId !== undefined ? { exitid: String(exitId) } : {}) };
    } catch (error) {
      debugWarn('get-link error', error instanceof Error ? error.message : 'unknown');
      return null;
    }
  }

  // Set click_id manually (if received from parent/referring site)
  setClickId(clickId: string): void {
    this.clickId = clickId;
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('bk_click_id', clickId);
    }
  }

  // Clear click_id (on logout or session end)
  clearClickId(): void {
    this.clickId = null;
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('bk_click_id');
    }
  }
}

export const clickTracker = new ClickTracker();
