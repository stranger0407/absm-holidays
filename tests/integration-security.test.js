import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createApp } from '../server/app.js';

async function launchIsolatedApp(options = {}) {
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), 'absm-sec-'));
  const dataDir = path.join(tempRoot, 'data');
  const dbPath = path.join(tempRoot, 'db', 'absm.sqlite');
  const uploadsDir = path.join(tempRoot, 'uploads');

  const savedUser = process.env.ADMIN_INITIAL_USERNAME;
  const savedPass = process.env.ADMIN_INITIAL_PASSWORD;
  process.env.ADMIN_INITIAL_USERNAME = 'sarfaraj';
  process.env.ADMIN_INITIAL_PASSWORD = 'SecurityTestPass123!';

  try {
    const { app, db } = await createApp({
      dataDir,
      dbPath,
      uploadsDir,
      production: true,
      appOrigin: 'https://absm-sec.example',
      rateLimits: false,
      ...options,
    });

    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const origin = options.appOrigin || 'https://absm-sec.example';

    return {
      db,
      baseUrl,
      origin,
      async close() {
        await new Promise((resolve) => server.close(resolve));
        db.close();
        rmSync(tempRoot, { recursive: true, force: true });
      },
    };
  } finally {
    if (savedUser !== undefined) process.env.ADMIN_INITIAL_USERNAME = savedUser;
    else delete process.env.ADMIN_INITIAL_USERNAME;
    if (savedPass !== undefined) process.env.ADMIN_INITIAL_PASSWORD = savedPass;
    else delete process.env.ADMIN_INITIAL_PASSWORD;
  }
}

test('Integration & Security: production HTTPS origin check and Helmet CSP headers', async () => {
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), 'absm-https-check-'));
  try {
    await assert.rejects(
      () =>
        createApp({
          dataDir: path.join(tempRoot, 'data'),
          dbPath: path.join(tempRoot, 'absm.sqlite'),
          uploadsDir: path.join(tempRoot, 'uploads'),
          production: true,
          appOrigin: 'http://absm-holidays.example',
        }),
      /Production APP_ORIGIN must use HTTPS/,
    );
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }

  const ctx = await launchIsolatedApp();
  try {
    const healthRes = await fetch(`${ctx.baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const csp = healthRes.headers.get('content-security-policy') || '';
    assert.ok(csp.includes("script-src 'self'"), `Expected strict script-src in CSP, got: ${csp}`);
    assert.ok(csp.includes("frame-ancestors 'none'"));
    assert.equal(healthRes.headers.get('cache-control'), 'no-store');
    assert.equal(healthRes.headers.get('x-powered-by'), null);
  } finally {
    await ctx.close();
  }
});

test('Integration & Security: CSRF tokens, logout session invalidation, and password rotation', async () => {
  const ctx = await launchIsolatedApp();
  try {
    // Unauthenticated admin routes reject cleanly
    assert.equal((await fetch(`${ctx.baseUrl}/api/admin/me`)).status, 401);
    const sessionCheck = await (await fetch(`${ctx.baseUrl}/api/admin/session`)).json();
    assert.equal(sessionCheck.authenticated, false);

    // Wrong password rejected
    const badLogin = await fetch(`${ctx.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ctx.origin },
      body: JSON.stringify({ username: 'sarfaraj', password: 'WrongPassword123!' }),
    });
    assert.equal(badLogin.status, 401);

    // Valid login succeeds
    const loginRes = await fetch(`${ctx.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ctx.origin },
      body: JSON.stringify({ username: 'sarfaraj', password: 'SecurityTestPass123!' }),
    });
    assert.equal(loginRes.status, 200);
    const oldCookie = loginRes.headers.get('set-cookie').split(';')[0];
    const { csrf } = await loginRes.json();

    // Missing or wrong CSRF token rejected even with valid Origin + Cookie
    const noCsrfRes = await fetch(`${ctx.baseUrl}/api/admin/packages/nepal`, {
      method: 'DELETE',
      headers: { Origin: ctx.origin, Cookie: oldCookie },
    });
    assert.equal(noCsrfRes.status, 403);

    const badCsrfRes = await fetch(`${ctx.baseUrl}/api/admin/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: ctx.origin,
        Cookie: oldCookie,
        'x-csrf-token': 'forged-token',
      },
      body: JSON.stringify({}),
    });
    assert.equal(badCsrfRes.status, 403);

    // Password change validates current password and rotates session
    const wrongCurrentRes = await fetch(`${ctx.baseUrl}/api/admin/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: ctx.origin,
        Cookie: oldCookie,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify({
        currentPassword: 'WrongCurrentPassword',
        newPassword: 'UpdatedStrongPass456!',
      }),
    });
    assert.equal(wrongCurrentRes.status, 401);

    const rotateRes = await fetch(`${ctx.baseUrl}/api/admin/password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: ctx.origin,
        Cookie: oldCookie,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify({
        currentPassword: 'SecurityTestPass123!',
        newPassword: 'UpdatedStrongPass456!',
      }),
    });
    assert.equal(rotateRes.status, 200);
    const newCookie = rotateRes.headers.get('set-cookie').split(';')[0];
    const { csrf: newCsrf } = await rotateRes.json();

    // Old session cookie immediately invalidated
    assert.equal(
      (await fetch(`${ctx.baseUrl}/api/admin/me`, { headers: { Cookie: oldCookie } })).status,
      401,
    );
    // New session cookie works
    assert.equal(
      (await fetch(`${ctx.baseUrl}/api/admin/me`, { headers: { Cookie: newCookie } })).status,
      200,
    );

    // Logout revokes new session cookie too
    const logoutRes = await fetch(`${ctx.baseUrl}/api/admin/logout`, {
      method: 'POST',
      headers: { Origin: ctx.origin, Cookie: newCookie, 'x-csrf-token': newCsrf },
    });
    assert.equal(logoutRes.status, 200);
    assert.ok(logoutRes.headers.get('set-cookie')?.includes('Max-Age=0'));
    assert.equal(
      (await fetch(`${ctx.baseUrl}/api/admin/me`, { headers: { Cookie: newCookie } })).status,
      401,
    );

    // Old password fails; rotated password logs in cleanly
    const stalePassLogin = await fetch(`${ctx.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ctx.origin },
      body: JSON.stringify({ username: 'sarfaraj', password: 'SecurityTestPass123!' }),
    });
    assert.equal(stalePassLogin.status, 401);

    const updatedPassLogin = await fetch(`${ctx.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ctx.origin },
      body: JSON.stringify({ username: 'sarfaraj', password: 'UpdatedStrongPass456!' }),
    });
    assert.equal(updatedPassLogin.status, 200);
  } finally {
    await ctx.close();
  }
});

