/**
 * Redirect Handler Utility
 * Manages secure redirects to bank partner websites with interstitial page
 */

import { toast } from 'sonner';
import { brandConfig } from '@/config/brand.config';
import { clickTracker } from '@/services/clickTracker';
import { debugLog, debugWarn } from '@/lib/debug';

/** Matches any unfilled template placeholder like {click_id} or {user_id} */
const PLACEHOLDER_RE = /\{[^}]+\}/;

const ALLOWED_DOMAINS = [
  'track.techtrack.in',
  'bankkaro.com',
  'platform.bankkaro.com',
  'sbicard.com',
  'hdfcbank.com',
  'axisbank.com',
  'idfcfirstbank.com',
  'icicibank.com',
  'kotak.com',
  'rblbank.com',
  'yesbank.in',
  'indusind.com',
  'hsbc.co.in',
  'americanexpress.com',
  'aubank.in',
  'federalbank.co.in',
  'cashkaro.com',
  'go2joy.in',
  'tectrack.in',
  'techtrack.in',
];

const REDIRECT_ANALYTICS_ENABLED = (process.env.NEXT_PUBLIC_ENABLE_REDIRECT_ANALYTICS || '').toString().toLowerCase() === 'true';

/** Page or section that triggered the apply. Sent as `source` on /redirect and redirect_to_url. */
export type ApplySource =
  | 'listing'
  | 'detail'
  | 'scg_results'
  | 'scg_detail'
  | 'ccg_results'
  | 'bmc_results'
  | 'compare_panel'
  | 'popular_cards'
  | 'eligibility_modal';

export interface RedirectParams {
  networkUrl?: string;
  bankName: string;
  bankLogo?: string;
  cardName: string;
  cardId?: string | number;
  alias?: string;
  source?: ApplySource;
  exitId?: string;
}

/**
 * Opens the redirect interstitial page in a new tab
 * @param params - Redirect parameters including bank and card details
 * @returns Window object of the newly opened tab, or null if blocked
 */
export const openRedirectInterstitial = (params: RedirectParams): Window | null => {
  const { bankName, bankLogo, cardName, cardId, alias, source, exitId } = params;
  const normalizedNetworkUrl = (() => {
    if (!params.networkUrl) return '';
    // Clean placeholder params ({click_id}, {user_id}, etc.) before validation
    const cleaned = cleanUrl(params.networkUrl);
    if (!cleaned) return '';

    // Reject URLs with an obviously empty campaign_id (e.g. campaign_id=&…)
    if (/[?&]campaign_id=(&|$)/.test(cleaned)) {
      debugWarn('Redirect handler: network URL has empty campaign_id — skipping');
      return '';
    }

    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol !== 'https:' && !parsed.hostname.includes('localhost')) {
        debugWarn('Redirect handler: network URL must be HTTPS or localhost');
        return '';
      }
      return parsed.toString();
    } catch {
      debugWarn('Redirect handler: invalid network URL provided');
      return '';
    }
  })();

  // Domain check on API-supplied networkUrls.
  if (normalizedNetworkUrl && !isAllowedDomain(normalizedNetworkUrl)) {
    console.error('Redirect handler: network URL host is not allowlisted — blocked');
    return null;
  }

  const destinationUrl = normalizedNetworkUrl;

  // Build query parameters for the interstitial page
  const queryParams = new URLSearchParams({
    url: destinationUrl,
    bank: bankName,
    card: cardName,
  });

  if (bankLogo) {
    queryParams.append('logo', bankLogo);
  }

  if (cardId) {
    queryParams.append('cardId', String(cardId));
  }

  if (alias) {
    queryParams.append('alias', alias);
  }

  if (source) {
    queryParams.append('source', source);
  }

  if (exitId) {
    queryParams.append('exitId', exitId);
  }

  // Build the interstitial URL
  const interstitialUrl = `/redirect?${queryParams.toString()}`;

  // Track the click event
  trackRedirectClick({
    cardId,
    cardName,
    bankName,
    targetUrl: destinationUrl || '',
  });

  // Open in new tab - NEVER modify the current page
  try {
    // 'noopener' prevents the new tab from accessing window.opener (stops tabnapping attacks).
    // We intentionally do NOT add 'noreferrer' here because noreferrer implies noopener AND
    // forces window.open to return null even for same-origin URLs, which breaks popup-blocked
    // detection and causes a false "Unable to open" error toast on every click.
    const newWindow = window.open(interstitialUrl, '_blank', 'noopener');

    // Check if popup was blocked
    if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
      debugWarn('Redirect handler: popup blocked');
      // DO NOT redirect current page - just log and return null
      // The current page stays intact, user can try again or check popup settings
      return null;
    }

    return newWindow;
  } catch (error) {
    console.error('Redirect handler: Failed to open window', error);
    // DO NOT modify current page even on error
    return null;
  }
};

