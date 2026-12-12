import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const DEFAULT_MEDIA_BUCKET = 'care4-media';

export function supabaseUrl(): string | null {
  const value = process.env.SUPABASE_URL?.trim();
  return value ? value.replace(/\/+$/, '') : null;
}

export function supabaseAnonKey(): string | null {
  const value = process.env.SUPABASE_ANON_KEY?.trim();
  return value ? value : null;
}

export function supabaseServiceKey(): string | null {
  const value = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return value ? value : null;
}

export function mediaBucketName(): string {
  const value = process.env.SUPABASE_MEDIA_BUCKET?.trim();
  return value || DEFAULT_MEDIA_BUCKET;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl() && supabaseAnonKey() && supabaseServiceKey());
}

const CLIENT_OPTIONS = {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
} as const;

let cachedAdmin: { key: string; client: SupabaseClient } | null = null;
let cachedAnon: { key: string; client: SupabaseClient } | null = null;

export function createSupabaseAdmin(): SupabaseClient {
  const url = supabaseUrl();
  const key = supabaseServiceKey();
  if (!url || !key) {
    throw new Error('Supabase is not configured: missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  }
  const cacheKey = `${url}|${key}`;
  if (!cachedAdmin || cachedAdmin.key !== cacheKey) {
    cachedAdmin = { key: cacheKey, client: createClient(url, key, CLIENT_OPTIONS) };
  }
  return cachedAdmin.client;
}

export function createSupabaseAnon(): SupabaseClient {
  const url = supabaseUrl();
  const key = supabaseAnonKey();
  if (!url || !key) {
    throw new Error('Supabase is not configured: missing SUPABASE_URL or SUPABASE_ANON_KEY');
  }
  const cacheKey = `${url}|${key}`;
  if (!cachedAnon || cachedAnon.key !== cacheKey) {
    cachedAnon = { key: cacheKey, client: createClient(url, key, CLIENT_OPTIONS) };
  }
  return cachedAnon.client;
}

export async function isStorageReady(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  try {
    const supabase = createSupabaseAdmin();
    const [docs, backups, bucket] = await Promise.all([
      supabase.from('cms_documents').select('key').limit(1),
      supabase.from('cms_backups').select('id').limit(1),
      supabase.storage.getBucket(mediaBucketName())
    ]);
    return !docs.error && !backups.error && !bucket.error && Boolean(bucket.data);
  } catch {
    return false;
  }
}
