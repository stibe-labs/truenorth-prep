import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const OUT = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/redesign_shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const consoleErrors = [];
const failedAssets = [];

try {
  // Desktop 1440x900
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().includes('/api/auth/me')) failedAssets.push(`${r.status()} ${r.url()}`); });

  // 1. Landing Hero + Full Page
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  // Dismiss cookie banner so full layout is unobstructed
  const essentialBtn = page.getByRole('button', { name: 'Essential Only' });
  if (await essentialBtn.isVisible().catch(() => false)) {
    await essentialBtn.click();
    await page.waitForTimeout(200);
  }
  await page.screenshot({ path: `${OUT}/01_landing_hero_1440.png` });

  // Scroll to Exams catalog (2 + 3 editorial cards)
  await page.locator('#exams').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/02_landing_exams_1440.png` });

  // Full landing page capture
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/03_landing_full_1440.png`, fullPage: true });

  // 2. Exam Detail Page (CBSA OTEE with faded port terminal photo)
  await page.goto(`${BASE}/exams/cbsa-otee`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/04_exam_detail_cbsa_1440.png`, fullPage: true });

  // 3. Pricing Page (faded study desk photo + CAD ledger)
  await page.goto(`${BASE}/pricing`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/05_pricing_1440.png` });

  // 4. Login Page (split editorial doorway)
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUT}/06_login_1440.png` });

  // Sign in as Demo Student → capture Dashboard + Exam Config
  await page.getByRole('button', { name: /Demo Student/i }).click();
  await page.waitForURL('**/dashboard', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUT}/07_dashboard_1440.png` });

  // Exam Runner Configuration (OACP SSPO)
  await page.goto(`${BASE}/exam-run/oacp-sspo?mode=exam`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUT}/08_exam_config_1440.png` });

  await ctx.close();

  // Mobile 390x844
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  await mPage.goto(BASE, { waitUntil: 'networkidle' });
  await mPage.evaluate(() => document.fonts.ready);
  await mPage.waitForTimeout(400);
  const mEssential = mPage.getByRole('button', { name: 'Essential Only' });
  if (await mEssential.isVisible().catch(() => false)) {
    await mEssential.click();
    await mPage.waitForTimeout(200);
  }
  await mPage.screenshot({ path: `${OUT}/09_mobile_hero_390.png` });
  const hasHScroll = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  console.log('Mobile horizontal overflow:', hasHScroll);
  await mCtx.close();

  console.log('Console errors:', consoleErrors.length, consoleErrors);
  console.log('Failed assets:', failedAssets.length, failedAssets);
  if (consoleErrors.length > 0 || failedAssets.length > 0 || hasHScroll) {
    process.exitCode = 1;
  } else {
    console.log('✅ All 9 redesign screenshots captured cleanly with 0 errors and 0 horizontal overflow!');
  }
} finally {
  await browser.close();
}
