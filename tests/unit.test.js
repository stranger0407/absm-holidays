import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  createSession,
  deleteSession,
  formatSessionCookie,
  parseCookies,
  passwordHash,
  readSession,
  verifyPassword,
} from '../server/auth.js';
import { bootstrapAdminUser, getSettings, openDatabase, slugifyId } from '../server/db.js';
import {
  buildMailtoUrl,
  buildShortlistWhatsAppText,
  buildWhatsAppUrl,
  formatDuration,
} from '../src/lib.ts';

function withTempPaths(fn) {
  const root = mkdtempSync(path.join(os.tmpdir(), 'absm-unit-'));
  const dataDir = path.join(root, 'data');
  const dbPath = path.join(root, 'db', 'absm.sqlite');
  const uploadsDir = path.join(root, 'uploads');
  return Promise.resolve()
    .then(() => fn({ root, dataDir, dbPath, uploadsDir }))
    .finally(() => rmSync(root, { recursive: true, force: true }));
}

test('Unit (auth): scrypt hashing uses unique salts and verifies safely', () => {
  const h1 = passwordHash('StrongPass123!');
  const h2 = passwordHash('StrongPass123!');
  assert.ok(h1.startsWith('scrypt$'));
  assert.notEqual(h1, h2);
  assert.equal(verifyPassword('StrongPass123!', h1), true);
  assert.equal(verifyPassword('WrongPass123!', h1), false);
  assert.equal(verifyPassword('StrongPass123!', 'plaintext'), false);
  assert.equal(verifyPassword('StrongPass123!', null), false);
});

test('Unit (auth): parseCookies and formatSessionCookie enforce strict security attributes', () => {
  const parsed = parseCookies({
    headers: { cookie: 'a=1; absm_session=hello%20world; broken=%E0%A4%A' },
  });
  assert.equal(parsed.a, '1');
  assert.equal(parsed.absm_session, 'hello world');
  assert.equal(parsed.broken, '%E0%A4%A');

  const secureCookie = formatSessionCookie('tok123', { maxAge: 3600.9, secure: true });
  assert.ok(secureCookie.includes('absm_session=tok123'));
  assert.ok(secureCookie.includes('HttpOnly'));
  assert.ok(secureCookie.includes('SameSite=Strict'));
  assert.ok(secureCookie.includes('Path=/'));
  assert.ok(secureCookie.includes('Max-Age=3600'));
  assert.ok(secureCookie.includes('Secure'));

  const devCookie = formatSessionCookie('tok123', { maxAge: -5, secure: false });
  assert.ok(devCookie.includes('Max-Age=0'));
  assert.equal(devCookie.includes('Secure'), false);
});

