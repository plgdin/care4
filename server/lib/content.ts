import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import seedContent from '../../data/content.seed.json';
import type { ContentData } from '../../src/data/contentTypes';
import { createSupabaseAdmin, isSupabaseConfigured } from './supabase';

export const DRAFT_KEY = 'draft';
export const PUBLISHED_KEY = 'published';
export const PUBLISH_STATE_KEY = 'publish_state';

export function isSafeAssetUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const safeAssetUrlSchema = (max = 1000) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine(isSafeAssetUrl, 'Must be a valid http(s) URL or root-relative path');

const highlightSchema = z.object({
  label: z.string().trim().min(1).max(120),
  value: z.string().trim().min(1).max(2000)
});

const lineupSchema = z.object({
  spoons: z.array(z.string().trim().min(1).max(120)).max(100),
  forks: z.array(z.string().trim().min(1).max(120)).max(100),
  knives: z.array(z.string().trim().min(1).max(120)).max(100)
});

const detailSchema = z.object({
  tagline: z.string().trim().max(300).default(''),
  writeup: z.array(z.string().trim().min(1).max(3000)).max(30).default([]),
  lineup: lineupSchema.optional(),
  portfolio: z.array(z.string().trim().min(1).max(120)).max(200).optional()
});

const productSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9][a-z0-9-]*$/, 'Product id must be a lowercase slug'),
  title: z.string().trim().min(1).max(200),
  subtitle: z.string().trim().max(300).default(''),
  details: z.string().trim().max(4000).default(''),
  image: safeAssetUrlSchema(),
  category: z.string().trim().min(1).max(120),
  brands: z.array(z.string().trim().min(1).max(120)).max(10).default([]),
  industries: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  factors: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  detail: detailSchema.nullable().default(null),
  galleryImages: z.array(safeAssetUrlSchema()).max(20).default([]),
  specs: z.array(highlightSchema).max(60).default([]),
  brochure: z
    .string()
    .trim()
    .max(1000)
    .refine(val => val === '' || isSafeAssetUrl(val), 'Must be a valid http(s) URL or root-relative path')
    .nullable()
    .default(null),
  hidden: z.boolean().default(false),
  order: z.number().int().min(0).max(100000).default(0)
});

const categorySchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9][a-z0-9-]*$/, 'Category id must be a lowercase slug'),
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(400).default(''),
  image: safeAssetUrlSchema(),
  catalogLabel: z.string().trim().min(1).max(120),
  order: z.number().int().min(0).max(10000).default(0)
});

const brandSchema = z.object({
  name: z.string().trim().min(1).max(120),
  logo: safeAssetUrlSchema(),
  scale: z.number().min(0.2).max(3).optional()
});

export const contentSchema = z.object({
  version: z.number().int().min(1).default(1),
  updatedAt: z.string().trim().min(1),
  categories: z.array(categorySchema).min(1).max(60),
  brandRows: z.array(z.array(brandSchema).max(60)).max(30),
  brandBrochures: z.record(z.string(), safeAssetUrlSchema()).default({}),
  products: z.array(productSchema).max(5000)
});

const FORBIDDEN_BRANDS = ['inscape', 'pinnacle'];
const UNBRANDED_CATEGORY_IDS = new Set(['linen', 'guest-amenities', 'kitchen-equipments']);

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  content?: ContentData;
}

export function validateContent(input: unknown): ValidationResult {
  const parsed = contentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(issue => `${issue.path.join('.') || 'content'}: ${issue.message}`)
    };
  }

  const content = parsed.data as ContentData;
  const errors: string[] = [];

  const categoryIds = new Set<string>();
  const catalogLabels = new Set<string>();
  for (const category of content.categories) {
    if (categoryIds.has(category.id)) errors.push(`Duplicate category id: ${category.id}`);
    if (catalogLabels.has(category.catalogLabel)) {
      errors.push(`Duplicate category catalog label: ${category.catalogLabel}`);
    }
    categoryIds.add(category.id);
    catalogLabels.add(category.catalogLabel);
  }

  const productIds = new Set<string>();
  const unbrandedLabels = new Set(
    content.categories
      .filter(category => UNBRANDED_CATEGORY_IDS.has(category.id))
      .map(category => category.catalogLabel)
  );

  for (const product of content.products) {
    if (productIds.has(product.id)) errors.push(`Duplicate product id: ${product.id}`);
    productIds.add(product.id);

    if (!catalogLabels.has(product.category)) {
      errors.push(`Product ${product.id} uses unknown category "${product.category}"`);
    }

    if (unbrandedLabels.has(product.category) && product.brands.length > 0) {
      errors.push(`Product ${product.id} must not carry a brand`);
    }
    if (!unbrandedLabels.has(product.category) && product.brands.length !== 1) {
      errors.push(`Product ${product.id} must carry exactly one brand`);
    }

    const haystack = [
      product.id,
      product.title,
      product.subtitle,
      product.details,
      product.detail?.tagline ?? '',
      ...(product.detail?.writeup ?? []),
      ...product.brands
    ]
      .join(' ')
      .toLowerCase();

    for (const forbidden of FORBIDDEN_BRANDS) {
      if (haystack.includes(forbidden)) {
        errors.push(`Product ${product.id} mentions a removed brand ("${forbidden}")`);
      }
    }
  }

  const brandNames = content.brandRows.flat().map(brand => brand.name);
  if (new Set(brandNames).size !== brandNames.length) {
    errors.push('A brand appears more than once in the brand rows');
  }

  return { ok: errors.length === 0, errors, content };
}

