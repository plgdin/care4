import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';

const h = vi.hoisted(() => ({
  store: new Map<string, { body: string; etag: string; uploadedAt: Date }>(),
  counter: 0
}));

vi.mock('@vercel/blob', () => {
  class BlobPreconditionFailedError extends Error {}

  const urlFor = (pathname: string) =>
    `https://store.public.blob.vercel-storage.com/${pathname}`;

  return {
    BlobPreconditionFailedError,
    get: async (pathname: string) => {
      const row = h.store.get(pathname);
      if (!row) return null;
      return {
        statusCode: 200,
        stream: new Response(row.body).body,
        blob: {
          pathname,
          url: urlFor(pathname),
          etag: row.etag,
          uploadedAt: row.uploadedAt,
          size: row.body.length,
          contentType: 'application/json'
        }
      };
    },
    put: async (
      pathname: string,
      body: unknown,
      options: { ifMatch?: string; contentType?: string } = {}
    ) => {
      const existing = h.store.get(pathname);
      if (options.ifMatch && existing?.etag !== options.ifMatch) {
        throw new BlobPreconditionFailedError('Precondition failed');
      }
      h.counter += 1;
      const etag = `etag-${h.counter}`;
      h.store.set(pathname, {
        body: String(body),
        etag,
        uploadedAt: new Date()
      });
      return {
        pathname,
        url: urlFor(pathname),
        etag,
        contentType: options.contentType ?? 'application/json'
      };
    },
    del: async (pathnames: string | string[]) => {
      for (const pathname of Array.isArray(pathnames) ? pathnames : [pathnames]) {
        if (h.store.delete(pathname)) continue;
        const match = [...h.store.keys()].find(key => urlFor(key) === pathname);
        if (match) h.store.delete(match);
      }
    },
    head: async (pathname: string) => {
      const row = h.store.get(pathname);
      if (!row) throw new Error('not found');
      return { pathname, url: urlFor(pathname), etag: row.etag, uploadedAt: row.uploadedAt };
    },
    list: async ({ prefix = '' }: { prefix?: string } = {}) => {
      const blobs = [...h.store.entries()]
        .filter(([pathname]) => pathname.startsWith(prefix))
        .map(([pathname, row]) => ({
          pathname,
          url: urlFor(pathname),
          etag: row.etag,
          uploadedAt: row.uploadedAt,
          size: row.body.length
        }));
      return { blobs, cursor: undefined, hasMore: false };
    },
    putImage: async () => {
      throw new Error('putImage is not exercised in these tests');
    }
  };
});

import { login } from './auth';
import { getDraftContent, publishDraft, saveDraft, seedSnapshot } from './content';
import { storeIdFor } from './http';
import contentHandler from '../../api/content';
import inquiriesHandler from '../../api/inquiries/index';
import loginHandler from '../../api/auth/login';
import meHandler from '../../api/auth/me';
import {
  createInquiry,
  deleteInquiry,
  inquiriesToCsv,
  inquirySchema,
  listInquiries,
  updateInquiryStatus
} from './inquiries';
import type { ContentData } from '../../src/data/contentTypes';

const reset = () => {
  h.store.clear();
  h.counter = 0;
  process.env.CMS_BLOB_STORE_ID = 'cms-store';
  process.env.MEDIA_BLOB_STORE_ID = 'media-store';
  delete process.env.CMS_BLOB_READ_WRITE_TOKEN;
  delete process.env.MEDIA_BLOB_READ_WRITE_TOKEN;
  process.env.ADMIN_PASSWORD = 'initial-admin-password';
  process.env.SESSION_SECRET = 'test-session-secret-with-enough-characters';
  delete process.env.VERCEL_DEPLOY_HOOK_URL;
};

const seed = () => structuredClone(seedSnapshot()) as ContentData;

beforeEach(reset);

