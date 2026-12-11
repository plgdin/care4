import { beforeAll, describe, expect, it } from 'vitest';
import {
  createSessionToken,
  hashPassword,
  verifyHash,
  verifySessionToken
} from './auth';

beforeAll(() => {
  process.env.SESSION_SECRET = 'test-session-secret-with-enough-characters';
});

describe('admin auth primitives', () => {
  it('hashes and verifies passwords', () => {
    const { salt, hash } = hashPassword('correct horse battery staple');
    expect(verifyHash('correct horse battery staple', { salt, hash })).toBe(true);
    expect(verifyHash('wrong password', { salt, hash })).toBe(false);
  });

  it('uses a fresh salt for every hash', () => {
    const first = hashPassword('same password');
    const second = hashPassword('same password');
    expect(first.salt).not.toBe(second.salt);
    expect(first.hash).not.toBe(second.hash);
  });

  it('signs and verifies session tokens', () => {
    const token = createSessionToken(7);
    expect(token).toBeTruthy();

    const payload = verifySessionToken(token ?? undefined);
    expect(payload?.v).toBe(7);
    expect(payload?.exp).toBeGreaterThan(Date.now());

    const [encoded, signature] = (token as string).split('.');
    expect(verifySessionToken(`${encoded}.tampered`)).toBeNull();
    expect(verifySessionToken(undefined)).toBeNull();
  });
});
