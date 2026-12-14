import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { createApp } from '../server/app.js';

const tempRoot = mkdtempSync(path.join(os.tmpdir(), 'absm-browser-'));
const dataDir = path.join(tempRoot, 'data');
const dbPath = path.join(tempRoot, 'db', 'absm.sqlite');
const uploadsDir = path.join(tempRoot, 'uploads');

process.env.ADMIN_INITIAL_USERNAME = 'sarfaraj';
process.env.ADMIN_INITIAL_PASSWORD = 'VerifyBrowserPass123!';

const { app, db } = await createApp({
  dataDir,
  dbPath,
  uploadsDir,
  production: true,
  appOrigin: 'http://127.0.0.1:0',
  rateLimits: false,
});

// Mount static dist for full production SPA verification
import express from 'express';
app.use(express.static(path.resolve('dist'), { index: false }));
app.get(
  [
    '/',
    '/destinations',
    '/package/:id',
    '/services',
    '/service/:id',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/admin',
    '/admin/*path',
  ],
  (_req, res) => res.sendFile(path.resolve('dist/index.html')),
);

const server = await new Promise((resolve) => {
  const s = app.listen(0, '127.0.0.1', () => resolve(s));
});
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

// Re-create app? Wait: origin check requires exact appOrigin! Let's restart with exact baseUrl!
await new Promise((resolve) => server.close(resolve));
db.close();

const { app: prodApp, db: prodDb } = await createApp({
  dataDir,
  dbPath,
  uploadsDir,
  production: true,
  appOrigin: baseUrl,
  rateLimits: false,
});
prodApp.use(express.static(path.resolve('dist'), { index: false }));
prodApp.get(
  [
    '/',
    '/destinations',
    '/package/:id',
    '/services',
    '/service/:id',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/admin',
    '/admin/*path',
  ],
  (_req, res) => res.sendFile(path.resolve('dist/index.html')),
);
const prodServer = await new Promise((resolve) => {
  const s = prodApp.listen(port, '127.0.0.1', () => resolve(s));
});

const browser = await chromium.launch();
const report = {
  baseUrl,
  viewports: [],
  checks: [],
};

