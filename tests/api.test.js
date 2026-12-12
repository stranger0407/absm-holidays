import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import sharp from 'sharp';
import { createApp } from '../server/app.js';

async function startTestServer(extraOpts = {}) {
  const tempRoot = mkdtempSync(path.join(os.tmpdir(), 'absm-test-'));
  const dataDir = extraOpts.dataDir || path.join(tempRoot, 'data');
  const dbPath = extraOpts.dbPath || path.join(tempRoot, 'db', 'absm.sqlite');
  const uploadsDir = extraOpts.uploadsDir || path.join(tempRoot, 'uploads');

  const { app, db } = await createApp({
    dataDir,
    dbPath,
    uploadsDir,
    production: false,
    rateLimits: false,
    ...extraOpts,
  });

  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = server.address().port;
  const origin = `http://127.0.0.1:${port}`;

  return {
    tempRoot,
    dataDir,
    dbPath,
    uploadsDir,
    origin,
    db,
    server,
    async stop() {
      await new Promise((resolve) => server.close(resolve));
      db.close();
    },
    cleanup() {
      rmSync(tempRoot, { recursive: true, force: true });
    },
  };
}

test('ABSM Holidays API: catalog, Kerala fidelity, inquiry flow, auth, uploads, and persistence', async () => {
  process.env.ADMIN_INITIAL_USERNAME = 'sarfaraj';
  process.env.ADMIN_INITIAL_PASSWORD = 'TestPassword123!';

  const env = await startTestServer();
  // Reconfigure origin check on a second boot? Wait: createApp defaults appOrigin to http://localhost:3000 unless passed!
  await env.stop();

  const tempRoot = env.tempRoot;
  const dataDir = path.join(tempRoot, 'data2');
  const dbPath = path.join(tempRoot, 'db2', 'absm.sqlite');
  const uploadsDir = path.join(tempRoot, 'uploads2');

  const boot = async () => {
    const { app, db } = await createApp({
      dataDir,
      dbPath,
      uploadsDir,
      production: false,
      appOrigin: 'http://127.0.0.1:0',
      rateLimits: false,
    });
    const server = await new Promise((resolve) => {
      const s = app.listen(0, '127.0.0.1', () => resolve(s));
    });
    return { app, db, server, port: server.address().port };
  };

  // Use a predictable origin by binding with explicit server or testing exact appOrigin match
  const fixedOrigin = 'https://absm-holidays.example';
  const { app: app1, db: db1 } = await createApp({
    dataDir,
    dbPath,
    uploadsDir,
    production: true,
    appOrigin: fixedOrigin,
    rateLimits: false,
  });
  const s1 = await new Promise((resolve) => {
    const s = app1.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl = `http://127.0.0.1:${s1.address().port}`;

  try {
    // 1. Health & Bootstrap
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const health = await healthRes.json();
    assert.equal(health.status, 'ok');

    const bootRes = await fetch(`${baseUrl}/api/bootstrap`);
    assert.equal(bootRes.status, 200);
    const bootData = await bootRes.json();
    assert.equal(bootData.packages.filter((p) => p.category === 'Domestic').length, 10);
    assert.equal(bootData.packages.filter((p) => p.category === 'International').length, 16);
    assert.equal(bootData.services.length, 8);
    assert.equal(bootData.settings.ownerName, 'Sarfaraj Patel (Imran)');
    assert.equal(bootData.settings.email, 'absmholidays@gmail.com');

    // 2. Kerala fidelity check
    const keralaRes = await fetch(`${baseUrl}/api/packages/kerala`);
    assert.equal(keralaRes.status, 200);
    const { package: kerala } = await keralaRes.json();
    assert.equal(kerala.destination, 'Kerala');
    assert.equal(kerala.days, 6);
    assert.equal(kerala.nights, 5);
    assert.equal(kerala.route, 'Kochi → Munnar → Alleppey');
    assert.equal(kerala.style, 'Nature & slow living');
    assert.equal(
      kerala.summary,
      "Combine Kochi's historic streets, the tea-growing hills of Munnar and a backwater stay around Alleppey.",
    );
    assert.equal(kerala.itinerary.length, 6);

    // 3. Cross-origin mutation rejected
    const badOriginRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
      body: JSON.stringify({
        name: 'Aarav',
        phone: '+91 9876543210',
        travellers: 2,
        consent: true,
      }),
    });
    assert.equal(badOriginRes.status, 403);

    // 4. Inquiry validation & submission
    const badInqRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: fixedOrigin },
      body: JSON.stringify({
        name: 'Aarav',
        phone: '+91 9876543210',
        travellers: 2,
        consent: false,
      }),
    });
    assert.equal(badInqRes.status, 400);

    const goodInqRes = await fetch(`${baseUrl}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: fixedOrigin },
      body: JSON.stringify({
        name: 'Aarav Patel',
        phone: '+91 98765 43210',
        email: 'aarav@example.com',
        interest: 'Kerala',
        travelDate: 'November 2027',
        travellers: 4,
        notes: 'Family trip with elders',
        consent: true,
      }),
    });
    assert.equal(goodInqRes.status, 201);
    const { inquiry: createdInq } = await goodInqRes.json();
    assert.match(createdInq.reference, /^ABSM-/);

    // 5. Unauthenticated admin access rejected
    const unauthRes = await fetch(`${baseUrl}/api/admin/dashboard`);
    assert.equal(unauthRes.status, 401);

    // 6. Admin login
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: fixedOrigin },
      body: JSON.stringify({ username: 'sarfaraj', password: 'TestPassword123!' }),
    });
    assert.equal(loginRes.status, 200);
    const setCookie = loginRes.headers.get('set-cookie');
    assert.ok(setCookie?.includes('HttpOnly'));
    assert.ok(setCookie?.includes('SameSite=Strict'));
    assert.ok(setCookie?.includes('Secure'));
    const cookieHeader = setCookie.split(';')[0];
    const { csrf } = await loginRes.json();
    assert.ok(csrf);

    // 7. Create draft package, verify hidden publicly, then publish
    const draftPkg = {
      category: 'Domestic',
      destination: 'Coorg',
      title: 'Coorg Coffee Estates',
      days: 4,
      route: 'Bengaluru → Madikeri → Kushalnagar',
      style: 'Nature & slow living',
      summary: 'Quiet estate walks among misty coffee hills and waterfalls in Coorg.',
      image: '/images/kerala.webp',
      featured: false,
      published: false,
      itinerary: [
        {
          day: 1,
          title: 'Arrive in Coorg',
          description: 'Check into your coffee plantation homestay.',
        },
      ],
      inclusions: ['3 nights estate stay'],
      exclusions: ['Personal travel'],
      notes: 'Pleasant year-round.',
    };

    const createPkgRes = await fetch(`${baseUrl}/api/admin/packages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: fixedOrigin,
        Cookie: cookieHeader,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify(draftPkg),
    });
    assert.equal(createPkgRes.status, 201);
    const { package: createdPkg } = await createPkgRes.json();

    const publicDraftCheck = await fetch(`${baseUrl}/api/packages/${createdPkg.id}`);
    assert.equal(publicDraftCheck.status, 404);

    // Publish it
    const pubRes = await fetch(`${baseUrl}/api/admin/packages/${createdPkg.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Origin: fixedOrigin,
        Cookie: cookieHeader,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify({ ...createdPkg, published: true, title: 'Coorg Estate Escape' }),
    });
    assert.equal(pubRes.status, 200);

    // Delete one seeded item (e.g., nepal) and verify deletion persists across restart
    const delSeedRes = await fetch(`${baseUrl}/api/admin/packages/nepal`, {
      method: 'DELETE',
      headers: {
        Origin: fixedOrigin,
        Cookie: cookieHeader,
        'x-csrf-token': csrf,
      },
    });
    assert.equal(delSeedRes.status, 200);

    // 8. Inquiry status update
    const patchInqRes = await fetch(`${baseUrl}/api/admin/inquiries/${createdInq.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Origin: fixedOrigin,
        Cookie: cookieHeader,
        'x-csrf-token': csrf,
      },
      body: JSON.stringify({ status: 'Planning' }),
    });
    assert.equal(patchInqRes.status, 200);

    // 9. Image upload validation (reject spoofed text, accept real PNG)
    const fakeForm = new FormData();
    fakeForm.append('image', new Blob(['not an image'], { type: 'image/png' }), 'fake.png');
    const badUploadRes = await fetch(`${baseUrl}/api/admin/uploads`, {
      method: 'POST',
      headers: { Origin: fixedOrigin, Cookie: cookieHeader, 'x-csrf-token': csrf },
      body: fakeForm,
    });
    assert.equal(badUploadRes.status, 400);

    const pngBuf = await sharp({
      create: { width: 64, height: 64, channels: 3, background: { r: 184, g: 81, b: 50 } },
    })
      .png()
      .toBuffer();
    const realForm = new FormData();
    realForm.append('image', new Blob([pngBuf], { type: 'image/png' }), 'test.png');
    const goodUploadRes = await fetch(`${baseUrl}/api/admin/uploads`, {
      method: 'POST',
      headers: { Origin: fixedOrigin, Cookie: cookieHeader, 'x-csrf-token': csrf },
      body: realForm,
    });
    assert.equal(goodUploadRes.status, 201);
    const { url: uploadedUrl } = await goodUploadRes.json();
    assert.match(uploadedUrl, /^\/uploads\/[a-f0-9-]+\.webp$/);

    const fetchedUpload = await fetch(`${baseUrl}${uploadedUrl}`);
    assert.equal(fetchedUpload.status, 200);
    assert.equal(fetchedUpload.headers.get('x-content-type-options'), 'nosniff');
  } finally {
    await new Promise((resolve) => s1.close(resolve));
    db1.close();
  }

  // 10. Restart server against same dbPath & uploadsDir -> verify edits & deletions survive!
  const { app: app2, db: db2 } = await createApp({
    dataDir,
    dbPath,
    uploadsDir,
    production: true,
    appOrigin: fixedOrigin,
    rateLimits: false,
  });
  const s2 = await new Promise((resolve) => {
    const s = app2.listen(0, '127.0.0.1', () => resolve(s));
  });
  const baseUrl2 = `http://127.0.0.1:${s2.address().port}`;
  try {
    const listRes = await fetch(`${baseUrl2}/api/packages`);
    const { packages } = await listRes.json();
    assert.ok(packages.some((p) => p.destination === 'Coorg' && p.title === 'Coorg Estate Escape'));
    assert.ok(!packages.some((p) => p.id === 'nepal'));
  } finally {
    await new Promise((resolve) => s2.close(resolve));
    db2.close();
    rmSync(tempRoot, { recursive: true, force: true });
    delete process.env.ADMIN_INITIAL_USERNAME;
    delete process.env.ADMIN_INITIAL_PASSWORD;
  }
});
