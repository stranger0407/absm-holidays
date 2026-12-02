import { randomUUID } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { isIP } from 'node:net';
import path from 'node:path';
import express from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import multer from 'multer';
import sharp from 'sharp';
import { z } from 'zod';
import {
  createSession,
  deleteSession,
  formatSessionCookie,
  readSession,
  verifyPassword,
} from './auth.js';
import {
  PACKAGE_CATEGORIES,
  PACKAGE_STYLES,
  SERVICE_ICONS,
  TRAVEL_MOODS,
} from './catalog-content.js';
import {
  bootstrapAdminUser,
  createInquiry,
  deleteInquiry,
  deletePackage,
  deleteService,
  getPackage,
  getService,
  getSettings,
  listInquiries,
  listPackages,
  listServices,
  openDatabase,
  savePackage,
  saveService,
  updateInquiryStatus,
  updateSettings,
  upsertAdminUser,
} from './db.js';

const text = (min, max) => z.string().trim().min(min).max(max);
const optionalText = (max) => z.string().trim().max(max).default('');

const imageField = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (/^\/(images|uploads)\/[a-zA-Z0-9._-]+\.(webp|png|jpe?g)$/.test(val)) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Image must be a local /images/ or /uploads/ asset or a valid https:// URL.');

const packageSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .max(64)
    .optional(),
  category: z.enum(PACKAGE_CATEGORIES),
  destination: text(2, 80),
  title: text(2, 120),
  days: z.number().int().min(1).max(30),
  nights: z.number().int().min(0).max(29).optional(),
  route: text(2, 200),
  style: z.enum(PACKAGE_STYLES),
  summary: text(10, 600),
  image: imageField,
  featured: z.boolean(),
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
  itinerary: z
    .array(
      z.object({
        day: z.number().int().min(1).max(30),
        title: text(2, 140),
        description: text(5, 1500),
      }),
    )
    .min(1)
    .max(30),
  inclusions: z.array(text(2, 300)).max(25),
  exclusions: z.array(text(2, 300)).max(25),
  notes: optionalText(1500),
});

const serviceSchema = z.object({
  id: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .max(64)
    .optional(),
  name: text(2, 100),
  subtitle: text(4, 180),
  description: text(10, 1200),
  icon: z.enum(SERVICE_ICONS),
  assistance: z.array(text(2, 240)).min(1).max(16),
  image: imageField,
  published: z.boolean(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

const inquirySchema = z.object({
  name: text(2, 100),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{8,22}$/, 'Enter a valid phone or WhatsApp number.'),
  email: z.union([z.email().max(254), z.literal('')]).default(''),
  interest: optionalText(140),
  travelDate: optionalText(40),
  travellers: z.coerce.number().int().min(1).max(200).default(2),
  notes: optionalText(2500),
  consent: z.literal(true, { error: 'Please confirm permission to contact you.' }),
  website: z.string().max(200).optional(),
});

const inquiryStatusSchema = z.object({
  status: z.enum(['New', 'Contacted', 'Planning', 'Closed']),
});

const settingsSchema = z.object({
  businessName: text(2, 80),
  tagline: text(2, 140),
  ownerName: text(2, 80),
  ownerRole: text(2, 100),
  phoneDisplay: text(6, 30),
  phoneHref: z
    .string()
    .trim()
    .regex(/^\+?\d{8,18}$/),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{8,18}$/),
  email: z.email().max(254),
  location: text(2, 160),
  officeHours: text(2, 160),
  heroOverline: text(2, 100),
  heroLead: text(10, 400),
  ownerStory: text(10, 2000),
  responsePromise: text(5, 300),
  imageDisclosure: text(5, 600),
});

const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(10, 'New password must be at least 10 characters.').max(200),
});

function detectImageSignature(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }
  return null;
}

