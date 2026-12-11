import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual
} from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readJson, writeJson } from './blob';
import { fail, storeIdFor } from './http';

export const AUTH_PATH = 'cms/auth.json';
export const SESSION_COOKIE = 'care4_cms_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
const DEFAULT_ADMIN_EMAIL = 'admin@care4.com';

/**
 * The single admin login. The email is configuration (ADMIN_EMAIL), while the
 * password hash lives in the private Blob store.
 */
export function adminEmail(): string {
  const value = process.env.ADMIN_EMAIL;
  return (value && value.trim() ? value.trim() : DEFAULT_ADMIN_EMAIL).toLowerCase();
}

export interface AuthRecord {
  salt: string;
  hash: string;
  version: number;
  failedAttempts: number;
  lockedUntil: number | null;
  updatedAt: string;
}

export interface SessionPayload {
  v: number;
  exp: number;
  n: string;
}

function sessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (!process.env.VERCEL) return 'care4-local-development-session-secret';
  return null;
}

export function hashPassword(password: string, salt?: string) {
  const actualSalt = salt ?? randomBytes(16).toString('hex');
  const hash = scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash };
}

export function verifyHash(password: string, record: Pick<AuthRecord, 'salt' | 'hash'>) {
  const expected = Buffer.from(record.hash, 'hex');
  const actual = scryptSync(password, record.salt, 64);
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export async function readAuthRecord() {
  return readJson<AuthRecord>('cms', AUTH_PATH);
}

export async function writeAuthRecord(record: AuthRecord, etag?: string) {
  const next = { ...record, updatedAt: new Date().toISOString() };
  const result = await writeJson('cms', AUTH_PATH, next, {
    ...(etag ? { ifMatch: etag } : {})
  });
  return { record: next, etag: result.etag };
}

export async function ensureAuthRecord(): Promise<AuthRecord | null> {
  const existing = await readAuthRecord();
  if (existing) return existing.data;

  const bootstrap = process.env.ADMIN_PASSWORD;
  if (!bootstrap) return null;

  const { salt, hash } = hashPassword(bootstrap);
  const record: AuthRecord = {
    salt,
    hash,
    version: 1,
    failedAttempts: 0,
    lockedUntil: null,
    updatedAt: new Date().toISOString()
  };
  await writeAuthRecord(record);
  return record;
}

function sign(payload: string, secret: string) {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function createSessionToken(version: number): string | null {
  const secret = sessionSecret();
  if (!secret) return null;

  const payload: SessionPayload = {
    v: version,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
    n: randomBytes(12).toString('base64url')
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encoded}.${sign(encoded, secret)}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const secret = sessionSecret();
  if (!secret) return null;

  const [encoded, signature] = token.split('.');
  if (!encoded || !signature) return null;

  const expected = Buffer.from(sign(encoded, secret));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;

  try {
    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(req: VercelRequest): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};

  return Object.fromEntries(
    header.split(';').flatMap(part => {
      const index = part.indexOf('=');
      if (index === -1) return [];
      return [[part.slice(0, index).trim(), decodeURIComponent(part.slice(index + 1).trim())]];
    })
  );
}

export function setSessionCookie(res: VercelResponse, token: string) {
  const secure = process.env.NODE_ENV === 'production';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${
      secure ? '; Secure' : ''
    }`
  );
}

export function clearSessionCookie(res: VercelResponse) {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

export function currentSession(req: VercelRequest): SessionPayload | null {
  return verifySessionToken(parseCookies(req)[SESSION_COOKIE]);
}

export function requireAuth(req: VercelRequest, res: VercelResponse): SessionPayload | null {
  const session = currentSession(req);
  if (!session) {
    fail(res, 401, 'Sign in to continue');
    return null;
  }
  return session;
}

export async function login(
  email: string,
  password: string
): Promise<
  | { ok: true; token: string; version: number }
  | { ok: false; status: number; message: string; retryAfter?: number }
> {
  if (!storeIdFor('cms')) {
    return {
      ok: false,
      status: 503,
      message: 'CMS storage is not configured. Add the CMS Blob store environment variables.'
    };
  }

  const stored = await readAuthRecord();
  const record = stored?.data ?? (await ensureAuthRecord());

  if (!record) {
    return {
      ok: false,
      status: 503,
      message: 'CMS admin is not configured. Set ADMIN_PASSWORD or restore cms/auth.json.'
    };
  }

  if (record.lockedUntil && record.lockedUntil > Date.now()) {
    return {
      ok: false,
      status: 429,
      message: 'Too many failed attempts. Try again later.',
      retryAfter: Math.ceil((record.lockedUntil - Date.now()) / 1000)
    };
  }

  // Always hash so a wrong email costs the same time as a wrong password.
  const passwordOk = verifyHash(password, record);
  const emailOk = email.trim().toLowerCase() === adminEmail();

  if (!emailOk || !passwordOk) {
    const failedAttempts = (record.failedAttempts ?? 0) + 1;
    const lockedUntil = failedAttempts >= MAX_ATTEMPTS ? Date.now() + LOCKOUT_MS : null;
    try {
      await writeAuthRecord(
        {
          ...record,
          failedAttempts: lockedUntil ? 0 : failedAttempts,
          lockedUntil
        },
        stored?.etag
      );
    } catch {
      // A concurrent login may have updated the record; ignore.
    }
    await new Promise(resolve => setTimeout(resolve, 350));
    return { ok: false, status: 401, message: 'Incorrect email or password' };
  }

  if (record.failedAttempts !== 0 || record.lockedUntil) {
    try {
      await writeAuthRecord({ ...record, failedAttempts: 0, lockedUntil: null }, stored?.etag);
    } catch {
      // Non-fatal.
    }
  }

  const token = createSessionToken(record.version ?? 1);
  if (!token) {
    return {
      ok: false,
      status: 503,
      message: 'SESSION_SECRET is not configured (needs at least 16 characters).'
    };
  }

  return { ok: true, token, version: record.version ?? 1 };
}

export async function changePassword(currentPassword: string, newPassword: string) {
  if (!storeIdFor('cms')) {
    return { ok: false as const, message: 'CMS storage is not configured' };
  }

  const stored = await readAuthRecord();
  if (!stored) return { ok: false as const, message: 'Admin account is not configured' };

  if (!verifyHash(currentPassword, stored.data)) {
    return { ok: false as const, message: 'Current password is incorrect' };
  }

  const { salt, hash } = hashPassword(newPassword);
  const next: AuthRecord = {
    ...stored.data,
    salt,
    hash,
    version: (stored.data.version ?? 1) + 1,
    failedAttempts: 0,
    lockedUntil: null,
    updatedAt: new Date().toISOString()
  };
  await writeAuthRecord(next, stored.etag);
  return { ok: true as const, version: next.version };
}
