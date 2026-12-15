import type { User } from '@supabase/supabase-js';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fail } from './http';
import { createSupabaseAdmin, createSupabaseAnon, isSupabaseConfigured } from './supabase';

export const SESSION_COOKIE = 'care4_cms_session';
export const REFRESH_COOKIE = 'care4_cms_refresh';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface AdminSession {
  user: User;
  accessToken: string;
}

export function isAdminUser(
  user: Pick<User, 'email' | 'app_metadata'> | null | undefined
): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === 'admin') return true;
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  if (configuredEmail && user.email?.trim().toLowerCase() === configuredEmail) return true;
  return false;
}

export function parseCookies(req: VercelRequest): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};

  return Object.fromEntries(
    header.split(';').flatMap(part => {
      const index = part.indexOf('=');
      if (index === -1) return [];
      const key = part.slice(0, index).trim();
      const raw = part.slice(index + 1).trim();
      try {
        return [[key, decodeURIComponent(raw)]];
      } catch {
        return [[key, raw]];
      }
    })
  );
}

function cookieSecurityFlag(): string {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL === '1' ? '; Secure' : '';
}

export function setSessionCookies(
  res: VercelResponse,
  accessToken: string,
  refreshToken?: string
) {
  const secure = cookieSecurityFlag();
  const cookies = [
    `${SESSION_COOKIE}=${encodeURIComponent(accessToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`
  ];
  if (refreshToken) {
    cookies.push(
      `${REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_MAX_AGE_SECONDS}${secure}`
    );
  }
  res.setHeader('Set-Cookie', cookies);
}

export function clearSessionCookies(res: VercelResponse) {
  const secure = cookieSecurityFlag();
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`,
    `${REFRESH_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`
  ]);
}

export async function currentSession(
  req: VercelRequest,
  res?: VercelResponse
): Promise<AdminSession | null> {
  if (!isSupabaseConfigured()) return null;

  const cookies = parseCookies(req);
  const accessToken = cookies[SESSION_COOKIE];
  const refreshToken = cookies[REFRESH_COOKIE];
  if (!accessToken && !refreshToken) return null;

  if (accessToken) {
    try {
      const admin = createSupabaseAdmin();
      const { data, error } = await admin.auth.getUser(accessToken);
      if (!error && data.user && isAdminUser(data.user)) {
        return { user: data.user, accessToken };
      }
    } catch {
      // Fall through to refresh token if present.
    }
  }

  if (refreshToken) {
    try {
      const anon = createSupabaseAnon();
      const { data, error } = await anon.auth.refreshSession({ refresh_token: refreshToken });
      if (!error && data.session && data.user && isAdminUser(data.user)) {
        if (res) {
          setSessionCookies(res, data.session.access_token, data.session.refresh_token);
        }
        return { user: data.user, accessToken: data.session.access_token };
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function requireAuth(
  req: VercelRequest,
  res: VercelResponse
): Promise<AdminSession | null> {
  const session = await currentSession(req, res);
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
  | { ok: true; accessToken: string; refreshToken: string; user: User }
  | { ok: false; status: number; message: string }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      status: 503,
      message:
        'Supabase is not configured. Add SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY.'
    };
  }

  const anon = createSupabaseAnon();
  const { data, error } = await anon.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (error || !data.session || !data.user) {
    await new Promise(resolve => setTimeout(resolve, 250));
    return { ok: false, status: 401, message: 'Incorrect email or password' };
  }

  if (!isAdminUser(data.user)) {
    return { ok: false, status: 403, message: 'This account does not have CMS admin access' };
  }

  return {
    ok: true,
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    user: data.user
  };
}

export async function changePassword(
  session: AdminSession,
  currentPassword: string,
  newPassword: string
): Promise<
  | { ok: true; accessToken?: string; refreshToken?: string }
  | { ok: false; message: string }
> {
  if (!isSupabaseConfigured()) {
    return { ok: false, message: 'Supabase is not configured' };
  }

  const email = session.user.email;
  if (!email) {
    return { ok: false, message: 'Admin account does not have an email address' };
  }

  const anon = createSupabaseAnon();
  const verify = await anon.auth.signInWithPassword({
    email,
    password: currentPassword
  });
  if (verify.error || !verify.data.user) {
    return { ok: false, message: 'Current password is incorrect' };
  }

  const admin = createSupabaseAdmin();
  const updated = await admin.auth.admin.updateUserById(session.user.id, {
    password: newPassword
  });
  if (updated.error) {
    return { ok: false, message: updated.error.message || 'Could not update password' };
  }

  const refreshed = await anon.auth.signInWithPassword({ email, password: newPassword });
  return {
    ok: true,
    accessToken: refreshed.data.session?.access_token,
    refreshToken: refreshed.data.session?.refresh_token
  };
}