test('Unit (auth): session lifecycle hashes tokens, ignores invalid formats, expires, and deletes', async () => {
  await withTempPaths(({ dataDir, dbPath, uploadsDir }) => {
    const { db } = openDatabase({ dataDir, dbPath, uploadsDir });
    try {
      const userId = 'u-test-1';
      const now = new Date().toISOString();
      db.prepare(
        'INSERT INTO users (id, username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      ).run(userId, 'tester', passwordHash('UnitTestPass123!'), 'owner', now, now);

      const session = createSession(db, userId);
      assert.match(session.token, /^[a-f0-9]{64}$/);

      // Ensure raw token is not stored in SQLite
      const storedRow = db.prepare('SELECT token_hash FROM sessions').get();
      assert.notEqual(storedRow.token_hash, session.token);

      // Valid session read
      const active = readSession(db, { headers: { cookie: `absm_session=${session.token}` } });
      assert.equal(active?.username, 'tester');
      assert.equal(active?.csrf, session.csrf);

      // Non-64-hex token ignored safely
      assert.equal(readSession(db, { headers: { cookie: 'absm_session=not-hex' } }), null);

      // Expired session automatically pruned
      db.prepare('UPDATE sessions SET expires_at = ?').run(
        new Date(Date.now() - 1000).toISOString(),
      );
      assert.equal(readSession(db, { headers: { cookie: `absm_session=${session.token}` } }), null);
      assert.equal(db.prepare('SELECT COUNT(*) AS c FROM sessions').get().c, 0);

      // Re-create & delete
      const s2 = createSession(db, userId);
      deleteSession(db, { headers: { cookie: `absm_session=${s2.token}` } });
      assert.equal(readSession(db, { headers: { cookie: `absm_session=${s2.token}` } }), null);
    } finally {
      db.close();
    }
  });
});

test('Unit (db): migrated_copy_v3 upgrades pre-v3 defaults without overwriting custom edits', async () => {
  await withTempPaths(({ dataDir, dbPath, uploadsDir }) => {
    const { db: db1 } = openDatabase({ dataDir, dbPath, uploadsDir });
    const now = new Date().toISOString();
    // Simulate legacy v2 state prior to v3 settings update
    db1.prepare("DELETE FROM meta WHERE key = 'migrated_copy_v3'").run();
    db1
      .prepare('UPDATE settings SET value = ?, updated_at = ? WHERE key = ?')
      .run('Sarfaraj Patel', now, 'ownerName');
    db1
      .prepare('UPDATE settings SET value = ?, updated_at = ? WHERE key = ?')
      .run(
        "A family break in Kashmir. A quiet week in the Maldives. Wherever you're going, we bring the route, stays and details together.",
        now,
        'heroLead',
      );
    db1
      .prepare('UPDATE settings SET value = ?, updated_at = ? WHERE key = ?')
      .run('Custom Studio Tagline', now, 'tagline');
    db1.close();

    const { db: db2 } = openDatabase({ dataDir, dbPath, uploadsDir });
    try {
      const settings = getSettings(db2);
      assert.equal(settings.ownerName, 'Sarfaraj Patel (Imran)');
      assert.ok(
        settings.heroLead.includes('Thoughtfully crafted holidays across India and worldwide'),
      );
      assert.equal(settings.tagline, 'Custom Studio Tagline');
    } finally {
      db2.close();
    }
  });
});

test('Unit (db): bootstrapAdminUser enforces password policy and production rules', async () => {
  await withTempPaths(({ dataDir, dbPath, uploadsDir }) => {
    const { db } = openDatabase({ dataDir, dbPath, uploadsDir });
    try {
      const savedUser = process.env.ADMIN_INITIAL_USERNAME;
      const savedPass = process.env.ADMIN_INITIAL_PASSWORD;
      try {
        delete process.env.ADMIN_INITIAL_USERNAME;
        delete process.env.ADMIN_INITIAL_PASSWORD;

        // Production without env credentials does not auto-generate an account
        assert.equal(bootstrapAdminUser(db, { dataDir, production: true }), null);

        // Short password rejected when env credentials are provided
        process.env.ADMIN_INITIAL_USERNAME = 'owner';
        process.env.ADMIN_INITIAL_PASSWORD = 'short';
        assert.throws(() => bootstrapAdminUser(db, { dataDir, production: true }), /at least 10/);

        // Local dev generates credential file
        delete process.env.ADMIN_INITIAL_USERNAME;
        delete process.env.ADMIN_INITIAL_PASSWORD;
        const devAdmin = bootstrapAdminUser(db, { dataDir, production: false });
        assert.equal(devAdmin?.source, 'dev-generated');
        assert.ok(existsSync(devAdmin.credFile));
        assert.ok(readFileSync(devAdmin.credFile, 'utf8').includes('USERNAME=sarfaraj'));

        // Subsequent bootstrap calls no-op cleanly
        assert.equal(bootstrapAdminUser(db, { dataDir, production: false }), null);
      } finally {
        if (savedUser !== undefined) process.env.ADMIN_INITIAL_USERNAME = savedUser;
        else delete process.env.ADMIN_INITIAL_USERNAME;
        if (savedPass !== undefined) process.env.ADMIN_INITIAL_PASSWORD = savedPass;
        else delete process.env.ADMIN_INITIAL_PASSWORD;
      }
    } finally {
      db.close();
    }
  });
});

test('Unit (db & client helpers): slugifyId, WhatsApp/Mailto URLs, and duration formatting', () => {
  assert.equal(slugifyId('  Leh-Ladakh & Pangong!  '), 'leh-ladakh-pangong');
  assert.match(slugifyId('---'), /^item-[a-f0-9]{6}$/);

  assert.equal(
    buildWhatsAppUrl('+91 99243-44033', 'Hello & Welcome'),
    'https://wa.me/919924344033?text=Hello%20%26%20Welcome',
  );
  assert.equal(
    buildMailtoUrl('absmholidays@gmail.com', 'Trip Plan'),
    'mailto:absmholidays@gmail.com?subject=Trip+Plan',
  );
  assert.equal(formatDuration(1), '1 day · 0 nights');
  assert.equal(formatDuration(6, 5), '6 days · 5 nights');

  const shortlistText = buildShortlistWhatsAppText(
    [
      {
        id: 'kerala',
        category: 'Domestic',
        destination: 'Kerala',
        title: 'Kerala Backwaters',
        days: 6,
        nights: 5,
        route: 'Kochi → Munnar → Alleppey',
        style: 'Nature & slow living',
        summary: 'Summary',
        image: '/images/kerala.webp',
        featured: true,
        published: true,
        sortOrder: 1,
        itinerary: [],
        inclusions: [],
        exclusions: [],
        notes: '',
      },
    ],
    'Sarfaraj Patel (Imran)',
  );
  assert.ok(shortlistText.includes('Sarfaraj Patel (Imran)'));
  assert.ok(shortlistText.includes('1. Kerala (6 days · 5 nights'));
});
