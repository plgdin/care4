import { Readable } from 'node:stream';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { VercelRequest, VercelResponse } from '@vercel/node';

type Row = Record<string, unknown>;

const h = vi.hoisted(() => ({
  tables: {
    cms_documents: new Map<string, Row>(),
    cms_backups: new Map<string, Row>()
  },
  users: new Map<
    string,
    { id: string; email: string; password: string; app_metadata: Record<string, unknown> }
  >(),
  tokens: new Map<string, string>(),
  bucketReady: true,
  sentEmails: [] as Array<Record<string, unknown>>
}));

vi.mock('nodemailer', () => ({
  default: {
    createTransport: () => ({
      sendMail: async (msg: Record<string, unknown>) => {
        h.sentEmails.push(msg);
        return { messageId: 'mock-msg-1' };
      }
    })
  }
}));

vi.mock('@supabase/supabase-js', () => {
  class QueryBuilder {
    private table: keyof typeof h.tables;
    private op: 'select' | 'insert' | 'upsert' | 'update' | 'delete' = 'select';
    private payload: Row | null = null;
    private filters: Array<(row: Row) => boolean> = [];
    private orderBy: { col: string; asc: boolean } | null = null;
    private limitCount: number | null = null;
    private mode: 'many' | 'maybeSingle' | 'single' = 'many';
    private conflictKey = 'key';

    constructor(table: keyof typeof h.tables) {
      this.table = table;
    }

    select() {
      return this;
    }

    insert(payload: Row) {
      this.op = 'insert';
      this.payload = payload;
      return this;
    }

    upsert(payload: Row, opts?: { onConflict?: string }) {
      this.op = 'upsert';
      this.payload = payload;
      this.conflictKey = opts?.onConflict ?? (this.table === 'cms_documents' ? 'key' : 'id');
      return this;
    }

    update(payload: Row) {
      this.op = 'update';
      this.payload = payload;
      return this;
    }

    delete() {
      this.op = 'delete';
      return this;
    }

    eq(col: string, val: unknown) {
      this.filters.push(row => row[col] === val);
      return this;
    }

    in(col: string, vals: unknown[]) {
      const set = new Set(vals);
      this.filters.push(row => set.has(row[col]));
      return this;
    }

    order(col: string, opts?: { ascending?: boolean }) {
      this.orderBy = { col, asc: opts?.ascending ?? true };
      return this;
    }

    limit(n: number) {
      this.limitCount = n;
      return this;
    }

    maybeSingle() {
      this.mode = 'maybeSingle';
      return this.exec();
    }

    single() {
      this.mode = 'single';
      return this.exec();
    }

    then<TResult1 = unknown, TResult2 = never>(
      onfulfilled?: ((value: { data: unknown; error: null | { message: string } }) => TResult1 | PromiseLike<TResult1>) | null,
      onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null
    ) {
      return this.exec().then(onfulfilled, onrejected);
    }

    private async exec(): Promise<{ data: unknown; error: null | { message: string } }> {
      const store = h.tables[this.table];

      if (this.op === 'insert' && this.payload) {
        const key = String(this.payload.id ?? this.payload.key);
        store.set(key, { ...this.payload });
        return this.finish([{ ...this.payload }]);
      }

      if (this.op === 'upsert' && this.payload) {
        const key = String(this.payload[this.conflictKey]);
        const next = { ...(store.get(key) ?? {}), ...this.payload };
        store.set(key, next);
        return this.finish([next]);
      }

      const matchingEntries = [...store.entries()].filter(([, row]) =>
        this.filters.every(fn => fn(row))
      );

      if (this.op === 'update' && this.payload) {
        const updated: Row[] = [];
        for (const [key, row] of matchingEntries) {
          const next = { ...row, ...this.payload };
          store.set(key, next);
          updated.push(next);
        }
        return this.finish(updated);
      }

      if (this.op === 'delete') {
        for (const [key] of matchingEntries) {
          store.delete(key);
        }
        return this.finish(matchingEntries.map(([, row]) => row));
      }

      let rows = matchingEntries.map(([, row]) => ({ ...row }));
      if (this.orderBy) {
        const { col, asc } = this.orderBy;
        rows.sort((a, b) => {
          const cmp = String(a[col] ?? '').localeCompare(String(b[col] ?? ''));
          return asc ? cmp : -cmp;
        });
      }
      if (this.limitCount !== null) {
        rows = rows.slice(0, this.limitCount);
      }
      return this.finish(rows);
    }

    private finish(rows: Row[]) {
      if (this.mode === 'maybeSingle') {
        return { data: rows[0] ?? null, error: null };
      }
      if (this.mode === 'single') {
        if (!rows[0]) return { data: null, error: { message: 'Row not found' } };
        return { data: rows[0], error: null };
      }
      return { data: rows, error: null };
    }
  }

  return {
    createClient: () => ({
      from: (table: keyof typeof h.tables) => new QueryBuilder(table),
      storage: {
        getBucket: async (name: string) =>
          h.bucketReady
            ? { data: { id: name, name, public: true }, error: null }
            : { data: null, error: { message: 'Bucket not found' } },
        from: () => ({
          list: async () => ({ data: [], error: null }),
          createSignedUploadUrl: async (path: string) => ({
            data: { signedUrl: `https://example.supabase.co/upload/${path}`, token: 'tok', path },
            error: null
          }),
          getPublicUrl: (path: string) => ({
            data: { publicUrl: `https://example.supabase.co/storage/v1/object/public/care4-media/${path}` }
          })
        })
      },
      auth: {
        signInWithPassword: async ({ email, password }: { email: string; password: string }) => {
          const user = [...h.users.values()].find(
            u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
          );
          if (!user) {
            return { data: { user: null, session: null }, error: { message: 'Invalid login credentials' } };
          }
          const access_token = `access-${user.id}`;
          const refresh_token = `refresh-${user.id}`;
          h.tokens.set(access_token, user.id);
          return {
            data: {
              user: { id: user.id, email: user.email, app_metadata: user.app_metadata },
              session: { access_token, refresh_token }
            },
            error: null
          };
        },
        getUser: async (token: string) => {
          const userId = h.tokens.get(token);
          const user = userId ? h.users.get(userId) : undefined;
          if (!user) return { data: { user: null }, error: { message: 'Invalid token' } };
          return {
            data: { user: { id: user.id, email: user.email, app_metadata: user.app_metadata } },
            error: null
          };
        },
        refreshSession: async ({ refresh_token }: { refresh_token: string }) => {
          const userId = refresh_token.replace(/^refresh-/, '');
          const user = h.users.get(userId);
          if (!user) return { data: { user: null, session: null }, error: { message: 'Invalid refresh token' } };
          const access_token = `access-${user.id}`;
          h.tokens.set(access_token, user.id);
          return {
            data: {
              user: { id: user.id, email: user.email, app_metadata: user.app_metadata },
              session: { access_token, refresh_token }
            },
            error: null
          };
        },
        admin: {
          updateUserById: async (id: string, attrs: { password?: string }) => {
            const user = h.users.get(id);
            if (!user) return { data: { user: null }, error: { message: 'User not found' } };
            if (attrs.password) user.password = attrs.password;
            return { data: { user }, error: null };
          }
        }
      }
    })
  };
});