export async function createApp({
  dataDir,
  dbPath,
  uploadsDir,
  production = false,
  appOrigin = process.env.APP_ORIGIN || process.env.PUBLIC_URL || 'http://localhost:3000',
  trustProxy = process.env.TRUST_PROXY === '1',
  rateLimits = true,
} = {}) {
  const storage = openDatabase({ dataDir, dbPath, uploadsDir });
  const { db } = storage;
  const app = express();

  const origin = new URL(appOrigin).origin;
  const isHttps = origin.startsWith('https://');
  if (production && !isHttps && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    throw new Error('Production APP_ORIGIN must use HTTPS.');
  }

  const bootstrapResult = bootstrapAdminUser(db, { dataDir: storage.dataDir, production });
  if (bootstrapResult?.source === 'dev-generated') {
    console.log(
      `[ABSM Holidays] First-run dev admin created for user "${bootstrapResult.username}". Credentials saved to: ${bootstrapResult.credFile}`,
    );
  }

  app.disable('x-powered-by');
  if (trustProxy) app.set('trust proxy', 1);

  app.use(
    helmet({
      contentSecurityPolicy: production
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'"],
              imgSrc: ["'self'", 'blob:', 'data:', 'https:'],
              connectSrc: ["'self'"],
              fontSrc: ["'self'"],
              objectSrc: ["'none'"],
              frameAncestors: ["'none'"],
              upgradeInsecureRequests: isHttps ? [] : null,
            },
          }
        : false,
      strictTransportSecurity: production && isHttps ? undefined : false,
      crossOriginEmbedderPolicy: false,
    }),
  );

  app.use(
    '/uploads',
    express.static(storage.uploadsDir, {
      fallthrough: false,
      maxAge: '7d',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    }),
  );
  app.use('/uploads', (_err, _req, res, _next) => {
    res.status(404).json({ error: 'Uploaded asset not found.' });
  });

  app.use(express.json({ limit: '128kb' }));

  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      const reqOrigin = req.get('origin');
      if (reqOrigin !== origin) {
        return res
          .status(403)
          .json({ error: 'Request origin is not allowed. Refresh the page and try again.' });
      }
    }
    next();
  });

  const clientKey = (req) => {
    const raw = req.ip || req.socket?.remoteAddress || '';
    let ip = raw;
    if (!isIP(ip)) {
      const bracketed = raw.match(/^\[([^\]]+)\]:\d+$/);
      if (bracketed && isIP(bracketed[1])) ip = bracketed[1];
      else {
        const v4 = raw.match(/^([^:]+):\d+$/);
        if (v4 && isIP(v4[1]) === 4) ip = v4[1];
      }
    }
    return isIP(ip) ? ipKeyGenerator(ip) : raw;
  };

  const makeLimit = (max, windowMs, message) =>
    rateLimit({
      windowMs,
      limit: max,
      keyGenerator: clientKey,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      message: { error: message },
      skip: () => !rateLimits,
    });

  app.use('/api', makeLimit(400, 15 * 60_000, 'Too many requests. Please try again shortly.'));

  const requireAdmin = (req, res, next) => {
    req.session = readSession(db, req);
    if (!req.session) {
      return res.status(401).json({ error: 'Please sign in to access the owner workspace.' });
    }
    if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
      if (req.get('x-csrf-token') !== req.session.csrf) {
        return res
          .status(403)
          .json({ error: 'Security token expired. Refresh the page and try again.' });
      }
    }
    next();
  };

  const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  });

  // Public API routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  app.get('/api/bootstrap', (_req, res) => {
    const settings = getSettings(db);
    const packages = listPackages(db, { includeDrafts: false });
    const services = listServices(db, { includeDrafts: false });
    res.json({
      settings,
      packages,
      services,
      moods: TRAVEL_MOODS,
      categories: PACKAGE_CATEGORIES,
      styles: PACKAGE_STYLES,
    });
  });

  app.get('/api/packages', (_req, res) => {
    res.json({ packages: listPackages(db, { includeDrafts: false }) });
  });

  app.get('/api/packages/:id', (req, res) => {
    const pkg = getPackage(db, req.params.id, { includeDrafts: false });
    if (!pkg) return res.status(404).json({ error: 'Package not found.' });
    res.json({ package: pkg });
  });

  app.get('/api/services', (_req, res) => {
    res.json({ services: listServices(db, { includeDrafts: false }) });
  });

  app.get('/api/services/:id', (req, res) => {
    const svc = getService(db, req.params.id, { includeDrafts: false });
    if (!svc) return res.status(404).json({ error: 'Service not found.' });
    res.json({ service: svc });
  });

  app.post(
    '/api/inquiries',
    makeLimit(
      25,
      15 * 60_000,
      'Too many inquiries submitted. Please call or WhatsApp Sarfaraj directly.',
    ),
    (req, res) => {
      const parsed = inquirySchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Please check your inquiry details.',
        });
      }
      if (parsed.data.website && parsed.data.website.trim().length > 0) {
        return res.status(201).json({
          inquiry: {
            reference: 'ABSM-RECEIVED',
            name: parsed.data.name,
            status: 'New',
          },
        });
      }
      const created = createInquiry(db, parsed.data);
      res.status(201).json({
        inquiry: {
          id: created.id,
          reference: created.reference,
          name: created.name,
          interest: created.interest,
          travellers: created.travellers,
          status: created.status,
          createdAt: created.createdAt,
        },
      });
    },
  );

  // Admin auth routes
  app.post(
    '/api/admin/login',
    makeLimit(15, 15 * 60_000, 'Too many sign-in attempts. Please wait a few minutes.'),
    (req, res) => {
      const schema = z.object({
        username: text(1, 64),
        password: z.string().min(1).max(200),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: 'Enter your username and password.' });
      }
      const user = db
        .prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?')
        .get(parsed.data.username);
      if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
        return res.status(401).json({ error: 'Invalid username or password.' });
      }
      const session = createSession(db, user.id);
      res.setHeader(
        'Set-Cookie',
        formatSessionCookie(session.token, {
          maxAge: session.maxAgeSeconds,
          secure: production && isHttps,
        }),
      );
      res.json({
        user: { username: user.username, role: user.role },
        csrf: session.csrf,
      });
    },
  );

  app.post('/api/admin/logout', requireAdmin, (req, res) => {
    deleteSession(db, req);
    res.setHeader(
      'Set-Cookie',
      formatSessionCookie('', { maxAge: 0, secure: production && isHttps }),
    );
    res.json({ ok: true });
  });

  app.get('/api/admin/session', (req, res) => {
    const session = readSession(db, req);
    if (!session) {
      return res.json({ authenticated: false });
    }
    res.json({
      authenticated: true,
      user: { username: session.username, role: session.role },
      csrf: session.csrf,
    });
  });

  app.get('/api/admin/me', requireAdmin, (req, res) => {
    res.json({
      authenticated: true,
      user: { username: req.session.username, role: req.session.role },
      csrf: req.session.csrf,
    });
  });

  app.get('/api/admin/dashboard', requireAdmin, (req, res) => {
    const settings = getSettings(db);
    const packages = listPackages(db, { includeDrafts: true });
    const services = listServices(db, { includeDrafts: true });
    const inquiries = listInquiries(db);
    res.json({
      user: { username: req.session.username, role: req.session.role },
      csrf: req.session.csrf,
      settings,
      packages,
      services,
      inquiries,
      stats: {
        totalPackages: packages.length,
        publishedPackages: packages.filter((p) => p.published).length,
        totalServices: services.length,
        publishedServices: services.filter((s) => s.published).length,
        totalInquiries: inquiries.length,
        newInquiries: inquiries.filter((i) => i.status === 'New').length,
      },
    });
  });

  app.post('/api/admin/packages', requireAdmin, (req, res) => {
    const parsed = packageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid package details.',
      });
    }
    const created = savePackage(db, parsed.data);
    res.status(201).json({ package: created });
  });

  app.put('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const existing = getPackage(db, req.params.id, { includeDrafts: true });
    if (!existing) return res.status(404).json({ error: 'Package not found.' });
    const parsed = packageSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid package details.',
      });
    }
    const updated = savePackage(db, parsed.data, req.params.id);
    res.json({ package: updated });
  });

  app.delete('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const deleted = deletePackage(db, req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Package not found.' });
    res.json({ ok: true });
  });

  app.post('/api/admin/services', requireAdmin, (req, res) => {
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid service details.',
      });
    }
    const created = saveService(db, parsed.data);
    res.status(201).json({ service: created });
  });

  app.put('/api/admin/services/:id', requireAdmin, (req, res) => {
    const existing = getService(db, req.params.id, { includeDrafts: true });
    if (!existing) return res.status(404).json({ error: 'Service not found.' });
    const parsed = serviceSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid service details.',
      });
    }
    const updated = saveService(db, parsed.data, req.params.id);
    res.json({ service: updated });
  });

  app.delete('/api/admin/services/:id', requireAdmin, (req, res) => {
    const deleted = deleteService(db, req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Service not found.' });
    res.json({ ok: true });
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const parsed = inquiryStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }
    const updated = updateInquiryStatus(db, req.params.id, parsed.data.status);
    if (!updated) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ inquiry: updated });
  });

  app.delete('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
    const deleted = deleteInquiry(db, req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Inquiry not found.' });
    res.json({ ok: true });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const parsed = settingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid settings.',
      });
    }
    const updated = updateSettings(db, parsed.data);
    res.json({ settings: updated });
  });

  app.put('/api/admin/password', requireAdmin, (req, res) => {
    const parsed = passwordChangeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Invalid password input.',
      });
    }
    const user = db
      .prepare('SELECT id, username, password_hash FROM users WHERE id = ?')
      .get(req.session.userId);
    if (!user || !verifyPassword(parsed.data.currentPassword, user.password_hash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    upsertAdminUser(db, user.username, parsed.data.newPassword);
    const session = createSession(db, user.id);
    res.setHeader(
      'Set-Cookie',
      formatSessionCookie(session.token, {
        maxAge: session.maxAgeSeconds,
        secure: production && isHttps,
      }),
    );
    res.json({ ok: true, csrf: session.csrf });
  });

  app.post('/api/admin/uploads', requireAdmin, (req, res) => {
    upload.single('image')(req, res, async (err) => {
      if (err) {
        return res.status(400).json({
          error:
            err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 5 MB or smaller.' : 'Upload failed.',
        });
      }
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({ error: 'Choose a JPEG, PNG, or WebP image file.' });
      }
      const sig = detectImageSignature(req.file.buffer);
      if (!sig) {
        return res.status(400).json({
          error: 'Unsupported file signature. Upload a genuine JPEG, PNG, or WebP image.',
        });
      }
      try {
        const processed = await sharp(req.file.buffer)
          .rotate()
          .resize({ width: 1600, height: 1200, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 84 })
          .toBuffer();
        const filename = `${randomUUID()}.webp`;
        const target = path.join(storage.uploadsDir, filename);
        await writeFile(target, processed);
        res.status(201).json({ url: `/uploads/${filename}`, mime: sig });
      } catch {
        res.status(400).json({ error: 'Could not decode image file.' });
      }
    });
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  return { app, db, storage };
}