describe('storage configuration', () => {
  it('derives a missing store id from a read-write token', () => {
    delete process.env.CMS_BLOB_STORE_ID;
    process.env.CMS_BLOB_READ_WRITE_TOKEN = 'vercel_blob_rw_store123_secret';
    expect(storeIdFor('cms')).toBe('store123');

    process.env.CMS_BLOB_STORE_ID = 'explicit-store';
    expect(storeIdFor('cms')).toBe('explicit-store');
  });
});

describe('admin login against the Blob-backed auth record', () => {
  it('bootstraps from ADMIN_PASSWORD and accepts the right password', async () => {
    const result = await login('initial-admin-password');
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.token.length).toBeGreaterThan(30);
    expect(h.store.has('cms/auth.json')).toBe(true);
  });

  it('rejects a wrong password and locks out after five attempts', async () => {
    const wrong = await login('not-the-password');
    expect(wrong.ok).toBe(false);
    if (!wrong.ok) expect(wrong.status).toBe(401);

    for (let attempt = 0; attempt < 4; attempt += 1) {
      await login('not-the-password');
    }

    const locked = await login('initial-admin-password');
    expect(locked.ok).toBe(false);
    if (!locked.ok) {
      expect(locked.status).toBe(429);
      expect(locked.retryAfter).toBeGreaterThan(0);
    }
  });

  it('refuses to sign in when Blob storage is missing', async () => {
    delete process.env.CMS_BLOB_STORE_ID;
    const result = await login('initial-admin-password');
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.status).toBe(503);
  });
});

describe('draft and publish lifecycle', () => {
  it('saves a draft, publishes it and keeps a backup', async () => {
    const content = seed();
    content.products[0].title = 'Edited product title';

    const saved = await saveDraft(content);
    expect(saved.ok).toBe(true);

    const draft = await getDraftContent();
    expect(draft.source).toBe('draft');
    expect(draft.content.products[0].title).toBe('Edited product title');

    const published = await publishDraft();
    expect(published.ok).toBe(true);
    expect(h.store.has('cms/published.json')).toBe(true);
    expect([...h.store.keys()].some(key => key.startsWith('cms/backups/'))).toBe(true);
    expect(h.store.has('cms/publish-state.json')).toBe(true);
  });

  it('returns a conflict when the draft etag is stale', async () => {
    const content = seed();
    const first = await saveDraft(content);
    expect(first.ok).toBe(true);

    const second = await saveDraft(content, 'stale-etag');
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.conflict).toBe(true);
  });

  it('refuses to publish invalid content', async () => {
    const content = seed();
    const product = content.products.find(item => item.category === 'Crockery')!;
    product.brands = [];
    const saved = await saveDraft(content);
    expect(saved.ok).toBe(false);
  });
});

describe('inquiry inbox storage', () => {
  it('creates, lists, updates and deletes an inquiry', async () => {
    const input = inquirySchema.parse({
      type: 'quote',
      name: 'Asha Menon',
      company: 'Lakeview Resort',
      email: 'asha@example.com',
      phone: '+91 99999 00000',
      industry: 'Hotels & Resorts',
      message: 'Need 200 bath towels.',
      startedAt: Date.now() - 5000
    });

    const created = await createInquiry(input, 'vitest');
    expect(created.ok).toBe(true);

    const rows = await listInquiries();
    expect(rows).toHaveLength(1);
    expect(rows[0].name).toBe('Asha Menon');
    expect(rows[0].status).toBe('new');

    const updated = await updateInquiryStatus(rows[0].pathname, 'archived');
    expect(updated.ok).toBe(true);
    expect((await listInquiries())[0].status).toBe('archived');

    const deleted = await deleteInquiry(rows[0].pathname);
    expect(deleted.ok).toBe(true);
    expect(await listInquiries()).toHaveLength(0);
  });

  it('rejects submissions that arrive implausibly fast', async () => {
    const input = inquirySchema.parse({
      name: 'Bot',
      email: 'bot@example.com',
      startedAt: Date.now()
    });
    const result = await createInquiry(input, 'vitest');
    expect(result.ok).toBe(false);
  });

  it('refuses path traversal in inquiry ids', async () => {
    const result = await deleteInquiry('cms/../../secret.json');
    expect(result.ok).toBe(false);
  });

  it('neutralises spreadsheet formulas in the CSV export', () => {
    const csv = inquiriesToCsv([
      {
        id: 'test',
        createdAt: new Date().toISOString(),
        status: 'new',
        type: 'contact',
        name: '=cmd|calc',
        company: '',
        email: 'person@example.com',
        phone: '',
        industry: '',
        location: '',
        message: '+SUM(1)',
        items: [],
        page: '',
        website: '',
        userAgent: ''
      }
    ]);

    expect(csv).toContain(`"'=cmd|calc"`);
    expect(csv).toContain(`"'+SUM(1)"`);
  });
});

