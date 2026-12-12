import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const OUT = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/human_shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

try {
  // Desktop 1440x900 (skip splash via sessionStorage so we inspect settled pages cleanly)
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await dCtx.addInitScript(() => sessionStorage.setItem('tnp_splash_seen_v1', '1'));
  const dPage = await dCtx.newPage();

  await dPage.goto(BASE, { waitUntil: 'networkidle' });
  await dPage.evaluate(() => document.fonts.ready);
  const ess = dPage.getByRole('button', { name: 'Essential Only' });
  if (await ess.isVisible().catch(() => false)) await ess.click();
  await dPage.waitForTimeout(800);
  await dPage.screenshot({ path: `${OUT}/01_hero_human_1440.png` });

  // Scroll to Human Editorial Story Section
  await dPage.locator('text=Built for the moment your passing result appears.').scrollIntoViewIfNeeded();
  await dPage.waitForTimeout(850);
  await dPage.screenshot({ path: `${OUT}/02_human_story_1440.png` });

  // Scroll to Closing Relaxed Graduate CTA
  await dPage.locator('text=Test your memory, patrol routing').scrollIntoViewIfNeeded();
  await dPage.waitForTimeout(850);
  await dPage.screenshot({ path: `${OUT}/03_closing_human_1440.png` });

  // Pricing Header + Auth Doorway
  await dPage.goto(`${BASE}/pricing`, { waitUntil: 'networkidle' });
  await dPage.waitForTimeout(700);
  await dPage.screenshot({ path: `${OUT}/04_pricing_human_1440.png` });

  await dPage.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await dPage.waitForTimeout(700);
  await dPage.screenshot({ path: `${OUT}/05_login_human_1440.png` });

  await dCtx.close();

  // Mobile 390x844 Hero + Human Story
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mCtx.addInitScript(() => sessionStorage.setItem('tnp_splash_seen_v1', '1'));
  const mPage = await mCtx.newPage();
  await mPage.goto(BASE, { waitUntil: 'networkidle' });
  await mPage.evaluate(() => document.fonts.ready);
  const mEss = mPage.getByRole('button', { name: 'Essential Only' });
  if (await mEss.isVisible().catch(() => false)) await mEss.click();
  await mPage.waitForTimeout(800);
  await mPage.screenshot({ path: `${OUT}/06_hero_human_390.png` });
  await mCtx.close();

  console.log('✅ All 6 human editorial screenshots captured cleanly!');
} finally {
  await browser.close();
}
