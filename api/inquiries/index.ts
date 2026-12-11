import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../../server/lib/auth';
import {
  createInquiry,
  inquirySchema,
  listInquiries
} from '../../server/lib/inquiries';
import {
  bodyObject,
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson,
  storeIdFor
} from '../../server/lib/http';

export const config = { api: { bodyParser: { sizeLimit: '1mb' } } };

/* Best-effort in-memory throttle. Vercel Firewall is the durable layer. */
const recentSubmissions = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 6;

function clientIp(req: VercelRequest) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket?.remoteAddress ?? 'unknown';
}

function isThrottled(ip: string) {
  const now = Date.now();
  const recent = (recentSubmissions.get(ip) ?? []).filter(time => now - time < WINDOW_MS);
  if (recent.length >= MAX_SUBMISSIONS) {
    recentSubmissions.set(ip, recent);
    return true;
  }
  recent.push(now);
  recentSubmissions.set(ip, recent);
  return false;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireAuth(req, res)) return;
    if (!storeIdFor('cms')) {
      return fail(res, 503, 'CMS storage is not configured (CMS_BLOB_STORE_ID is missing).');
    }
    const inquiries = await listInquiries();
    return sendJson(res, 200, { inquiries });
  }

  if (req.method === 'POST') {
    if (!requireSameOrigin(req, res)) return;
    if (!storeIdFor('cms')) {
      return fail(res, 503, 'The inquiry inbox is not configured yet.');
    }

    if (isThrottled(clientIp(req))) {
      return fail(res, 429, 'Too many submissions. Please try again later.');
    }

    const body = bodyObject(req);
    if (!body) return fail(res, 400, 'Invalid submission');

    // Honeypot: silently accept without storing so bots get no signal.
    if (typeof body.website === 'string' && body.website.trim() !== '') {
      return sendJson(res, 200, { ok: true, id: null });
    }

    const parsed = inquirySchema.safeParse(body);
    if (!parsed.success) {
      return sendJson(res, 400, {
        error: 'Please check the highlighted fields',
        details: parsed.error.issues.map(issue => ({
          field: issue.path.join('.'),
          message: issue.message
        }))
      });
    }

    try {
      const result = await createInquiry(parsed.data, req.headers['user-agent'] ?? '');
      if (!result.ok) return fail(res, 400, result.message);
      return sendJson(res, 201, { ok: true, id: result.id });
    } catch (error) {
      console.error('Inquiry submission failed', error);
      return fail(res, 500, 'Could not save the inquiry. Please try again.');
    }
  }

  return methodNotAllowed(res, ['GET', 'POST']);
}
