import { randomUUID } from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { requireAuth } from '../../server/lib/auth';
import {
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson
} from '../../server/lib/http';
import {
  MAX_PDF_BYTES,
  MAX_UPLOAD_BYTES,
  detectImage,
  slugifyFilename
} from '../../server/lib/media';
import {
  createSupabaseAdmin,
  isSupabaseConfigured,
  mediaBucketName
} from '../../server/lib/supabase';

export const config = { api: { bodyParser: false } };

function readRawBody(req: VercelRequest, limit: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > limit) {
        reject(Object.assign(new Error('Payload too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return methodNotAllowed(res, ['POST']);
  if (!requireSameOrigin(req, res)) return;
  if (!(await requireAuth(req, res))) return;
  if (!isSupabaseConfigured()) {
    return fail(res, 503, 'Supabase storage is not configured.');
  }

  try {
    const supabase = createSupabaseAdmin();
    const bucket = mediaBucketName();

    if (req.query.kind === 'pdf') {
      const raw = await readRawBody(req, 16 * 1024);
      let body: Record<string, unknown> | null = null;
      try {
        body = JSON.parse(raw.toString('utf8')) as Record<string, unknown>;
      } catch {
        return fail(res, 400, 'Invalid JSON body');
      }

      const filename = typeof body?.filename === 'string' ? body.filename.trim() : '';
      const contentType = typeof body?.contentType === 'string' ? body.contentType : '';
      const size = typeof body?.size === 'number' ? body.size : 0;

      if (!filename || !filename.toLowerCase().endsWith('.pdf') || contentType !== 'application/pdf') {
        return fail(res, 415, 'Only PDF files are allowed for product catalogues.');
      }
      if (size <= 0 || size > MAX_PDF_BYTES) {
        return fail(res, 413, 'PDF must be between 1 byte and 50 MB.');
      }

      const slug = slugifyFilename(filename);
      const pathname = `brochures/${slug}-${randomUUID().slice(0, 8)}.pdf`;
      const { data, error } = await supabase.storage.from(bucket).createSignedUploadUrl(pathname);
      if (error || !data) {
        return fail(res, 500, `Could not prepare PDF upload: ${error?.message ?? 'unknown error'}`);
      }

      const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(pathname);
      return sendJson(res, 200, {
        signedUrl: data.signedUrl,
        publicUrl: publicData.publicUrl,
        pathname
      });
    }

    const buffer = await readRawBody(req, MAX_UPLOAD_BYTES);
    if (buffer.length === 0) return fail(res, 400, 'Empty upload');
    if (buffer.length > MAX_UPLOAD_BYTES) return fail(res, 413, 'File is larger than 4 MB');

    const kind = detectImage(buffer);
    if (!kind) {
      return fail(
        res,
        415,
        'Unsupported image. Upload a JPG, PNG, WebP, AVIF or HEIC file (SVG is not allowed).'
      );
    }

    const filename =
      typeof req.query.filename === 'string' ? req.query.filename : `upload.${kind.extension}`;
    const slug = slugifyFilename(filename);
    const pathname = `media/${slug}-${randomUUID().slice(0, 8)}.${kind.extension}`;

    const { error } = await supabase.storage.from(bucket).upload(pathname, buffer, {
      contentType: kind.contentType,
      cacheControl: '31536000',
      upsert: false
    });

    if (error) {
      return fail(res, 500, `Upload failed: ${error.message}`);
    }

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(pathname);

    return sendJson(res, 200, {
      url: publicData.publicUrl,
      pathname,
      optimized: kind.extension === 'webp' && req.query.optimized === '1',
      size: buffer.length
    });
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode ?? 500;
    console.error('Media upload failed', error);
    return fail(res, status, status === 413 ? 'File is too large' : 'Upload failed');
  }
}
