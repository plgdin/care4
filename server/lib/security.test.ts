import type { VercelRequest } from '@vercel/node';
import { describe, expect, it } from 'vitest';
import seedContent from '../../data/content.seed.json';
import type { ContentData } from '../../src/data/contentTypes';
import { findAssetReferences, isSafeAssetUrl, validateContent } from './content';
import { isSameOrigin } from './http';
import { createRateLimiter } from './rateLimit';

describe('security hardening checks', () => {
  it('allows safe http(s) and root-relative asset URLs while blocking script/data URIs', () => {
    expect(isSafeAssetUrl('/images/hero.webp')).toBe(true);
    expect(isSafeAssetUrl('https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/a.webp')).toBe(true);
    expect(isSafeAssetUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeAssetUrl('DATA:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeAssetUrl('//evil.example/a.js')).toBe(false);

    const cloned = structuredClone(seedContent) as ContentData;
    cloned.products[0].brochure = 'javascript:alert(document.cookie)';
    const res = validateContent(cloned);
    expect(res.ok).toBe(false);
  });

  it('rejects cross-origin requests on Origin or Referer fallback', () => {
    const reqCrossOrigin = {
      headers: { host: 'care4associates.com', origin: 'https://evil.example' }
    } as unknown as VercelRequest;
    expect(isSameOrigin(reqCrossOrigin)).toBe(false);

    const reqCrossReferer = {
      headers: { host: 'care4associates.com', referer: 'https://evil.example/form' }
    } as unknown as VercelRequest;
    expect(isSameOrigin(reqCrossReferer)).toBe(false);

    const reqSameHost = {
      headers: { host: 'care4associates.com', origin: 'https://care4associates.com' }
    } as unknown as VercelRequest;
    expect(isSameOrigin(reqSameHost)).toBe(true);
  });

  it('matches referenced media URLs even if stored values include query strings', () => {
    const cloned = structuredClone(seedContent) as ContentData;
    const canonical = 'https://padcjnjhdyfhveodiqtq.supabase.co/storage/v1/object/public/care4-media/media/test.webp';
    cloned.products[0].image = `${canonical}?v=2`;
    expect(findAssetReferences(cloned, canonical, '[live]')).toContain(
      `[live] product: ${cloned.products[0].title}`
    );
  });

  it('enforces sliding-window request limits per key', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    expect(limiter.isLimited('ip1')).toBe(false);
    expect(limiter.isLimited('ip1')).toBe(false);
    expect(limiter.isLimited('ip1')).toBe(true);
    expect(limiter.isLimited('ip2')).toBe(false);
  });
});

