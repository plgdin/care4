import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../../server/lib/auth';
import { getDraftContent } from '../../server/lib/content';
import {
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../../server/lib/http';
import {
  createSupabaseAdmin,
  isSupabaseConfigured,
  mediaBucketName,
  supabaseUrl
} from '../../server/lib/supabase';

const ALLOWED_PREFIXES = new Set(['media', 'brochures']);

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    if (!(await requireAuth(req, res))) return;
    if (!isSupabaseConfigured()) {
      return fail(res, 503, 'Supabase storage is not configured.');
    }

    const requested = typeof req.query.prefix === 'string' ? req.query.prefix : 'media';
    const folder = ALLOWED_PREFIXES.has(requested) ? requested : 'media';

    const supabase = createSupabaseAdmin();
    const bucket = mediaBucketName();
    const pageSize = 200;
    const allItems: Array<{
      name: string;
      id?: string | null;
      metadata?: Record<string, unknown> | null;
      created_at?: string | null;
      updated_at?: string | null;
    }> = [];

    for (let offset = 0; ; offset += pageSize) {
      const { data, error } = await supabase.storage.from(bucket).list(folder, {
        limit: pageSize,
        offset,
        sortBy: { column: 'created_at', order: 'desc' }
      });

      if (error) {
        return fail(res, 500, `Could not list media: ${error.message}`);
      }

      const batch = data ?? [];
      allItems.push(...batch);
      if (batch.length < pageSize) break;
    }

    const files = allItems.filter(
      item => item.name && item.name !== '.emptyFolderPlaceholder' && Boolean(item.id || item.metadata)
    );
    const blobs = files.map(item => {
      const pathname = `${folder}/${item.name}`;
      const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(pathname);
      const size =
        item.metadata && typeof item.metadata.size === 'number' ? item.metadata.size : 0;
      return {
        pathname,
        url: publicData.publicUrl,
        size,
        uploadedAt: item.created_at ?? item.updated_at ?? new Date().toISOString()
      };
    });

    return sendJson(res, 200, {
      blobs,
      cursor: null,
      hasMore: false
    });
  }

  if (req.method === 'DELETE') {
    if (!requireSameOrigin(req, res)) return;
    if (!(await requireAuth(req, res))) return;
    if (!isSupabaseConfigured()) {
      return fail(res, 503, 'Supabase storage is not configured.');
    }

    const url = typeof req.query.url === 'string' ? req.query.url : '';
    if (!url) return fail(res, 400, 'Missing media URL');

    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      return fail(res, 400, 'Invalid media URL');
    }

    const baseUrl = supabaseUrl();
    const bucket = mediaBucketName();
    const prefix = `/storage/v1/object/public/${bucket}/`;
    if (!baseUrl || parsed.origin !== new URL(baseUrl).origin) {
      return fail(res, 400, 'Refusing to delete a non-media URL');
    }
    if (!parsed.pathname.startsWith(`${prefix}media/`) && !parsed.pathname.startsWith(`${prefix}brochures/`)) {
      return fail(res, 400, 'Refusing to delete outside media or brochures folders');
    }

    const objectPath = decodeURIComponent(parsed.pathname.slice(prefix.length));
    const stored = await getDraftContent();
    const usedIn: string[] = [];
    const imageUrl = parsed.toString();
    const content = stored.content;

    for (const product of content.products) {
      if (
        product.image === imageUrl ||
        product.galleryImages.includes(imageUrl) ||
        product.brochure === imageUrl
      ) {
        usedIn.push(`product: ${product.title}`);
      }
    }
    for (const category of content.categories) {
      if (category.image === imageUrl) usedIn.push(`category: ${category.title}`);
    }
    for (const brand of content.brandRows.flat()) {
      if (brand.logo === imageUrl) usedIn.push(`brand: ${brand.name}`);
    }
    for (const [brand, brochureUrl] of Object.entries(content.brandBrochures)) {
      if (brochureUrl === imageUrl) usedIn.push(`brand catalogue: ${brand}`);
    }

    const force = req.query.force === '1';
    if (usedIn.length > 0 && !force) {
      return sendJson(res, 409, {
        error: 'This file is still used in the catalogue.',
        details: usedIn
      });
    }

    const supabase = createSupabaseAdmin();
    const { error } = await supabase.storage.from(bucket).remove([objectPath]);
    if (error) {
      return fail(res, 500, `Could not delete media: ${error.message}`);
    }

    return sendJson(res, 200, { ok: true });
  }

  return methodNotAllowed(res, ['GET', 'DELETE']);
}