import { login } from './auth';
import { getDraftContent, publishDraft, saveDraft, seedSnapshot } from './content';
import { isSupabaseConfigured } from './supabase';
import contentHandler from '../../api/content';
import loginHandler from '../../api/auth/login';
import meHandler from '../../api/auth/me';
import uploadHandler from '../../api/media/upload';
import inquiryEmailHandler from '../../api/inquiry';
import type { ContentData } from '../../src/data/contentTypes';

const reset = () => {
  h.tables.cms_documents.clear();
  h.tables.cms_backups.clear();
  h.users.clear();
  h.tokens.clear();
  h.sentEmails = [];
  h.bucketReady = true;

  h.users.set('admin-1', {
    id: 'admin-1',
    email: 'admin@example.com',
    password: 'initial-admin-password',
    app_metadata: { role: 'admin' }
  });
  h.users.set('user-2', {
    id: 'user-2',
    email: 'viewer@example.com',
    password: 'viewer-password-123',
    app_metadata: {}
  });

  process.env.SUPABASE_URL = 'https://example.supabase.co';
  process.env.SUPABASE_ANON_KEY = 'sb_publishable_test';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'sb_secret_test';
  delete process.env.ADMIN_EMAIL;
  delete process.env.VERCEL_DEPLOY_HOOK_URL;
};

const seed = () => structuredClone(seedSnapshot()) as ContentData;

beforeEach(reset);

describe('Supabase configuration', () => {
  it('requires URL, anon key, and service role key', () => {
    expect(isSupabaseConfigured()).toBe(true);
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    expect(isSupabaseConfigured()).toBe(false);
  });
});

