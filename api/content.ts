import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../server/lib/auth';
import {
  getDraftContent,
  getPublishState,
  saveDraft,
  discardDraft
} from '../server/lib/content';
import {
  bodyObject,
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../server/lib/http';
import type { ContentData } from '../src/data/contentTypes';

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!(await requireAuth(req, res))) return;

    const stored = await getDraftContent();
    const publishState = await getPublishState();

    return sendJson(res, 200, {
      content: stored.content,
      etag: stored.etag,
      savedAt: stored.savedAt,
      source: stored.source,
      publishState
    });
  }

  if (req.method === 'PUT') {
    if (!requireSameOrigin(req, res)) return;
    if (!(await requireAuth(req, res))) return;

    const body = bodyObject(req);
    const content = body?.content as ContentData | undefined;
    const ifMatch = typeof body?.ifMatch === 'string' ? body.ifMatch : undefined;

    if (!content) return fail(res, 400, 'Missing content payload');

    const serialized = JSON.stringify(content);
    if (serialized.length > 3_000_000) {
      return fail(res, 413, 'Content payload is too large');
    }

    try {
      const result = await saveDraft(content, ifMatch);
      if (!result.ok) {
        return sendJson(res, result.conflict ? 409 : 400, {
          error: result.conflict
            ? 'This draft changed in another tab'
            : 'Content validation failed',
          details: result.errors,
          conflict: Boolean(result.conflict)
        });
      }

      return sendJson(res, 200, {
        ok: true,
        etag: result.etag,
        savedAt: result.savedAt,
        updatedAt: result.content.updatedAt
      });
    } catch (error) {
      console.error('Draft save failed', error);
      return fail(res, 500, 'Could not save the draft');
    }
  }

  if (req.method === 'DELETE') {
    if (!requireSameOrigin(req, res)) return;
    if (!(await requireAuth(req, res))) return;

    try {
      await discardDraft();
      return sendJson(res, 200, { ok: true });
    } catch (error) {
      console.error('Discard draft failed', error);
      return fail(res, 500, 'Could not discard the draft');
    }
  }

  return methodNotAllowed(res, ['GET', 'PUT', 'DELETE']);
}
