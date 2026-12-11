import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../../server/lib/auth';
import {
  deleteInquiry,
  updateInquiryStatus,
  type InquiryStatus
} from '../../server/lib/inquiries';
import {
  bodyObject,
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../../server/lib/http';

const STATUSES: InquiryStatus[] = ['new', 'read', 'archived'];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!requireSameOrigin(req, res)) return;
  if (!requireAuth(req, res)) return;

  if (req.method === 'PATCH') {
    const body = bodyObject(req);
    const pathname = typeof body?.pathname === 'string' ? body.pathname : '';
    const status = typeof body?.status === 'string' ? body.status : '';

    if (!pathname) return fail(res, 400, 'Missing inquiry id');
    if (!STATUSES.includes(status as InquiryStatus)) {
      return fail(res, 400, 'Invalid status');
    }

    const result = await updateInquiryStatus(pathname, status as InquiryStatus);
    if (!result.ok) return fail(res, 400, result.message);
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'DELETE') {
    const pathname = typeof req.query.pathname === 'string' ? req.query.pathname : '';
    if (!pathname) return fail(res, 400, 'Missing inquiry id');

    const result = await deleteInquiry(pathname);
    if (!result.ok) return fail(res, 400, result.message);
    return sendJson(res, 200, { ok: true });
  }

  return methodNotAllowed(res, ['PATCH', 'DELETE']);
}
