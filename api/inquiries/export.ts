import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../../server/lib/auth';
import { inquiriesToCsv, listInquiries } from '../../server/lib/inquiries';
import { methodNotAllowed } from '../../server/lib/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return methodNotAllowed(res, ['GET']);
  if (!requireAuth(req, res)) return;

  const rows = await listInquiries();
  const csv = inquiriesToCsv(rows);

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="care4-inquiries-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return res.status(200).send(csv);
}