export function normalizeContent(content: ContentData): ContentData {
  return {
    ...content,
    version: content.version || 1,
    updatedAt: new Date().toISOString(),
    categories: [...content.categories]
      .map(category => ({ ...category }))
      .sort((a, b) => a.order - b.order)
      .map((category, index) => ({ ...category, order: index })),
    products: [...content.products]
      .map(product => ({
        ...product,
        galleryImages: product.galleryImages.length > 0 ? product.galleryImages : [product.image],
        // Half-typed spec rows should never block autosave.
        specs: product.specs.filter(spec => spec.label.trim() && spec.value.trim())
      }))
      .sort((a, b) => a.order - b.order)
      .map((product, index) => ({ ...product, order: index }))
  };
}

const seed = seedContent as unknown as ContentData;

export interface StoredContent {
  content: ContentData;
  etag: string | null;
  savedAt: string | null;
  source: 'draft' | 'published' | 'seed';
}

interface ContentEnvelope {
  content: ContentData;
  updatedAt?: string;
  publishedAt?: string;
}

interface DocumentRow<T> {
  key: string;
  data: T;
  etag: string;
  updated_at: string;
}

async function readDocument<T>(key: string): Promise<DocumentRow<T> | null> {
  const supabase = createSupabaseAdmin();
  const { data, error } = await supabase
    .from('cms_documents')
    .select('key, data, etag, updated_at')
    .eq('key', key)
    .maybeSingle();

  if (error) {
    throw new Error(`Supabase read failed (${key}): ${error.message}`);
  }
  return (data as DocumentRow<T> | null) ?? null;
}

async function upsertDocument<T>(key: string, data: T, updatedAt = new Date().toISOString()) {
  const supabase = createSupabaseAdmin();
  const etag = randomUUID();
  const { data: row, error } = await supabase
    .from('cms_documents')
    .upsert({ key, data, etag, updated_at: updatedAt }, { onConflict: 'key' })
    .select('etag')
    .single();

  if (error || !row) {
    throw new Error(`Supabase write failed (${key}): ${error?.message ?? 'unknown error'}`);
  }
  return { etag: (row as { etag: string }).etag };
}

export async function getDraftContent(): Promise<StoredContent> {
  if (!isSupabaseConfigured()) {
    return { content: seed, etag: null, savedAt: null, source: 'seed' };
  }

  try {
    const draft = await readDocument<ContentEnvelope>(DRAFT_KEY);
    if (draft?.data?.content) {
      return {
        content: draft.data.content,
        etag: draft.etag,
        savedAt: draft.data.updatedAt ?? draft.updated_at ?? null,
        source: 'draft'
      };
    }

    const published = await readDocument<ContentEnvelope>(PUBLISHED_KEY);
    if (published?.data?.content) {
      return {
        content: published.data.content,
        etag: null,
        savedAt: published.data.publishedAt ?? published.updated_at ?? null,
        source: 'published'
      };
    }
  } catch (error) {
    console.warn('Falling back to seed content:', error);
  }

  return { content: seed, etag: null, savedAt: null, source: 'seed' };
}

export async function getPublishedContent(): Promise<ContentData | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const published = await readDocument<ContentEnvelope>(PUBLISHED_KEY);
    return published?.data?.content ?? null;
  } catch {
    return null;
  }
}

export function findAssetReferences(
  content: ContentData,
  canonicalUrl: string,
  prefix?: string
): string[] {
  const stripQuery = (raw: string): string => {
    try {
      const parsed = new URL(raw, 'https://care4associates.com');
      return `${parsed.origin}${parsed.pathname}`;
    } catch {
      return raw.split('?')[0].split('#')[0];
    }
  };
  const tag = (label: string) => (prefix ? `${prefix} ${label}` : label);
  const refs: string[] = [];

  for (const product of content.products) {
    if (
      stripQuery(product.image) === canonicalUrl ||
      product.galleryImages.some(img => stripQuery(img) === canonicalUrl) ||
      (product.brochure ? stripQuery(product.brochure) === canonicalUrl : false)
    ) {
      refs.push(tag(`product: ${product.title}`));
    }
  }
  for (const category of content.categories) {
    if (stripQuery(category.image) === canonicalUrl) refs.push(tag(`category: ${category.title}`));
  }
  for (const brand of content.brandRows.flat()) {
    if (stripQuery(brand.logo) === canonicalUrl) refs.push(tag(`brand: ${brand.name}`));
  }
  for (const [brand, brochureUrl] of Object.entries(content.brandBrochures)) {
    if (stripQuery(brochureUrl) === canonicalUrl) refs.push(tag(`brand catalogue: ${brand}`));
  }
  return refs;
}