test('Integration & Security: honeypot spam filtering, unsafe URL rejection, and traversal protection', async () => {
  const ctx = await launchIsolatedApp();
  try {
    // Missing Origin header on mutation rejected fail-closed
    const noOriginRes = await fetch(`${ctx.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aarav',
        phone: '+91 9876543210',
        travellers: 2,
        consent: true,
      }),
    });
    assert.equal(noOriginRes.status, 403);

    // Honeypot submission returns decoy 201 without persisting to SQLite
    const spamRes = await fetch(`${ctx.baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ctx.origin },
      body: JSON.stringify({
        name: 'Spam Bot',
        phone: '+91 9876543210',
        travellers: 2,
        consent: true,
        website: 'https://bot.example/promo',
      }),
    });
    assert.equal(spamRes.status, 201);
    const spamJson = await spamRes.json();
    assert.equal(spamJson.inquiry.reference, 'ABSM-RECEIVED');
    assert.equal(ctx.db.prepare('SELECT COUNT(*) AS c FROM inquiries').get().c, 0);

    // Path traversal / non-existent upload paths cleanly return 404
    const trav1 = await fetch(`${ctx.baseUrl}/uploads/../package.json`);
    assert.equal(trav1.status, 404);
    const trav2 = await fetch(`${ctx.baseUrl}/uploads/%2e%2e/server/app.js`);
    assert.equal(trav2.status, 404);
    const missingUpload = await fetch(`${ctx.baseUrl}/uploads/nonexistent.webp`);
    assert.equal(missingUpload.status, 404);

    // Unsafe image protocol rejected by admin package endpoint
    const loginRes = await fetch(`${ctx.baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: ctx.origin },
      body: JSON.stringify({ username: 'sarfaraj', password: 'SecurityTestPass123!' }),
    });
    const cookie = loginRes.headers.get('set-cookie').split(';')[0];
    const { csrf } = await loginRes.json();

    const unsafeImgRes = await fetch(`${ctx.baseUrl}/api/admin/packages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: ctx.origin,
        Cookie: cookie,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify({
        category: 'Domestic',
        destination: 'Test Place',
        title: 'XSS URL Test',
        days: 3,
        route: 'A → B',
        style: 'Mountain escape',
        summary: 'Short test trip summary description.',
        image: 'javascript:alert(1)',
        featured: false,
        published: false,
        itinerary: [{ day: 1, title: 'Day 1', description: 'Check in cleanly.' }],
        inclusions: ['Stay'],
        exclusions: ['Airfare'],
      }),
    });
    assert.equal(unsafeImgRes.status, 400);
  } finally {
    await ctx.close();
  }
});
