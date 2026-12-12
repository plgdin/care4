import type { VercelRequest, VercelResponse } from '@vercel/node';
import { login, setSessionCookies } from '../../server/lib/auth';
import {
  bodyObject,
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../../server/lib/http';

export const config = { api: { bodyParser: { sizeLimit: '16kb' } } };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;

  const body = bodyObject(req);
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!email || !password) return fail(res, 400, 'Email and password are required');

  const result = await login(email, password);
  if (!result.ok) {
    return fail(res, result.status, result.message);
  }

  setSessionCookies(res, result.accessToken, result.refreshToken);
  return sendJson(res, 200, { ok: true });
}
