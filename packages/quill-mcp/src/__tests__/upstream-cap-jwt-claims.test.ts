import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { readCappedText } from '../tools/upstream-fetcher.js';
import { verifyApiJwt } from '../auth/api-jwt.js';

describe('bounded upstream reads', () => {
  test('rejects a body over the cap while streaming', async () => {
    const resp = new Response('x'.repeat(2048));
    await assert.rejects(() => readCappedText(resp, 1024), /too large/);
  });
  test('rejects a declared length over the cap', async () => {
    const resp = new Response('ok', { headers: { 'content-length': '999999' } });
    await assert.rejects(() => readCappedText(resp, 1024), /too large/);
  });
  test('returns a body under the cap', async () => {
    assert.equal(await readCappedText(new Response('hello'), 1024), 'hello');
  });
});

describe('api jwt required claims', () => {
  const secret = 'test-secret';
  const sign = (claims: Record<string, unknown>) => {
    const enc = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const input = `${enc({ alg: 'HS256', typ: 'JWT' })}.${enc(claims)}`;
    return `${input}.${createHmac('sha256', secret).update(input).digest('base64url')}`;
  };
  const base = { sub: 'u1', iss: 'maplespike', aud: 'quill-api', exp: Math.floor(Date.now() / 1000) + 600 };
  test('accepts a complete token', () => {
    assert.equal(verifyApiJwt(sign(base), secret)?.sub, 'u1');
  });
  test('rejects missing exp, iss, or aud', () => {
    for (const key of ['exp', 'iss', 'aud'] as const) {
      const claims = { ...base } as Record<string, unknown>;
      delete claims[key];
      assert.equal(verifyApiJwt(sign(claims), secret), null, `missing ${key} must fail`);
    }
  });
});