describe('admin login against Supabase Auth', () => {
  it('accepts an admin user and issues access + refresh tokens', async () => {
    const result = await login('admin@example.com', 'initial-admin-password');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.accessToken).toBe('access-admin-1');
      expect(result.refreshToken).toBe('refresh-admin-1');
    }
  });

  it('rejects a wrong password or non-admin user', async () => {
    const wrong = await login('admin@example.com', 'not-the-password');
    expect(wrong.ok).toBe(false);
    if (!wrong.ok) expect(wrong.status).toBe(401);

    const nonAdmin = await login('viewer@example.com', 'viewer-password-123');
    expect(nonAdmin.ok).toBe(false);
    if (!nonAdmin.ok) expect(nonAdmin.status).toBe(403);
  });

  it('refuses to sign in when Supabase is not configured', async () => {
    delete process.env.SUPABASE_URL;
    const result = await login('admin@example.com', 'initial-admin-password');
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
    expect(h.tables.cms_documents.has('published')).toBe(true);
    expect(h.tables.cms_backups.size).toBe(1);
    expect(h.tables.cms_documents.has('publish_state')).toBe(true);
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
  const headers: Record<string, string | string[]> = {};
  const res = {
    statusCode: 200,
    headers,
    body: undefined as unknown,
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
    setHeader(key: string, value: string | string[]) {
      headers[key.toLowerCase()] = value;
    }
  };
  return res as unknown as VercelResponse & typeof res;
}

describe('API handlers', () => {
  it('signs in, sets HttpOnly cookies and authorizes draft reads', async () => {
    const loginRes = mockRes();
    await loginHandler(
      mockReq({
        method: 'POST',
        body: { email: 'admin@example.com', password: 'initial-admin-password' }
      }),
      loginRes
    );

    expect(loginRes.statusCode).toBe(200);
    const setCookie = loginRes.headers['set-cookie'];
    const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
    expect(cookies.join('; ')).toContain('care4_cms_session=');
    expect(cookies.join('; ')).toContain('HttpOnly');
    expect(cookies.join('; ')).toContain('SameSite=Lax');

    const cookie = cookies.map(entry => entry.split(';')[0]).join('; ');

    const meRes = mockRes();
    await meHandler(mockReq({ headers: { cookie } }), meRes);
    expect((meRes.body as { authenticated: boolean }).authenticated).toBe(true);
    expect((meRes.body as { storageConfigured: boolean }).storageConfigured).toBe(true);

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
    await loginHandler(
      mockReq({ method: 'POST', body: { email: 'admin@example.com', password: 'nope' } }),
      res
    );
    expect(res.statusCode).toBe(401);
    expect(res.headers['set-cookie']).toBeUndefined();
  });

  it('creates a signed upload URL for PDF catalogues when authenticated', async () => {
    const loginRes = mockRes();
    await loginHandler(
      mockReq({
        method: 'POST',
        body: { email: 'admin@example.com', password: 'initial-admin-password' }
      }),
      loginRes
    );
    const setCookie = loginRes.headers['set-cookie'];
    const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
    const cookie = cookies.map(entry => entry.split(';')[0]).join('; ');

    const stream = Readable.from([
      Buffer.from(
        JSON.stringify({
          filename: 'Dinewell 2026.pdf',
          size: 1024,
          contentType: 'application/pdf'
        })
      )
    ]) as unknown as VercelRequest;
    Object.assign(stream, {
      method: 'POST',
      headers: { host: 'localhost:3000', cookie },
      query: { kind: 'pdf' },
      socket: { remoteAddress: '127.0.0.1' }
    });

    const uploadRes = mockRes();
    await uploadHandler(stream, uploadRes);
    expect(uploadRes.statusCode).toBe(200);
    const body = uploadRes.body as { signedUrl: string; publicUrl: string; pathname: string };
    expect(body.pathname).toMatch(/^brochures\/dinewell-2026-[a-f0-9]+\.pdf$/);
    expect(body.signedUrl).toContain(body.pathname);
    expect(body.publicUrl).toContain(body.pathname);
  });

  it('emails public inquiries to INQUIRY_TO_EMAIL and ignores honeypot submissions', async () => {
    process.env.SMTP_USER = 'carefour2027@gmail.com';
    process.env.SMTP_PASS = 'app-password';
    process.env.INQUIRY_TO_EMAIL = 'carefour2027@gmail.com';

    const valid = {
      type: 'quote',
      name: 'Asha Menon',
      company: 'Lakeview Resort',
      email: 'asha@example.com',
      phone: '+91 99999 00000',
      industry: 'Hotels & Resorts',
      message: 'Need 200 bath towels.',
      startedAt: Date.now() - 5000
    };

    const res = mockRes();
    await inquiryEmailHandler(
      mockReq({ method: 'POST', body: valid, headers: { 'x-forwarded-for': '10.0.0.1' } }),
      res
    );
    expect(res.statusCode).toBe(200);
    expect(h.sentEmails).toHaveLength(1);
    expect(h.sentEmails[0].to).toBe('carefour2027@gmail.com');
    expect(h.sentEmails[0].replyTo).toBe('asha@example.com');

    const botRes = mockRes();
    await inquiryEmailHandler(
      mockReq({
        method: 'POST',
        body: { ...valid, website: 'https://spam.example' },
        headers: { 'x-forwarded-for': '10.0.0.2' }
      }),
      botRes
    );
    expect(botRes.statusCode).toBe(200);
    expect(h.sentEmails).toHaveLength(1);

    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
    delete process.env.INQUIRY_TO_EMAIL;
  });
});