interface MockReqInit {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  query?: Record<string, string>;
}

function mockReq(init: MockReqInit = {}) {
  return {
    method: init.method ?? 'GET',
    headers: { host: 'localhost:3000', ...(init.headers ?? {}) },
    query: init.query ?? {},
    body: init.body,
    socket: { remoteAddress: '127.0.0.1' }
  } as unknown as VercelRequest;
}

function mockRes() {
  const headers: Record<string, string> = {};
  const res = {
    statusCode: 0,
    body: undefined as unknown,
    headers,
    status(code: number) {
      res.statusCode = code;
      return res;
    },
    json(body: unknown) {
      res.body = body;
      return res;
    },
    send(body: unknown) {
      res.body = body;
      return res;
    },
    setHeader(key: string, value: string) {
      headers[key.toLowerCase()] = value;
    }
  };
  return res as unknown as VercelResponse & typeof res;
}

describe('API handlers', () => {
  it('signs in, sets an HttpOnly cookie and authorizes draft reads', async () => {
    const loginRes = mockRes();
    await loginHandler(
      mockReq({ method: 'POST', body: { password: 'initial-admin-password' } }),
      loginRes
    );

    expect(loginRes.statusCode).toBe(200);
    const setCookie = loginRes.headers['set-cookie'];
    expect(setCookie).toContain('care4_cms_session=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).not.toContain('Secure');

    const cookie = setCookie.split(';')[0];

    const meRes = mockRes();
    await meHandler(mockReq({ headers: { cookie } }), meRes);
    expect((meRes.body as { authenticated: boolean }).authenticated).toBe(true);

    const contentRes = mockRes();
    await contentHandler(mockReq({ headers: { cookie } }), contentRes);
    expect(contentRes.statusCode).toBe(200);
    const payload = contentRes.body as { content: ContentData; source: string };
    expect(payload.content.products.length).toBeGreaterThan(0);
    expect(payload.source).toBe('seed');

    const anonRes = mockRes();
    await contentHandler(mockReq(), anonRes);
    expect(anonRes.statusCode).toBe(401);
  });

  it('rejects a wrong password from the API layer', async () => {
    const res = mockRes();
    await loginHandler(mockReq({ method: 'POST', body: { password: 'nope' } }), res);
    expect(res.statusCode).toBe(401);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('stores public inquiries and drops honeypot submissions', async () => {
    const valid = {
      type: 'contact',
      name: 'Dev Test',
      email: 'dev@example.com',
      message: 'Hello from the handler test.',
      startedAt: Date.now() - 5000
    };

    const res = mockRes();
    await inquiriesHandler(
      mockReq({ method: 'POST', body: valid, headers: { 'x-forwarded-for': '10.0.0.1' } }),
      res
    );
    expect(res.statusCode).toBe(201);
    expect(await listInquiries()).toHaveLength(1);

    const botRes = mockRes();
    await inquiriesHandler(
      mockReq({
        method: 'POST',
        body: { ...valid, website: 'https://spam.example' },
        headers: { 'x-forwarded-for': '10.0.0.2' }
      }),
      botRes
    );
    expect(botRes.statusCode).toBe(200);
    expect(await listInquiries()).toHaveLength(1);
  });
});
