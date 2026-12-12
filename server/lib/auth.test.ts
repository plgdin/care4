import { describe, expect, it } from 'vitest';
import type { VercelRequest } from '@vercel/node';
import { isAdminUser, parseCookies } from './auth';

describe('admin auth helpers', () => {
  it('recognises admin role in app_metadata without needing ADMIN_EMAIL', () => {
    delete process.env.ADMIN_EMAIL;
    expect(isAdminUser({ email: 'someone@example.com', app_metadata: { role: 'admin' } })).toBe(
      true
    );
    expect(isAdminUser({ email: 'someone@example.com', app_metadata: {} })).toBe(false);
    expect(isAdminUser(null)).toBe(false);
  });

  it('falls back to ADMIN_EMAIL when configured', () => {
    process.env.ADMIN_EMAIL = 'boss@example.com';
    expect(isAdminUser({ email: 'BOSS@example.com', app_metadata: {} })).toBe(true);
    expect(isAdminUser({ email: 'other@example.com', app_metadata: {} })).toBe(false);
    delete process.env.ADMIN_EMAIL;
  });

  it('parses cookie headers safely', () => {
    const req = {
      headers: { cookie: 'care4_cms_session=abc%2E123; care4_cms_refresh=ref_99' }
    } as unknown as VercelRequest;
    expect(parseCookies(req)).toEqual({
      care4_cms_session: 'abc.123',
      care4_cms_refresh: 'ref_99'
    });
  });
});
