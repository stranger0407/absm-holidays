import { randomBytes, randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { passwordHash } from './auth.js';
import { INITIAL_PACKAGES, INITIAL_SERVICES, INITIAL_SETTINGS } from './catalog-content.js';

const ALLOWED_JOURNAL_MODES = new Set(['WAL', 'DELETE', 'TRUNCATE', 'PERSIST', 'MEMORY']);

export function resolveStoragePaths(options = {}) {
  const dataDir = path.resolve(options.dataDir || process.env.DATA_DIR || 'data');
  const dbPath = path.resolve(
    options.dbPath || process.env.DB_PATH || path.join(dataDir, 'absm.sqlite'),
  );
  const uploadsDir = path.resolve(
    options.uploadsDir || process.env.UPLOADS_DIR || path.join(dataDir, 'uploads'),
  );
  return { dataDir, dbPath, uploadsDir };
}

export function openDatabase(options = {}) {
  const { dataDir, dbPath, uploadsDir } = resolveStoragePaths(options);
  mkdirSync(dataDir, { recursive: true });
  mkdirSync(path.dirname(dbPath), { recursive: true });
  mkdirSync(uploadsDir, { recursive: true });

  const db = new DatabaseSync(dbPath);
  const requestedMode = (process.env.SQLITE_JOURNAL_MODE || 'WAL').toUpperCase();
  const journalMode = ALLOWED_JOURNAL_MODES.has(requestedMode) ? requestedMode : 'WAL';
  db.exec(`PRAGMA journal_mode = ${journalMode};`);
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec('PRAGMA foreign_keys = ON;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS packages (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      destination TEXT NOT NULL,
      title TEXT NOT NULL,
      days INTEGER NOT NULL,
      nights INTEGER NOT NULL,
      route TEXT NOT NULL,
      style TEXT NOT NULL,
      summary TEXT NOT NULL,
      image TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 100,
      itinerary_json TEXT NOT NULL,
      inclusions_json TEXT NOT NULL,
      exclusions_json TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      assistance_json TEXT NOT NULL,
      image TEXT NOT NULL,
      published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 100,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id TEXT PRIMARY KEY,
      reference TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      interest TEXT NOT NULL DEFAULT '',
      travel_date TEXT NOT NULL DEFAULT '',
      travellers INTEGER NOT NULL DEFAULT 2,
      notes TEXT NOT NULL DEFAULT '',
      consent INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'New',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      csrf_token TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  ensureSeeded(db);
  return { db, dataDir, dbPath, uploadsDir };
}

export function ensureSeeded(db) {
  const now = new Date().toISOString();
  const seeded = db.prepare("SELECT value FROM meta WHERE key = 'seeded_catalog_v1'").get();
  if (!seeded) {
    db.exec('BEGIN');
    try {
      const insertSetting = db.prepare(
        'INSERT OR IGNORE INTO settings (key, value, updated_at) VALUES (?, ?, ?)',
      );
      for (const [key, value] of Object.entries(INITIAL_SETTINGS)) {
        insertSetting.run(key, String(value), now);
      }

      const insertPkg = db.prepare(
        `INSERT OR IGNORE INTO packages (
          id, category, destination, title, days, nights, route, style, summary, image,
          featured, published, sort_order, itinerary_json, inclusions_json, exclusions_json,
          notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const pkg of INITIAL_PACKAGES) {
        insertPkg.run(
          pkg.id,
          pkg.category,
          pkg.destination,
          pkg.title,
          pkg.days,
          pkg.nights,
          pkg.route,
          pkg.style,
          pkg.summary,
          pkg.image,
          pkg.featured ? 1 : 0,
          pkg.published ? 1 : 0,
          pkg.sortOrder ?? 100,
          JSON.stringify(pkg.itinerary),
          JSON.stringify(pkg.inclusions),
          JSON.stringify(pkg.exclusions),
          pkg.notes || '',
          now,
          now,
        );
      }

      const insertSvc = db.prepare(
        `INSERT OR IGNORE INTO services (
          id, name, subtitle, description, icon, assistance_json, image,
          published, sort_order, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      );
      for (const svc of INITIAL_SERVICES) {
        insertSvc.run(
          svc.id,
          svc.name,
          svc.subtitle,
          svc.description,
          svc.icon,
          JSON.stringify(svc.assistance),
          svc.image,
          svc.published ? 1 : 0,
          svc.sortOrder ?? 100,
          now,
          now,
        );
      }

      db.prepare(
        "INSERT OR REPLACE INTO meta (key, value) VALUES ('seeded_catalog_v1', '1')",
      ).run();
      db.prepare(
        "INSERT OR REPLACE INTO meta (key, value) VALUES ('migrated_service_images_v2', '1')",
      ).run();
      db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('migrated_copy_v2', '1')").run();
      db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('migrated_copy_v3', '1')").run();
      db.exec('COMMIT');
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  const migratedV2 = db
    .prepare("SELECT value FROM meta WHERE key = 'migrated_service_images_v2'")
    .get();
  if (!migratedV2) {
    const oldDefaults = {
      'tour-packages': '/images/kashmir.webp',
      'hotel-reservation': '/images/rajasthan.webp',
      'flight-booking': '/images/dubai.webp',
      'train-bus-booking': '/images/himachal.webp',
      'cruise-booking': '/images/singapore.webp',
      'passport-assistance': '/images/about-planning.webp',
      'travel-insurance': '/images/uzbekistan.webp',
      'visa-forex': '/images/japan.webp',
    };
    const updateImg = db.prepare('UPDATE services SET image = ? WHERE id = ? AND image = ?');
    for (const svc of INITIAL_SERVICES) {
      if (oldDefaults[svc.id]) {
        updateImg.run(svc.image, svc.id, oldDefaults[svc.id]);
      }
    }
    db.prepare(
      "INSERT OR REPLACE INTO meta (key, value) VALUES ('migrated_service_images_v2', '1')",
    ).run();
  }

  const migratedCopyV2 = db.prepare("SELECT value FROM meta WHERE key = 'migrated_copy_v2'").get();
  if (!migratedCopyV2) {
    const oldSubtitles = {
      'tour-packages': 'Tailor-made holidays paced around your dates and travel style',
      'hotel-reservation': 'Verified resorts, boutique heritage stays & family rooms',
      'flight-booking': 'Domestic & international airfares with sensible connections',
      'train-bus-booking': 'Point-to-point rail reservations and comfortable Volvo coaches',
      'cruise-booking': 'Ocean sailings, river cruises & family deck holidays',
      'passport-assistance': 'Guided fresh applications, renewals and appointment preparation',
      'travel-insurance': 'Medical, baggage and trip-interruption cover tailored to destination',
      'visa-forex': 'Tourist e-visas, embassy file checks and travel currency support',
    };
    const updateSub = db.prepare('UPDATE services SET subtitle = ? WHERE id = ? AND subtitle = ?');
    const updateDesc = db.prepare(
      'UPDATE services SET description = ? WHERE id = ? AND subtitle = ?',
    );
    for (const svc of INITIAL_SERVICES) {
      if (oldSubtitles[svc.id]) {
        updateDesc.run(svc.description, svc.id, oldSubtitles[svc.id]);
        updateSub.run(svc.subtitle, svc.id, oldSubtitles[svc.id]);
      }
    }
    const oldStory =
      'ABSM Holidays is led directly by Sarfaraj Patel with a simple rule: listen carefully before suggesting a route. Rather than pushing pre-packaged templates or automated checkout carts, every holiday, hotel, flight, visa and passport request goes through personal conversation so dates, pacing, food preferences and logistics actually fit the people travelling.';
    db.prepare('UPDATE settings SET value = ? WHERE key = ? AND value = ?').run(
      INITIAL_SETTINGS.ownerStory,
      'ownerStory',
      oldStory,
    );
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('migrated_copy_v2', '1')").run();
  }

  const migratedCopyV3 = db.prepare("SELECT value FROM meta WHERE key = 'migrated_copy_v3'").get();
  if (!migratedCopyV3) {
    db.prepare('UPDATE settings SET value = ? WHERE key = ? AND value = ?').run(
      INITIAL_SETTINGS.ownerName,
      'ownerName',
      'Sarfaraj Patel',
    );
    db.prepare('UPDATE settings SET value = ? WHERE key = ? AND value = ?').run(
      INITIAL_SETTINGS.ownerStory,
      'ownerStory',
      'Every trip at ABSM Holidays is planned personally by Sarfaraj Patel—from route pacing and verified stays to flights, visas, and travel insurance—so everything is settled cleanly in one conversation before you travel.',
    );
    db.prepare('UPDATE settings SET value = ? WHERE key = ? AND value = ?').run(
      INITIAL_SETTINGS.heroLead,
      'heroLead',
      "A family break in Kashmir. A quiet week in the Maldives. Wherever you're going, we bring the route, stays and details together.",
    );
    db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES ('migrated_copy_v3', '1')").run();
  }
}

export function bootstrapAdminUser(db, { dataDir, production }) {
  const existingCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (existingCount > 0) return null;

  const initUser = process.env.ADMIN_INITIAL_USERNAME?.trim();
  const initPass = process.env.ADMIN_INITIAL_PASSWORD;

  if (initUser && initPass) {
    if (initPass.length < 10) {
      throw new Error('ADMIN_INITIAL_PASSWORD must be at least 10 characters.');
    }
    const now = new Date().toISOString();
    db.prepare(
      'INSERT INTO users (id, username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).run(randomUUID(), initUser, passwordHash(initPass), 'owner', now, now);
    return { username: initUser, source: 'env' };
  }

  if (production) {
    return null;
  }

  // Local development first-run: generate fresh random credentials and store privately out of VCS
  const username = 'sarfaraj';
  const generatedPassword = randomBytes(12).toString('base64url');
  const now = new Date().toISOString();
  db.prepare(
    'INSERT INTO users (id, username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(randomUUID(), username, passwordHash(generatedPassword), 'owner', now, now);

  const credFile = path.join(dataDir, 'dev-admin-credentials.txt');
  const content = [
    '# Local development ABSM Holidays owner credentials (auto-generated on first run)',
    `USERNAME=${username}`,
    `PASSWORD=${generatedPassword}`,
    `CREATED_AT=${now}`,
    '',
  ].join('\n');
  writeFileSync(credFile, content, { encoding: 'utf8', mode: 0o600 });
  return { username, password: generatedPassword, credFile, source: 'dev-generated' };
}

export function upsertAdminUser(db, username, password) {
  const now = new Date().toISOString();
  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?').run(
      passwordHash(password),
      now,
      existing.id,
    );
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(existing.id);
    return { id: existing.id, username, created: false };
  }
  const id = randomUUID();
  db.prepare(
    'INSERT INTO users (id, username, password_hash, role, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
  ).run(id, username, passwordHash(password), 'owner', now, now);
  return { id, username, created: true };
}

function safeJsonParse(raw, fallback) {
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapPackageRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    category: row.category,
    destination: row.destination,
    title: row.title,
    days: row.days,
    nights: row.nights,
    route: row.route,
    style: row.style,
    summary: row.summary,
    image: row.image,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sortOrder: row.sort_order,
    itinerary: safeJsonParse(row.itinerary_json, []),
    inclusions: safeJsonParse(row.inclusions_json, []),
    exclusions: safeJsonParse(row.exclusions_json, []),
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapServiceRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    subtitle: row.subtitle,
    description: row.description,
    icon: row.icon,
    assistance: safeJsonParse(row.assistance_json, []),
    image: row.image,
    published: Boolean(row.published),
    sortOrder: row.sort_order,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapInquiryRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    reference: row.reference,
    name: row.name,
    phone: row.phone,
    email: row.email,
    interest: row.interest,
    travelDate: row.travel_date,
    travellers: row.travellers,
    notes: row.notes,
    consent: Boolean(row.consent),
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function getSettings(db) {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const result = { ...INITIAL_SETTINGS };
  for (const row of rows) {
    if (row.key in result) {
      result[row.key] = row.value;
    }
  }
  return result;
}

export function updateSettings(db, patch) {
  const now = new Date().toISOString();
  const stmt = db.prepare(
    'INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
  );
  db.exec('BEGIN');
  try {
    for (const [key, value] of Object.entries(patch)) {
      if (key in INITIAL_SETTINGS && typeof value === 'string') {
        stmt.run(key, value.trim(), now);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return getSettings(db);
}

export function listPackages(db, { includeDrafts = false } = {}) {
  const sql = includeDrafts
    ? 'SELECT * FROM packages ORDER BY featured DESC, sort_order ASC, destination ASC'
    : 'SELECT * FROM packages WHERE published = 1 ORDER BY featured DESC, sort_order ASC, destination ASC';
  return db.prepare(sql).all().map(mapPackageRow);
}

export function getPackage(db, id, { includeDrafts = false } = {}) {
  const row = includeDrafts
    ? db.prepare('SELECT * FROM packages WHERE id = ?').get(id)
    : db.prepare('SELECT * FROM packages WHERE id = ? AND published = 1').get(id);
  return mapPackageRow(row);
}

export function savePackage(db, input, existingId = null) {
  const now = new Date().toISOString();
  const id = existingId || input.id || slugifyId(input.destination || input.title);
  const existing = db
    .prepare('SELECT id, created_at, sort_order FROM packages WHERE id = ?')
    .get(id);

  let finalId = id;
  if (!existingId && existing) {
    finalId = `${id}-${randomBytes(2).toString('hex')}`;
  }

  const days = Number(input.days);
  const nights = input.nights !== undefined ? Number(input.nights) : Math.max(0, days - 1);
  const sortOrder =
    input.sortOrder ??
    existing?.sort_order ??
    db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM packages').get().next;

  if (existing && existingId) {
    db.prepare(
      `UPDATE packages SET
        category = ?, destination = ?, title = ?, days = ?, nights = ?, route = ?,
        style = ?, summary = ?, image = ?, featured = ?, published = ?, sort_order = ?,
        itinerary_json = ?, inclusions_json = ?, exclusions_json = ?, notes = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      input.category,
      input.destination,
      input.title,
      days,
      nights,
      input.route,
      input.style,
      input.summary,
      input.image,
      input.featured ? 1 : 0,
      input.published ? 1 : 0,
      sortOrder,
      JSON.stringify(input.itinerary),
      JSON.stringify(input.inclusions),
      JSON.stringify(input.exclusions),
      input.notes || '',
      now,
      existingId,
    );
    return getPackage(db, existingId, { includeDrafts: true });
  }

  db.prepare(
    `INSERT INTO packages (
      id, category, destination, title, days, nights, route, style, summary, image,
      featured, published, sort_order, itinerary_json, inclusions_json, exclusions_json,
      notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    finalId,
    input.category,
    input.destination,
    input.title,
    days,
    nights,
    input.route,
    input.style,
    input.summary,
    input.image,
    input.featured ? 1 : 0,
    input.published ? 1 : 0,
    sortOrder,
    JSON.stringify(input.itinerary),
    JSON.stringify(input.inclusions),
    JSON.stringify(input.exclusions),
    input.notes || '',
    now,
    now,
  );
  return getPackage(db, finalId, { includeDrafts: true });
}

export function deletePackage(db, id) {
  const res = db.prepare('DELETE FROM packages WHERE id = ?').run(id);
  return res.changes > 0;
}

export function listServices(db, { includeDrafts = false } = {}) {
  const sql = includeDrafts
    ? 'SELECT * FROM services ORDER BY sort_order ASC, name ASC'
    : 'SELECT * FROM services WHERE published = 1 ORDER BY sort_order ASC, name ASC';
  return db.prepare(sql).all().map(mapServiceRow);
}

export function getService(db, id, { includeDrafts = false } = {}) {
  const row = includeDrafts
    ? db.prepare('SELECT * FROM services WHERE id = ?').get(id)
    : db.prepare('SELECT * FROM services WHERE id = ? AND published = 1').get(id);
  return mapServiceRow(row);
}

export function saveService(db, input, existingId = null) {
  const now = new Date().toISOString();
  const id = existingId || input.id || slugifyId(input.name);
  const existing = db.prepare('SELECT id, sort_order FROM services WHERE id = ?').get(id);
  let finalId = id;
  if (!existingId && existing) {
    finalId = `${id}-${randomBytes(2).toString('hex')}`;
  }
  const sortOrder =
    input.sortOrder ??
    existing?.sort_order ??
    db.prepare('SELECT COALESCE(MAX(sort_order), 0) + 1 AS next FROM services').get().next;

  if (existing && existingId) {
    db.prepare(
      `UPDATE services SET
        name = ?, subtitle = ?, description = ?, icon = ?, assistance_json = ?,
        image = ?, published = ?, sort_order = ?, updated_at = ?
       WHERE id = ?`,
    ).run(
      input.name,
      input.subtitle,
      input.description,
      input.icon,
      JSON.stringify(input.assistance),
      input.image,
      input.published ? 1 : 0,
      sortOrder,
      now,
      existingId,
    );
    return getService(db, existingId, { includeDrafts: true });
  }

  db.prepare(
    `INSERT INTO services (
      id, name, subtitle, description, icon, assistance_json, image,
      published, sort_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    finalId,
    input.name,
    input.subtitle,
    input.description,
    input.icon,
    JSON.stringify(input.assistance),
    input.image,
    input.published ? 1 : 0,
    sortOrder,
    now,
    now,
  );
  return getService(db, finalId, { includeDrafts: true });
}

export function deleteService(db, id) {
  const res = db.prepare('DELETE FROM services WHERE id = ?').run(id);
  return res.changes > 0;
}

export function listInquiries(db) {
  return db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all().map(mapInquiryRow);
}

export function createInquiry(db, input) {
  const now = new Date().toISOString();
  const id = randomUUID();
  const refPrefix = 'ABSM';
  const refSuffix = randomBytes(3).toString('hex').toUpperCase();
  const reference = `${refPrefix}-${refSuffix}`;

  db.prepare(
    `INSERT INTO inquiries (
      id, reference, name, phone, email, interest, travel_date, travellers, notes,
      consent, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)`,
  ).run(
    id,
    reference,
    input.name,
    input.phone,
    input.email || '',
    input.interest || '',
    input.travelDate || '',
    Number(input.travellers),
    input.notes || '',
    1,
    now,
    now,
  );
  return mapInquiryRow(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id));
}

export function updateInquiryStatus(db, id, status) {
  const now = new Date().toISOString();
  const res = db
    .prepare('UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?')
    .run(status, now, id);
  if (res.changes === 0) return null;
  return mapInquiryRow(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id));
}

export function deleteInquiry(db, id) {
  const res = db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  return res.changes > 0;
}

export function slugifyId(input) {
  return (
    String(input || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 64) || `item-${randomBytes(3).toString('hex')}`
  );
}

export function isValidDatabaseFile(filePath) {
  return existsSync(filePath);
}
