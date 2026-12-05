import type { Server } from 'node:http';
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import app from './app.js';
import { allowedOrigins } from './config/cors.js';

let server: Server | undefined;
let baseUrl: string;
const trustedOrigin = allowedOrigins[0] ?? 'http://localhost:8081';

before(async () => {
  const testServer = app.listen(0, '127.0.0.1');
  server = testServer;
  await new Promise<void>((resolve, reject) => {
    testServer.once('listening', resolve);
    testServer.once('error', reject);
  });

  const address = testServer.address();
  if (!address || typeof address === 'string') {
    throw new Error('Test server did not bind to a port.');
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (!server?.listening) {
    return;
  }

  const testServer = server;
  await new Promise<void>((resolve, reject) => {
    testServer.close((error) => (error ? reject(error) : resolve()));
  });
});

describe('Luno API', () => {
  it('returns a timestamped health response', async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(
      {
        success: body.success,
        message: body.message,
        service: body.service,
      },
      {
        success: true,
        message: 'Luno backend is running!',
        service: 'Luno API',
      },
    );
    assert.equal(Number.isNaN(Date.parse(body.timestamp)), false);
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const response = await fetch(`${baseUrl}/api/unknown`);
    const body = await response.json();

    assert.equal(response.status, 404);
    assert.deepEqual(body, { success: false, message: 'Route not found' });
  });

  it('allows configured origins and omits CORS access for other origins', async () => {
    const allowed = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: trustedOrigin },
    });
    const blocked = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://untrusted.invalid' },
    });

    assert.equal(allowed.headers.get('access-control-allow-origin'), trustedOrigin);
    assert.equal(allowed.headers.get('access-control-allow-credentials'), 'true');
    assert.equal(blocked.headers.get('access-control-allow-origin'), null);
    await allowed.arrayBuffer();
    await blocked.arrayBuffer();
  });

  it('allows browser preflight for avatar PUT requests', async () => {
    const response = await fetch(`${baseUrl}/api/users/me/avatar`, {
      method: 'OPTIONS',
      headers: {
        Origin: trustedOrigin,
        'Access-Control-Request-Method': 'PUT',
        'Access-Control-Request-Headers': 'authorization,content-type',
      },
    });

    assert.equal(response.status, 204);
    assert.equal(
      response.headers.get('access-control-allow-methods')?.includes('PUT'),
      true,
    );
    await response.arrayBuffer();
  });

  it('requires a trusted origin and CSRF header for web refresh requests', async () => {
    const missingHeader = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Origin: trustedOrigin,
        'Content-Type': 'application/json',
      },
      body: '{}',
    });

    assert.equal(missingHeader.status, 403);
    await missingHeader.arrayBuffer();

    const acceptedCsrf = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        Origin: trustedOrigin,
        'Content-Type': 'application/json',
        'X-CSRF-Protection': '1',
      },
      body: '{}',
    });

    assert.equal(acceptedCsrf.status, 401);
    await acceptedCsrf.arrayBuffer();
  });

  it('allows the native refresh path and requires a refresh token', async () => {
    const response = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'X-Luno-Client': 'native',
        'Content-Type': 'application/json',
      },
      body: '{}',
    });

    assert.equal(response.status, 401);
    await response.arrayBuffer();
  });

  it('requires a bearer token for the current-user endpoint', async () => {
    const response = await fetch(`${baseUrl}/api/auth/me`);

    assert.equal(response.status, 401);
    await response.arrayBuffer();
  });

  it('requires a bearer token for the player profile endpoint', async () => {
    const response = await fetch(`${baseUrl}/api/users/me`);

    assert.equal(response.status, 401);
    await response.arrayBuffer();
  });

  it('requires a bearer token for player statistics', async () => {
    const response = await fetch(`${baseUrl}/api/users/me/stats`);

    assert.equal(response.status, 401);
    await response.arrayBuffer();
  });

  it('requires a bearer token for password and account changes', async () => {
    const passwordResponse = await fetch(`${baseUrl}/api/users/me/password`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'current-password',
        newPassword: 'new-password-123',
      }),
    });
    assert.equal(passwordResponse.status, 401);
    await passwordResponse.arrayBuffer();

    const deleteResponse = await fetch(`${baseUrl}/api/users/me`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: 'current-password',
        confirmation: 'DELETE',
      }),
    });
    assert.equal(deleteResponse.status, 401);
    await deleteResponse.arrayBuffer();
  });

  it('requires a bearer token to update the player profile', async () => {
    const response = await fetch(`${baseUrl}/api/users/me`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName: 'Player' }),
    });

    assert.equal(response.status, 401);
    await response.arrayBuffer();
  });

  it('requires a bearer token for avatar changes', async () => {
    const response = await fetch(`${baseUrl}/api/users/me/avatar`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        avatarUrl: 'https://images.example.test/avatar.png',
      }),
    });

    assert.equal(response.status, 401);
    await response.arrayBuffer();
  });

  it('rejects malformed public profile usernames', async () => {
    const response = await fetch(`${baseUrl}/api/users/ab!`);
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.deepEqual(body, { message: 'Invalid username' });
  });

  it('sets Helmet security headers', async () => {
    const response = await fetch(`${baseUrl}/api/health`);

    assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN');
    await response.arrayBuffer();
  });

  it('rejects JSON bodies larger than 10 KB', async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ payload: 'x'.repeat(11 * 1024) }),
    });

    assert.equal(response.status, 413);
    await response.arrayBuffer();
  });
});
