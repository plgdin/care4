import type { VercelRequest, VercelResponse } from '@vercel/node';
import { put, putImage } from '@vercel/blob';
import { requireAuth } from '../../server/lib/auth';
import {
  fail,
  methodNotAllowed,
  requireSameOrigin,
  sendJson,
  storeIdFor,
  storeOptions,
  storeTokenFor
} from '../../server/lib/http';
import {
  MAX_UPLOAD_BYTES,
  detectImage,
  slugifyFilename
} from '../../server/lib/media';

export const config = { api: { bodyParser: false } };

function readRawBody(req: VercelRequest): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_UPLOAD_BYTES) {
        reject(Object.assign(new Error('File is larger than 4 MB'), { statusCode: 413 }));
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
  if (!requireAuth(req, res)) return;
  if (!storeIdFor('media')) {
    return fail(res, 503, 'Media storage is not configured (MEDIA_BLOB_STORE_ID is missing).');
  }

  try {
    const buffer = await readRawBody(req);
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

    let blob;
    let optimized = true;
    try {
      // putImage only accepts OIDC credentials, so never pass a read-write
      // token here: the SDK reads VERCEL_OIDC_TOKEN and the explicit storeId.
      blob = await putImage(`media/${slug}.webp`, buffer, {
        access: 'public' as const,
        storeId: storeIdFor('media') as string,
        addRandomSuffix: true,
        optimizeImage: { width: 2000, quality: 82, format: 'webp' as const }
      });
    } catch (error) {
      optimized = false;
      console.warn('putImage failed, storing original instead', error);
      const token = storeTokenFor('media');
      blob = await put(
        `media/${slug}.${kind.extension}`,
        buffer,
        storeOptions('media', {
          access: 'public' as const,
          addRandomSuffix: true,
          contentType: kind.contentType,
          ...(token ? { token } : {})
        })
      );
    }

    return sendJson(res, 200, {
      url: blob.url,
      pathname: blob.pathname,
      optimized,
      size: buffer.length
    });
  } catch (error) {
    const status = (error as { statusCode?: number }).statusCode ?? 500;
    console.error('Media upload failed', error);
    return fail(res, status, status === 413 ? 'File is larger than 4 MB' : 'Upload failed');
  }
}
