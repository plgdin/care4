import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../../server/lib/auth';
import { deleteBlobs, listBlobs } from '../../server/lib/blob';
import { getDraftContent } from '../../server/lib/content';
import {
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson,
  storeIdFor
} from '../../server/lib/http';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!requireAuth(req, res)) return;
    if (!storeIdFor('media')) {
      return fail(res, 503, 'Media storage is not configured (MEDIA_BLOB_STORE_ID is missing).');
    }

    const { blobs, cursor, hasMore } = await listBlobs('media', {
      prefix: 'media/',
      limit: 200
    });

    return sendJson(res, 200, {
      blobs: blobs.map(blob => ({
        pathname: blob.pathname,
        url: blob.url,
        size: blob.size,
        uploadedAt: blob.uploadedAt
      })),
      cursor: cursor ?? null,
      hasMore
    });
  }

  if (req.method === 'DELETE') {
    if (!requireSameOrigin(req, res)) return;
    if (!requireAuth(req, res)) return;
    if (!storeIdFor('media')) {
      return fail(res, 503, 'Media storage is not configured (MEDIA_BLOB_STORE_ID is missing).');
    }

    const url = typeof req.query.url === 'string' ? req.query.url : '';
    if (!url) return fail(res, 400, 'Missing media URL');

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return fail(res, 400, 'Invalid media URL');
    }

    if (!parsed.hostname.endsWith('.public.blob.vercel-storage.com')) {
      return fail(res, 400, 'Refusing to delete a non-media URL');
    }
    if (!parsed.pathname.startsWith('/media/')) {
      return fail(res, 400, 'Refusing to delete outside the media folder');
    }

    const stored = await getDraftContent();
    const usedIn: string[] = [];
    const imageUrl = parsed.toString();
    const content = stored.content;

    for (const product of content.products) {
      if (product.image === imageUrl || product.galleryImages.includes(imageUrl)) {
        usedIn.push(`product: ${product.title}`);
      }
    }
    for (const category of content.categories) {
      if (category.image === imageUrl) usedIn.push(`category: ${category.title}`);
    }
    for (const brand of content.brandRows.flat()) {
      if (brand.logo === imageUrl) usedIn.push(`brand: ${brand.name}`);
    }

    const force = req.query.force === '1';
    if (usedIn.length > 0 && !force) {
      return sendJson(res, 409, {
        error: 'This image is still used in the catalogue.',
        details: usedIn
      });
    }

    await deleteBlobs('media', url);
    return sendJson(res, 200, { ok: true });
  }

  return methodNotAllowed(res, ['GET', 'DELETE']);
}