try {
  // 1. Desktop 1440px checks + screenshots
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'docs/preview-home-fold-1440.png', fullPage: false });
  await page.screenshot({ path: 'docs/preview-home-1440.png', fullPage: true });

  // Verify no horizontal overflow at 1440
  const scroll1440 = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  assert.ok(
    scroll1440.scrollWidth <= scroll1440.clientWidth,
    `Horizontal overflow at 1440: ${JSON.stringify(scroll1440)}`,
  );
  report.viewports.push({ width: 1440, ...scroll1440 });

  // Verify updated hero headline, intro sentence, tour types badges, absence of "Popular in India" strip, and 10 Domestic + 16 International counts
  const heroText = await page.locator('.hero-section').innerText();
  assert.ok(heroText.includes('India & International'));
  assert.ok(heroText.includes('From breathtaking destinations across India'));
  assert.ok(heroText.includes('ABSM Holidays !!!'));
  for (const tourType of [
    'Family Tour',
    'Group Tour',
    'Honeymoon Tour',
    'Corporate Tour',
    'Education Tour',
    'Customize Tour',
  ]) {
    assert.ok(heroText.includes(tourType), `Missing tour type in hero: ${tourType}`);
  }
  assert.equal(await page.locator('.hero-tour-badge').count(), 6);
  assert.equal(await page.locator('.hero-lead').count(), 0);
  assert.equal(await page.locator('.quick-links-bar').count(), 0);
  assert.equal(await page.getByText('Popular in India').count(), 0);

  const finderTabsText = await page.locator('.finder-card').innerText();
  assert.ok(finderTabsText.includes('10') && finderTabsText.includes('16'));
  report.checks.push('Homepage shows 10 India and 16 International counts');

  await page.goto(`${baseUrl}/destinations?category=Domestic`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'docs/preview-destinations-1440.png', fullPage: false });

  await page.goto(`${baseUrl}/services`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: 'docs/preview-services-1440.png', fullPage: false });

  // Search "Munnar" -> opens Kerala
  await page.goto(`${baseUrl}/destinations`, { waitUntil: 'networkidle' });
  await page.fill('#cat-search', 'Munnar');
  await page.waitForSelector('.catalogue-grid .package-card:has-text("Kerala")');
  const keralaCardText = await page.locator('.catalogue-grid').innerText();
  assert.ok(keralaCardText.includes('Kerala'));
  assert.ok(keralaCardText.includes('Kochi → Munnar → Alleppey'));
  assert.ok(!keralaCardText.includes("Combine Kochi's historic streets"));
  report.checks.push('Catalogue search "Munnar" surfaces Kerala card without summary paragraph');

  await page.click('.catalogue-grid a:has-text("View itinerary")');
  await page.waitForURL('**/package/kerala');
  await page.waitForSelector('h1:has-text("Kerala")');
  const detailText = await page.locator('main').innerText();
  assert.ok(
    detailText.includes(
      "Combine Kochi's historic streets, the tea-growing hills of Munnar and a backwater stay around Alleppey.",
    ),
  );
  assert.equal(await page.locator('.day-trigger').count(), 6);
  const day1Expanded = await page.locator('.day-trigger').first().getAttribute('aria-expanded');
  assert.equal(day1Expanded, 'true');
  await page.screenshot({ path: 'docs/preview-kerala-1440.png', fullPage: false });
  report.checks.push('Kerala detail shows exact description, 6 days, Day 1 initially expanded');

  // Save Japan, reload, inspect Saved, check WhatsApp draft, remove & check empty state
  await page.goto(`${baseUrl}/destinations?q=Japan`, { waitUntil: 'networkidle' });
  await page.click('button[aria-label*="Save Japan"]');
  await page.reload({ waitUntil: 'networkidle' });
  await page.goto(`${baseUrl}/destinations?saved=1`, { waitUntil: 'networkidle' });
  const shortlistHref = await page
    .locator('a:has-text("Discuss my shortlist")')
    .getAttribute('href');
  assert.ok(shortlistHref?.includes('https://wa.me/919924344033'));
  assert.ok(decodeURIComponent(shortlistHref || '').includes('Japan'));
  await page.click('button[aria-label*="Remove Japan"]');
  assert.ok((await page.locator('.empty-state').innerText()).includes('No saved trips'));
  report.checks.push(
    'Save Japan persists across reload, generates WhatsApp shortlist draft, and shows empty state when removed',
  );

  // Submit test inquiry with consent
  await page.goto(`${baseUrl}/contact?interest=Kerala`, { waitUntil: 'networkidle' });
  assert.equal(await page.inputValue('#inq-interest'), 'Kerala');
  await page.fill('#inq-name', 'Test Traveller');
  await page.fill('#inq-phone', '+91 98765 43210');
  await page.check('.consent-row input[type="checkbox"]');
  await page.click('button:has-text("Send personal quote request")');
  await page.waitForSelector('text=Inquiry saved for Sarfaraj Patel (Imran)');
  report.checks.push('Public inquiry submission succeeds with Kerala preselected');

  // Owner workspace login, status change, draft->publish->edit, service edit + image upload
  await page.goto(`${baseUrl}/admin`, { waitUntil: 'networkidle' });
  await page.fill('#admin-user', 'sarfaraj');
  await page.fill('#admin-pass', 'VerifyBrowserPass123!');
  await page.click('button:has-text("Sign in")');
  await page.waitForSelector('text=Welcome, Sarfaraj Patel (Imran)');
  await page.screenshot({ path: 'docs/preview-admin-1440.png', fullPage: false });

  await page.click('button:has-text("Inquiries")');
  await page.waitForSelector('text=Test Traveller');
  await page.selectOption('table select', 'Contacted');
  await page.waitForSelector('text=Inquiry status updated to Contacted');
  report.checks.push('Admin inbox receives inquiry and updates status to Contacted');

  // Service upload test
  const sampleImgPath = path.join(tempRoot, 'sample.png');
  await sharp({
    create: { width: 800, height: 500, channels: 3, background: { r: 41, g: 55, b: 46 } },
  })
    .png()
    .toFile(sampleImgPath);

  await page.click('button:has-text("Services")');
  await page.click('button:has-text("Edit") >> nth=0');
  await page.setInputFiles('input[type="file"]', sampleImgPath);
  await page.waitForSelector('text=Uploaded /uploads/');
  await page.click('button:has-text("Save service")');
  await page.waitForSelector('text=Updated service');
  report.checks.push('Admin service edit and real image upload work cleanly');

  // Draft package -> absent publicly -> publish -> edit
  await page.click('button:has-text("Packages")');
  await page.click('button:has-text("New package")');
  await page.fill('#pkg-dest', 'Meghalaya');
  await page.fill('#pkg-title', 'Shillong & Cherrapunji Falls');
  await page.fill('#pkg-days', '5');
  await page.fill('#pkg-route', 'Guwahati → Shillong → Cherrapunji');
  await page.fill(
    '#pkg-summary',
    'Explore living root bridges, clean village trails and misty Khasi waterfalls.',
  );
  await page.fill('input[placeholder="Day headline"]', 'Arrive Guwahati & Shillong');
  await page.fill(
    'textarea[placeholder="Day itinerary details..."]',
    'Scenic ascent past Umiam Lake into Shillong.',
  );
  await page.uncheck('label:has-text("Published on public site") input[type="checkbox"]');
  await page.click('button:has-text("Save package")');
  await page.waitForSelector('text=Created package "Meghalaya"');

  await page.goto(`${baseUrl}/destinations?q=Meghalaya`, { waitUntil: 'networkidle' });
  assert.ok((await page.locator('.empty-state').innerText()).includes('No holidays match'));

  await page.goto(`${baseUrl}/admin`, { waitUntil: 'networkidle' });
  await page.click('button:has-text("Packages")');
  const meghRow = page.locator('tr', { hasText: 'Meghalaya' });
  await meghRow.locator('button:has-text("Publish")').click();
  await page.waitForSelector('text=Meghalaya is now published');
  await meghRow.locator('button:has-text("Edit")').click();
  await page.fill('#pkg-title', 'Meghalaya Living Root Bridges');
  await page.click('button:has-text("Save package")');
  await page.waitForSelector('text=Updated package "Meghalaya"');
  await page.goto(`${baseUrl}/destinations?q=Meghalaya`, { waitUntil: 'networkidle' });
  assert.ok((await page.locator('.catalogue-grid').innerText()).includes('Meghalaya'));
  report.checks.push('Draft package hidden publicly, then published and edited in owner workspace');

  // 2. Mobile 390px and 320px checks
  for (const width of [390, 320]) {
    const mCtx = await browser.newContext({ viewport: { width, height: 844 } });
    const mPage = await mCtx.newPage();
    await mPage.goto(baseUrl, { waitUntil: 'networkidle' });
    const overflow = await mPage.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    assert.ok(
      overflow.scrollWidth <= overflow.clientWidth,
      `Horizontal overflow at ${width}: ${JSON.stringify(overflow)}`,
    );
    if (width === 390) {
      await mPage.screenshot({ path: 'docs/preview-home-390.png', fullPage: false });
      await mPage.click('.mobile-menu-btn');
      await mPage.waitForSelector('#mobile-nav.open');
      await mPage.goto(`${baseUrl}/destinations`, { waitUntil: 'networkidle' });
      const catOverflow = await mPage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      assert.ok(catOverflow.scrollWidth <= catOverflow.clientWidth);
    }
    report.viewports.push({ width, ...overflow });
    await mCtx.close();
  }

  assert.equal(consoleErrors.length, 0, `Browser console errors: ${consoleErrors.join('; ')}`);
  report.checks.push('Zero console or runtime page errors');

  writeFileSync('docs/browser-verification.json', JSON.stringify(report, null, 2));
  console.log('Browser verification PASSED:', JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  await new Promise((resolve) => prodServer.close(resolve));
  prodDb.close();
  rmSync(tempRoot, { recursive: true, force: true });
}
