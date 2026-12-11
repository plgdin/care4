import { get, put, head, list, del } from '@vercel/blob';
import { storeOptions, type StoreName } from './http';

export interface StoredJson<T> {
  data: T;
  etag: string;
  uploadedAt?: Date;
}

export async function readJson<T>(
  store: StoreName,
  pathname: string,
  access: 'private' | 'public' = 'private'
): Promise<StoredJson<T> | null> {
  const result = await get(
    pathname,
    storeOptions(store, {
      access,
      useCache: access === 'private' ? false : undefined
    })
  );

  if (!result || result.statusCode !== 200 || !result.stream) return null;

  const text = await new Response(result.stream).text();
  return {
    data: JSON.parse(text) as T,
    etag: result.blob.etag,
    uploadedAt: result.blob.uploadedAt
  };
}

export async function writeJson<T>(
  store: StoreName,
  pathname: string,
  data: T,
  options: { ifMatch?: string; access?: 'private' | 'public'; cacheMaxAge?: number } = {}
) {
  const access = options.access ?? 'private';
  const result = await put(
    pathname,
    `${JSON.stringify(data, null, 2)}\n`,
    storeOptions(store, {
      access,
      contentType: 'application/json',
      allowOverwrite: true,
      cacheControlMaxAge: options.cacheMaxAge ?? 60,
      ...(options.ifMatch ? { ifMatch: options.ifMatch } : {})
    })
  );

  return { etag: result.etag, url: result.url, pathname: result.pathname };
}

export async function headBlob(store: StoreName, pathname: string) {
  try {
    return await head(pathname, storeOptions(store));
  } catch {
    return null;
  }
}

export async function listBlobs(
  store: StoreName,
  options: { prefix?: string; limit?: number; cursor?: string } = {}
) {
  return list(
    storeOptions(store, {
      ...(options.prefix ? { prefix: options.prefix } : {}),
      ...(options.limit ? { limit: options.limit } : {}),
      ...(options.cursor ? { cursor: options.cursor } : {})
    })
  );
}

export async function deleteBlobs(
  store: StoreName,
  pathnames: string | string[],
  options: { ifMatch?: string } = {}
) {
  return del(
    pathnames,
    storeOptions(store, {
      ...(options.ifMatch ? { ifMatch: options.ifMatch } : {})
    })
  );
}

export async function listJsonBlobs<T>(
  store: StoreName,
  prefix: string,
  access: 'private' | 'public' = 'private'
): Promise<Array<{ pathname: string; etag: string; data: T; uploadedAt?: Date }>> {
  const { blobs } = await listBlobs(store, { prefix, limit: 1000 });
  const rows = await Promise.all(
    blobs.map(async blob => {
      try {
        const stored = await readJson<T>(store, blob.pathname, access);
        if (!stored) return null;
        return {
          pathname: blob.pathname,
          etag: stored.etag,
          data: stored.data,
          uploadedAt: stored.uploadedAt ?? blob.uploadedAt
        };
      } catch {
        return null;
      }
    })
  );

  return rows.filter((row): row is NonNullable<typeof row> => row !== null);
}