export async function saveDraft(content: ContentData, ifMatch?: string) {
  if (!isSupabaseConfigured()) {
    return {
      ok: false as const,
      errors: ['Supabase is not configured.']
    };
  }

  const normalized = normalizeContent(content);
  const validation = validateContent(normalized);
  if (!validation.ok) {
    return { ok: false as const, errors: validation.errors };
  }

  const envelope: ContentEnvelope = { content: normalized, updatedAt: normalized.updatedAt };

  if (ifMatch) {
    const supabase = createSupabaseAdmin();
    const nextEtag = randomUUID();
    const { data, error } = await supabase
      .from('cms_documents')
      .update({ data: envelope, etag: nextEtag, updated_at: normalized.updatedAt })
      .eq('key', DRAFT_KEY)
      .eq('etag', ifMatch)
      .select('etag')
      .maybeSingle();

    if (error) {
      throw new Error(`Draft save failed: ${error.message}`);
    }
    if (!data) {
      return {
        ok: false as const,
        conflict: true,
        errors: ['This draft was changed in another tab. Reload before saving.']
      };
    }

    return {
      ok: true as const,
      etag: (data as { etag: string }).etag,
      savedAt: normalized.updatedAt,
      content: normalized
    };
  }

  const result = await upsertDocument(DRAFT_KEY, envelope, normalized.updatedAt);
  return {
    ok: true as const,
    etag: result.etag,
    savedAt: normalized.updatedAt,
    content: normalized
  };
}

export interface PublishResult {
  publishedAt: string;
  deployTriggered: boolean;
  deployJobId: string | null;
  message: string;
}

export async function publishDraft(): Promise<
  | { ok: true; result: PublishResult }
  | { ok: false; errors: string[] }
> {
  if (!isSupabaseConfigured()) {
    return {
      ok: false,
      errors: ['Supabase is not configured.']
    };
  }

  const draft = await readDocument<ContentEnvelope>(DRAFT_KEY);
  if (!draft || !draft.data?.content) {
    return { ok: false, errors: ['There is no draft to publish.'] };
  }

  const validation = validateContent(draft.data.content);
  if (!validation.ok || !validation.content) {
    return { ok: false, errors: validation.errors };
  }

  const publishedAt = new Date().toISOString();
  const normalized = normalizeContent(validation.content);
  const envelope = { content: normalized, publishedAt };

  await upsertDocument(PUBLISHED_KEY, envelope, publishedAt);

  const supabase = createSupabaseAdmin();
  const backupId = publishedAt.replace(/[:.]/g, '-');
  const { error: backupError } = await supabase
    .from('cms_backups')
    .upsert({ id: backupId, data: envelope, created_at: publishedAt }, { onConflict: 'id' });
  if (backupError) {
    console.warn('Backup snapshot insert failed', backupError);
  }

  // Best-effort backup retention: keep the 20 newest snapshots.
  try {
    const { data: backups } = await supabase
      .from('cms_backups')
      .select('id, created_at')
      .order('created_at', { ascending: false });

    const stale = (backups ?? []).slice(20).map(row => (row as { id: string }).id);
    if (stale.length > 0) {
      await supabase.from('cms_backups').delete().in('id', stale);
    }
  } catch (error) {
    console.warn('Backup cleanup failed', error);
  }

  let deployTriggered = false;
  let deployJobId: string | null = null;
  let message = 'Content published.';

  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (hook) {
    try {
      const response = await fetch(hook, { method: 'POST' });
      const body = await response.json().catch(() => null);
      deployTriggered = response.ok;
      deployJobId =
        (body && (body.job?.id || body.id || body.deploymentId)) ?? null;
      message = response.ok
        ? 'Content published. Vercel deployment triggered.'
        : `Content published, but the deploy hook returned ${response.status}. Redeploy manually.`;
    } catch (error) {
      message = `Content published, but the deploy hook could not be reached: ${
        error instanceof Error ? error.message : 'unknown error'
      }`;
    }
  } else {
    message =
      'Content published. VERCEL_DEPLOY_HOOK_URL is not set, so the live site was not rebuilt.';
  }

  await upsertDocument(
    PUBLISH_STATE_KEY,
    { publishedAt, deployTriggered, deployJobId, message },
    publishedAt
  );

  return { ok: true, result: { publishedAt, deployTriggered, deployJobId, message } };
}

export async function discardDraft() {
  if (!isSupabaseConfigured()) return;
  const supabase = createSupabaseAdmin();
  const { error } = await supabase.from('cms_documents').delete().eq('key', DRAFT_KEY);
  if (error) {
    throw new Error(`Could not discard draft: ${error.message}`);
  }
}

export async function getPublishState() {
  if (!isSupabaseConfigured()) return null;
  try {
    const state = await readDocument<{
      publishedAt?: string;
      deployTriggered?: boolean;
      deployJobId?: string | null;
      message?: string;
    }>(PUBLISH_STATE_KEY);
    return state?.data ?? null;
  } catch {
    return null;
  }
}

export function seedSnapshot(): ContentData {
  return seed;
}
