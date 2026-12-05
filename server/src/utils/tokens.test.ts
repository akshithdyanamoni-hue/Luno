import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import jwt from 'jsonwebtoken';

const accessSecret = 'test-secret-'.repeat(6);
const originalSecret = process.env.JWT_ACCESS_SECRET;
const originalExpiresIn = process.env.JWT_ACCESS_EXPIRES_IN;
let createAccessToken: (userId: string) => string;
let verifyAccessToken: (token: string) => { userId: string };
let generateRefreshTokenPair: () => { token: string; tokenHash: string };
let hashRefreshToken: (token: string) => string;

before(async () => {
  process.env.JWT_ACCESS_SECRET = accessSecret;
  process.env.JWT_ACCESS_EXPIRES_IN = '15m';
  ({ createAccessToken, verifyAccessToken, generateRefreshTokenPair, hashRefreshToken } =
    await import('./tokens.js'));
});

after(() => {
  if (originalSecret === undefined) {
    delete process.env.JWT_ACCESS_SECRET;
  } else {
    process.env.JWT_ACCESS_SECRET = originalSecret;
  }

  if (originalExpiresIn === undefined) {
    delete process.env.JWT_ACCESS_EXPIRES_IN;
  } else {
    process.env.JWT_ACCESS_EXPIRES_IN = originalExpiresIn;
  }
});

describe('access tokens', () => {
  it('signs a token with the expected user and application claims', () => {
    const token = createAccessToken('user-123');
    const payload = jwt.verify(token, accessSecret, {
      algorithms: ['HS256'],
      issuer: 'luno-api',
      audience: 'luno-app',
    });

    assert.equal(typeof payload, 'object');
    if (typeof payload === 'string') {
      assert.fail('Expected a JWT payload object.');
    }
    assert.equal(payload.userId, 'user-123');
    assert.equal(payload.sub, 'user-123');
  });

  it('verifies tokens and returns the user identity', () => {
    const token = createAccessToken('user-123');

    assert.deepEqual(verifyAccessToken(token), { userId: 'user-123' });
  });

  it('rejects invalid and tampered tokens', () => {
    const token = createAccessToken('user-123');
    const [header, payload, signature] = token.split('.');
    assert.ok(header && payload && signature);
    const alteredSignature = `${signature[0] === 'a' ? 'b' : 'a'}${signature.slice(1)}`;

    assert.throws(() => verifyAccessToken('this-is-not-a-valid-token'));
    assert.throws(() => verifyAccessToken(`${header}.${payload}.${alteredSignature}`));
  });
});

describe('refresh tokens', () => {
  it('generates unique 32-byte tokens and matching SHA-256 hashes', () => {
    const first = generateRefreshTokenPair();
    const second = generateRefreshTokenPair();

    assert.notEqual(first.token, second.token);
    assert.equal(Buffer.from(first.token, 'base64url').byteLength, 32);
    assert.equal(first.tokenHash, hashRefreshToken(first.token));
    assert.match(first.tokenHash, /^[a-f0-9]{64}$/);
    assert.notEqual(first.tokenHash, second.tokenHash);
    assert.notEqual(first.tokenHash, first.token);
  });
});
