import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from '@/lib/tokenSession';

// Partner API base. Derived from PARTNER_TOKEN_URL first so the token and the data
// calls always hit the same environment (a UAT token is rejected by PROD with
// "Partner has no API permissions configured"). PARTNER_BASE_URL is accepted as an alias.
const derivedFromTokenUrl = (process.env.PARTNER_TOKEN_URL || '').trim().replace(/\/token\/?$/, '');
const PARTNER_BASE_URL = (
  derivedFromTokenUrl ||
  process.env.PARTNER_API_BASE_URL ||
  process.env.PARTNER_BASE_URL ||
  'https://platform.bankkaro.com/partner'
).trim().replace(/\/$/, '');
// Public BankKaro API that serves cg-eligiblity (no auth upstream). Production host
// confirmed by the backend team: bk-prod-external. Do not use bk-api (incomplete card set).
const BK_ELIGIBILITY_BASE_URL =
  process.env.BK_ELIGIBILITY_BASE_URL || 'https://bk-prod-external.bankkaro.com/sp/api';
// Optional override for the bank carousel bundle. Defaults to the partner API's
// GET cardgenius/init-bundle.
const BK_INIT_BUNDLE_URL = process.env.BK_INIT_BUNDLE_URL || '';

// Fallback for /cardgenius/cards/{alias} when the partner by-alias route is unavailable:
// a short-lived server-side copy of the card list. The browser still receives one card.
const CARD_LIST_TTL_MS = 5 * 60 * 1000;

declare global {
  // eslint-disable-next-line no-var
  var partnerCardListCache: { cards: any[]; fetchedAt: number } | undefined;
}

type Ctx = { segments: string[]; search: string; token: string; request: NextRequest };
type Handler = (ctx: Ctx) => Promise<NextResponse>;

const ALIAS_RE = /^[a-z0-9][a-z0-9-]{0,127}$/i;

const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

async function readUpstream(response: Response): Promise<NextResponse> {
  const rawText = await response.text();
  let data: unknown;
  try { data = JSON.parse(rawText); } catch { data = { status: 'error', message: 'Invalid upstream response' }; }
  return json(data, response.status);
}

async function forwardToPartner(ctx: Ctx, method: 'GET' | 'POST', path: string, body?: string) {
  const targetUrl = `${PARTNER_BASE_URL}/${path}${ctx.search ? `?${ctx.search}` : ''}`;
  const response = await fetch(targetUrl, {
    method,
    headers: { 'Content-Type': 'application/json', 'partner-token': ctx.token },
    body,
    cache: 'no-store',
  });
  return readUpstream(response);
}

async function readJsonBody(request: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

async function getCardList(token: string): Promise<any[] | { status: number }> {
  const cached = global.partnerCardListCache;
  if (cached && Date.now() - cached.fetchedAt < CARD_LIST_TTL_MS) return cached.cards;

  const response = await fetch(`${PARTNER_BASE_URL}/cardgenius/cards`, {
    headers: { 'Content-Type': 'application/json', 'partner-token': token },
    cache: 'no-store',
  });
  if (!response.ok) return { status: response.status };

  const data = await response.json().catch(() => null);
  if (data?.status !== 'success' || !Array.isArray(data.data)) return { status: 502 };

  global.partnerCardListCache = { cards: data.data, fetchedAt: Date.now() };
  return data.data;
}

// ── Route handlers ────────────────────────────────────────────────────

const cardList: Handler = (ctx) => forwardToPartner(ctx, 'GET', 'cardgenius/cards');

// Response shape matches the partner API: data is an array with the one card, or [] if none.
const cardByAlias: Handler = async (ctx) => {
  const alias = ctx.segments[2];
  if (!ALIAS_RE.test(alias)) return json({ status: 'error', message: 'Invalid card alias' }, 400);

  const upstream = await forwardToPartner(ctx, 'GET', `cardgenius/cards/${alias}`);
  if (upstream.ok) return upstream;

  const cards = await getCardList(ctx.token);
  if (!Array.isArray(cards)) return json({ status: 'error', message: 'Failed to load cards' }, cards.status);

  const card = cards.find((c) => (c?.seo_card_alias || c?.card_alias) === alias);
  return json({ status: 'success', message: '', data: card ? [card] : [] });
};

const initBundle: Handler = async (ctx) => {
  if (!BK_INIT_BUNDLE_URL) return forwardToPartner(ctx, 'GET', 'cardgenius/init-bundle');
  const response = await fetch(BK_INIT_BUNDLE_URL, {
    headers: { 'Content-Type': 'application/json', 'partner-token': ctx.token },
    cache: 'no-store',
  });
  return readUpstream(response);
};

const calculate: Handler = async (ctx) =>
  forwardToPartner(ctx, 'POST', 'cardgenius/calculate', await ctx.request.text());

const eligibility: Handler = async (ctx) => {
  const body = await readJsonBody(ctx.request);
  const pincode = String(body?.pincode ?? '');
  const rawIncome = body?.inhandIncome;
  const inhandIncome = typeof rawIncome === 'string' ? rawIncome.replace(/[,\s]/g, '') : rawIncome;
  const empStatus = body?.empStatus;

  if (
    !/^\d{6}$/.test(pincode) ||
    !(typeof inhandIncome === 'string' || typeof inhandIncome === 'number') ||
    !/^\d+(\.\d+)?$/.test(String(inhandIncome)) ||
    (empStatus !== 'salaried' && empStatus !== 'self_employed')
  ) {
    return json({ status: 'error', message: 'Invalid eligibility payload' }, 400);
  }

  const response = await fetch(`${BK_ELIGIBILITY_BASE_URL}/cg-eligiblity`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pincode, inhandIncome, empStatus }),
    cache: 'no-store',
  });
  return readUpstream(response);
};

const getLink: Handler = async (ctx) => {
  const body = await readJsonBody(ctx.request);
  const url = body?.url;
  let valid = false;
  if (typeof url === 'string') {
    try { valid = new URL(url).protocol === 'https:'; } catch { /* invalid */ }
  }
  if (!valid) return json({ status: 'error', message: 'Invalid url' }, 400);

  return forwardToPartner(ctx, 'POST', 'get-link', JSON.stringify({ url }));
};

// Allowlist: anything not matched here is rejected with 403.
function resolveRoute(method: string, segments: string[]): Handler | null {
  const path = segments.join('/');
  if (method === 'GET') {
    if (path === 'cardgenius/cards') return cardList;
    if (path === 'cardgenius/init-bundle') return initBundle;
    if (segments.length === 3 && segments[0] === 'cardgenius' && segments[1] === 'cards') return cardByAlias;
  }
  if (method === 'POST') {
    if (path === 'cardgenius/calculate') return calculate;
    if (path === 'cg-eligiblity') return eligibility;
    if (path === 'get-link') return getLink;
  }
  return null;
}

async function proxyRequest(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params;

  const handler = resolveRoute(request.method, path);
  if (!handler) return json({ error: 'Forbidden' }, 403);

  const token = request.headers.get('partner-token');
  if (!token || !verifySession(request.cookies.get(SESSION_COOKIE)?.value, token)) {
    return json({ error: 'Unauthorized' }, 401);
  }

  try {
    return await handler({
      segments: path,
      search: request.nextUrl.searchParams.toString(),
      token,
      request,
    });
  } catch (error) {
    console.error(`[proxy] ${request.method} ${path.join('/')} failed:`, error instanceof Error ? error.message : 'unknown');
    return json({ error: 'Proxy error' }, 502);
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
