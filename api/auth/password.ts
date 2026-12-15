import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  changePassword,
  requireAuth,
  setSessionCookies
} from '../../server/lib/auth';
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

const passwordLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;

  const session = await requireAuth(req, res);
  if (!session) return;

  if (passwordLimiter.isLimited(`${clientIp(req)}:${session.user.id}`)) {
    return fail(res, 429, 'Too many password update attempts. Please try again later.');
  }

  const body = bodyObject(req);
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';

  if (!currentPassword || !newPassword) {
    return fail(res, 400, 'Current and new passwords are required');
  }
  if (newPassword.length < 10) {
    return fail(res, 400, 'New password must be at least 10 characters');
  }
  if (newPassword === currentPassword) {
    return fail(res, 400, 'New password must be different');
  }

  const result = await changePassword(session, currentPassword, newPassword);
  if (!result.ok) return fail(res, 400, result.message);

  if (result.accessToken) {
    setSessionCookies(res, result.accessToken, result.refreshToken);
  }

  return sendJson(res, 200, { ok: true });
}
