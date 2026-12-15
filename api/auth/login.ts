import type { VercelRequest, VercelResponse } from '@vercel/node';
import { login, setSessionCookies } from '../../server/lib/auth';
import {
  bodyObject,
  clientIp,
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../../server/lib/http';
import { createRateLimiter } from '../../server/lib/rateLimit';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 15
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;

  const body = bodyObject(req);
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || !password) return fail(res, 400, 'Email and password are required');

  const rateKey = `${clientIp(req)}:${email.toLowerCase()}`;
  if (loginLimiter.isLimited(rateKey)) {
    return fail(res, 429, 'Too many sign-in attempts. Please wait and try again.');
  }

  const result = await login(email, password);
  if (!result.ok) {
    return fail(res, result.status, result.message);
  }

  setSessionCookies(res, result.accessToken, result.refreshToken);
  return sendJson(res, 200, { ok: true });
}
