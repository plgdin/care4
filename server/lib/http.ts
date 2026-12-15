import type { VercelRequest, VercelResponse } from '@vercel/node';

export function noStore(res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
}

export function sendJson(res: VercelResponse, status: number, body: unknown) {
  noStore(res);
  res.status(status).json(body);
}

export function fail(res: VercelResponse, status: number, message: string, extra?: unknown) {
  sendJson(res, status, { error: message, ...(extra ? { details: extra } : {}) });
}

export function methodNotAllowed(res: VercelResponse, allowed: string[]) {
  res.setHeader('Allow', allowed.join(', '));
  fail(res, 405, 'Method not allowed');
}

export function clientIp(req: VercelRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress ?? 'unknown';
}

/**
 * Rejects state-changing requests coming from another origin. Cookies are
 * SameSite=Lax, and this checks Origin (or Referer when Origin is absent).
 */
export function isSameOrigin(req: VercelRequest): boolean {
  const host = req.headers.host ?? req.headers['x-forwarded-host'];
  const expectedHost = Array.isArray(host) ? host[0] : host;

  const origin = req.headers.origin;
  if (origin) {
    if (!expectedHost) return false;
    try {
      return new URL(origin).host === String(expectedHost);
    } catch {
      return false;
    }
  }

  const referer = req.headers.referer;
  if (referer) {
    if (!expectedHost) return false;
    try {
      return new URL(referer).host === String(expectedHost);
    } catch {
      return false;
    }
  }

  return true;
}

export function requireSameOrigin(req: VercelRequest, res: VercelResponse): boolean {
  if (!isSameOrigin(req)) {
    fail(res, 403, 'Cross-origin request rejected');
    return false;
  }
  return true;
}

export function bodyObject(req: VercelRequest): Record<string, unknown> | null {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  return body as Record<string, unknown>;
}
