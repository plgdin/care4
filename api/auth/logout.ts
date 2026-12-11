import type { VercelRequest, VercelResponse } from '@vercel/node';
import { clearSessionCookie } from '../../server/lib/auth';
import { methodNotAllowed, requireSameOrigin, sendJson } from '../../server/lib/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;

  clearSessionCookie(res);
  return sendJson(res, 200, { ok: true });
}
