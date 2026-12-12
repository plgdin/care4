import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../server/lib/auth';
import { publishDraft } from '../server/lib/content';
import {
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../server/lib/http';

export const config = { api: { bodyParser: false } };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;
  if (!(await requireAuth(req, res))) return;

  try {
    const result = await publishDraft();
    if (!result.ok) {
      return sendJson(res, 400, { error: 'Publish failed', details: result.errors });
    }
    return sendJson(res, 200, result.result);
  } catch (error) {
    console.error('Publish failed', error);
    return fail(res, 500, 'Publish failed. No changes were taken live.');
  }
}