/**
 * Track redirect click events for analytics
 */
const trackRedirectClick = (data: {
  cardId?: string | number;
  cardName: string;
  bankName: string;
  targetUrl: string;
}) => {
  if (!REDIRECT_ANALYTICS_ENABLED) {
    return;
  }

  try {
    // Get click_id if available
    const clickId = clickTracker.getClickId();

    // Use sendBeacon for reliable tracking even if page unloads
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/redirect-click', JSON.stringify({
        event: 'apply_click',
        ...data,
        ...(clickId ? { click_id: clickId } : {}),
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
      }));
    }

    debugLog('Redirect click tracked:', data.cardName);
  } catch {
    debugWarn('Failed to track redirect click');
  }
};

/**
 * Extract bank name from card data
 */
export const extractBankName = (card: any): string => {
  // banks can be an object {name} or an array [{name}]
  const banks = card?.banks;
  const bankFromBanks = Array.isArray(banks) ? banks[0]?.name : banks?.name;
  return bankFromBanks ||
    card?.bank_name ||
    card?.bankName ||
    card?.name?.split(' ')[0] || // First word of card name as fallback
    'Bank';
};

/**
 * Extract bank logo from card data
 */
export const extractBankLogo = (card: any): string | undefined => {
  const banks = card?.banks;
  const logoFromBanks = Array.isArray(banks) ? banks[0]?.logo : banks?.logo;
  return logoFromBanks ||
    card?.bank_logo ||
    card?.bankLogo ||
    undefined;
};

/**
 * Validate that a URL belongs to an explicitly allowed domain (or subdomain thereof).
 * Must be HTTPS. Subdomains of allowed domains are permitted (e.g. platform.bankkaro.com).
 */
export const isAllowedDomain = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    return ALLOWED_DOMAINS.some(
      domain =>
        parsed.hostname === domain ||
        parsed.hostname.endsWith('.' + domain)
    );
  } catch {
    return false;
  }
};

const cleanUrl = (rawUrl: string): string => {
  try {
    // Get partner name from brand config
    const partnerName = brandConfig.name?.toLowerCase() || 'bankkaro';

    // Get click_id if available
    const clickId = clickTracker.getClickId() || '';

    // Replace known placeholders with actual values
    let url = rawUrl.trim()
      .replace('{user_id}', partnerName)  // e.g. 'tide'
      .replace('{click_id}', clickId);    // insert actual click_id

    // Remove any remaining unfilled placeholders
    const parsed = new URL(url);
    const params = new URLSearchParams();
    parsed.searchParams.forEach((value, key) => {
      if (!value.includes('{') && !value.includes('}')) {
        params.append(key, value);
      }
    });
    parsed.search = params.toString();
    return parsed.toString();
  } catch {
    return rawUrl.trim();
  }
};

/**
 * Convenience helper to open card application flows from raw card objects.
 * Every caller must say where the apply came from via `options.source`.
 */
export const redirectToCardApplication = async (
  card: any,
  options: Partial<Omit<RedirectParams, 'exitId'>> & { source: ApplySource }
): Promise<boolean> => {
  const rawUrl =
    options.networkUrl ??
    card?.network_url ??
    card?.cg_network_url ??
    card?.ck_store_url ??
    card?.network_url_2 ??
    card?.card_apply_link ??
    '';

  const url = cleanUrl(rawUrl);

  if (
    !url ||
    url.trim() === '' ||
    url === 'null' ||
    url === 'undefined'
  ) {
    toast.error('Application link is not available for this card. Please check back later.');
    return false;
  }

  const alias = options.alias ?? card?.seo_card_alias ?? card?.card_alias ?? card?.alias;

  // Import here to avoid circular dependency
  const { getTrackedLink, trackRedirectToUrl } = await import('@/services/journeyTrack');

  // Get tracked link with exit ID. Any failure falls back to the original network URL.
  let finalUrl = url;
  let exitId: string | undefined;
  try {
    const trackedLinkData = await getTrackedLink(url);
    if (trackedLinkData && isAllowedDomain(trackedLinkData.url)) {
      finalUrl = trackedLinkData.url;
      exitId = trackedLinkData.exitid;
      // Send redirect event with exit ID
      await trackRedirectToUrl(exitId, alias, options.source);
    }
  } catch {
    debugWarn('Tracked link lookup failed; using original network URL');
  }

  const windowRef = openRedirectInterstitial({
    networkUrl: finalUrl,
    bankName: options.bankName ?? extractBankName(card),
    bankLogo: options.bankLogo ?? extractBankLogo(card),
    cardName: options.cardName ?? card?.name ?? card?.card_name ?? 'Credit Card',
    cardId: options.cardId ?? card?.id,
    alias,
    source: options.source,
    exitId,
  });

  return Boolean(windowRef);
};
