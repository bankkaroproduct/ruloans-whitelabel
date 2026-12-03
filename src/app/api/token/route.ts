import { NextRequest, NextResponse } from 'next/server';
import { SESSION_COOKIE, createSession } from '@/lib/tokenSession';

// NOTE: This rate limiter is in-memory and per server instance.
// For production, replace with a shared store such as:
//   - Vercel Edge Rate Limiting (via middleware)
//   - Upstash Redis rate limiting (@upstash/ratelimit)
//   - nginx / CDN-level rate limiting
// The current Map-based implementation resets on every server restart
// and does not work across multiple server instances.
declare global {
    // eslint-disable-next-line no-var
    var rateLimitMap: Map<string, number[]> | undefined;
    // eslint-disable-next-line no-var
    var partnerTokenCache: { token: string; expiresAt: number } | undefined;
}

const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 10;
// Refresh the upstream token this long before it actually expires.
const UPSTREAM_REFRESH_MARGIN_MS = 5 * 60 * 1000;

const ALLOWED_ORIGINS = [
    process.env.NEXT_PUBLIC_APP_URL,
    'https://ruloans-whitelabel.vercel.app',
]
    .filter(Boolean)
    .map((o) => (o as string).trim().replace(/\/$/, ''));

function isRateLimited(ip: string): boolean {
    const now = Date.now();
    if (!global.rateLimitMap) global.rateLimitMap = new Map();

    const recent = (global.rateLimitMap.get(ip) || []).filter(
        (t) => now - t < RATE_LIMIT_WINDOW_MS
    );
    if (recent.length >= RATE_LIMIT_MAX_REQUESTS) return true;

    global.rateLimitMap.set(ip, [...recent, now]);
    return false;
}

async function getUpstreamToken(): Promise<{ token: string; expiresAt: number } | { error: number }> {
    const cached = global.partnerTokenCache;
    if (cached && cached.expiresAt - UPSTREAM_REFRESH_MARGIN_MS > Date.now()) return cached;

    const apiKey = process.env.PARTNER_API_KEY;
    const tokenUrl = process.env.PARTNER_TOKEN_URL || 'https://platform.bankkaro.com/partner/token';
    if (!apiKey) {
        console.error('PARTNER_API_KEY is not defined in environment variables');
        return { error: 500 };
    }

    const apiResponse = await fetch(tokenUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 'x-api-key': apiKey.trim() }),
        cache: 'no-store',
    });

    if (!apiResponse.ok) {
        // Log the status only; never forward or log partner error bodies
        console.error('Token proxy: partner returned', apiResponse.status);
        return { error: apiResponse.status };
    }

    const data = await apiResponse.json();
    const token = data?.data?.jwttoken;
    const expiresAt = new Date(data?.data?.expiresAt).getTime();
    if (data?.status !== 'success' || !token || !Number.isFinite(expiresAt)) {
        console.error('Token proxy: unexpected token response shape');
        return { error: 502 };
    }

    global.partnerTokenCache = { token, expiresAt };
    return global.partnerTokenCache;
}

export async function POST(request: NextRequest) {
    // --- IP-based rate limiting (runs first so spoofed-origin floods are counted too) ---
    const ip =
        request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
        request.headers.get('x-real-ip') ||
        'unknown';

    if (isRateLimited(ip)) {
        return NextResponse.json(
            { error: 'Too many requests. Please try again later.' },
            { status: 429, headers: { 'Retry-After': String(RATE_LIMIT_WINDOW_MS / 1000) } }
        );
    }

    // --- CSRF origin check (production only) ---
    if (process.env.NODE_ENV === 'production') {
        const origin = request.headers.get('origin');
        const referer = request.headers.get('referer');
        const requestOrigin = origin ?? (referer ? (() => { try { return new URL(referer).origin; } catch { return null; } })() : null);

        if (!requestOrigin || !ALLOWED_ORIGINS.some(o => requestOrigin === o)) {
            return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
        }
    }

    try {
        const upstream = await getUpstreamToken();
        if ('error' in upstream) {
            return NextResponse.json(
                { status: 'error', message: upstream.error === 500 ? 'Server configuration error' : 'Failed to fetch auth token' },
                { status: upstream.error }
            );
        }

        // Short-lived session: the client caches the token until this expiresAt,
        // and the proxy rejects it after that (see src/lib/tokenSession.ts).
        const session = createSession(upstream.token);
        const expiresAt = Math.min(session.expiresAt, upstream.expiresAt);

        const response = NextResponse.json(
            { status: 'success', data: { jwttoken: upstream.token, expiresAt: new Date(expiresAt).toISOString() } },
            { headers: { 'Cache-Control': 'no-store' } }
        );
        response.cookies.set(SESSION_COOKIE, session.value, {
            httpOnly: true,
            sameSite: 'strict',
            secure: process.env.NODE_ENV === 'production',
            path: '/api',
            expires: new Date(expiresAt),
        });
        return response;
    } catch (error) {
        console.error('Token proxy error:', error instanceof Error ? error.message : 'unknown');
        return NextResponse.json(
            { status: 'error', message: 'Internal server error' },
            { status: 500 }
        );
    }
}
