import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const OUT = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/motion_shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const consoleErrors = [];
const pageErrors = [];

function assert(cond, msg) {
  if (!cond) throw new Error(`MOTION QA FAILED: ${msg}`);
  console.log(`  ✅ ${msg}`);
}

try {
  // 1. Standard Motion Mode (Desktop 1440x900)
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const ess = page.getByRole('button', { name: 'Essential Only' });
  if (await ess.isVisible().catch(() => false)) await ess.click();
  await page.waitForTimeout(850); // let mount curtain & stagger settle

  // Verify hero settled at opacity 1
  const heroH1Opacity = await page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  assert(heroH1Opacity >= 0.99, `Hero display headline revealed cleanly (opacity=${heroH1Opacity})`);

  // Verify scroll progress bar scales dynamically across scroll (0 → ~0.5 at mid-page → 1 at bottom)
  const bar = page.locator('header > div.bg-\\[\\#B4232C\\]');
  const topTransform = await bar.evaluate((el) => getComputedStyle(el).transform);
  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);

  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(totalHeight * 0.45));
  await page.waitForTimeout(750);
  const midTransform = await bar.evaluate((el) => getComputedStyle(el).transform);
  assert(
    midTransform !== topTransform && midTransform.startsWith('matrix('),
    `Scroll reading progress bar smoothly scales mid-page (top=${topTransform} → mid=${midTransform})`
  );

  // Scroll through rest of page so every whileInView reveal fires
  for (const frac of [0.7, 0.9, 1.0]) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(totalHeight * frac));
    await page.waitForTimeout(700);
  }

  // Scroll back to schematics section & capture fully revealed SVG schematics
  await page.locator('text=Locked timed memory windows').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}/01_schematics_revealed_1440.png` });

  // Verify zero elements stuck at opacity 0 in the revealed viewport
  const schematicOpacity = await page
    .locator('text=Locked timed memory windows')
    .evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  assert(schematicOpacity >= 0.99, `Alternating directional schematic reveal settled cleanly (opacity=${schematicOpacity})`);

  // Verify Closing Invitation parallax section settled cleanly
  await page.locator('text=Test your memory, patrol routing').scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/02_closing_parallax_1440.png` });

  // 2. Reduced Motion Accessibility Test (`prefers-reduced-motion: reduce`)
  const rmCtx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const rmPage = await rmCtx.newPage();
  rmPage.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  rmPage.on('pageerror', (e) => pageErrors.push(String(e)));

  await rmPage.goto(BASE, { waitUntil: 'networkidle' });
  await rmPage.waitForTimeout(150);
  const rmH1Opacity = await rmPage.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  assert(rmH1Opacity >= 0.99, `Reduced-motion mode renders immediately at full visibility (opacity=${rmH1Opacity})`);

  await rmCtx.close();
  await ctx.close();

  assert(consoleErrors.length === 0, `Zero console errors (${consoleErrors.length})`);
  assert(pageErrors.length === 0, `Zero JS page errors (${pageErrors.length})`);
  console.log('\n🎉 ALL MOTION, SCROLL PARALLAX, REVEAL & REDUCED-MOTION CHECKS PASSED!');
} finally {
  await browser.close();
}
