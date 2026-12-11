import type { VercelRequest, VercelResponse } from '@vercel/node';

export const CMS_STORE_ENV = 'CMS_BLOB_STORE_ID';
export const MEDIA_STORE_ENV = 'MEDIA_BLOB_STORE_ID';

export type StoreName = 'cms' | 'media';

/** Read-write tokens look like `vercel_blob_rw_<storeId>_<secret>`. */
function storeIdFromToken(token: string | null): string | null {
  if (!token || !token.startsWith('vercel_blob_rw_')) return null;
  const [, , , storeId] = token.split('_');
  return storeId ? storeId : null;
}

export function storeIdFor(store: StoreName): string | null {
  const value = store === 'cms' ? process.env.CMS_BLOB_STORE_ID : process.env.MEDIA_BLOB_STORE_ID;
  if (value && value.trim()) return value.trim();
  // Tokens identify their own store, so a token alone is enough to start.
  return storeIdFromToken(storeTokenFor(store));
}

export function storeTokenFor(store: StoreName): string | null {
  const value =
    store === 'cms'
      ? process.env.CMS_BLOB_READ_WRITE_TOKEN
      : process.env.MEDIA_BLOB_READ_WRITE_TOKEN;
  return value && value.trim() ? value.trim() : null;
}

export function storeOptions<T extends Record<string, unknown>>(
  store: StoreName,
  extra?: T
): { storeId: string; token?: string } & T {
  const storeId = storeIdFor(store);
  if (!storeId) {
    throw new Error(
      `Storage is not configured: missing ${store === 'cms' ? CMS_STORE_ENV : MEDIA_STORE_ENV}`
    );
  }
  const token = storeTokenFor(store);
  return {
    storeId,
    ...(token ? { token } : {}),
    ...(extra ?? ({} as T))
  } as { storeId: string; token?: string } & T;
}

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

/**
 * Rejects state-changing requests coming from another origin. Cookies are
 * SameSite=Lax, and this adds a second layer for deployed environments.
 */
export function isSameOrigin(req: VercelRequest): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;

  const host = req.headers['x-forwarded-host'] ?? req.headers.host;
  if (!host) return false;

  try {
    return new URL(origin).host === String(host);
  } catch {
    return false;
  }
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
