import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const OUT = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/premium_shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

try {
  // 1. Desktop Splash + Clean Hero + Interactive Specimen Band
  const dCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const dPage = await dCtx.newPage();
  await dPage.goto(BASE, { waitUntil: 'domcontentloaded' });
  await dPage.waitForTimeout(650);
  await dPage.screenshot({ path: `${OUT}/01_splash_1440.png` });

  // Wait for splash curtain lift + hero settle
  await dPage.waitForLoadState('networkidle');
  await dPage.evaluate(() => document.fonts.ready);
  await dPage.waitForTimeout(1600);
  const dEss = dPage.getByRole('button', { name: 'Essential Only' });
  if (await dEss.isVisible().catch(() => false)) {
    await dEss.click();
    await dPage.waitForTimeout(250);
  }
  await dPage.screenshot({ path: `${OUT}/02_hero_clean_1440.png` });

  // Scroll to Interactive Specimen Band (also verifies transparent -> frosted header swap!)
  await dPage.locator('#live-preview').scrollIntoViewIfNeeded();
  await dPage.waitForTimeout(700);
  await dPage.screenshot({ path: `${OUT}/03_specimen_band_1440.png` });
  await dCtx.close();

  // 2. Mobile 390x844: Splash, Clean Hero, Full-Screen Editorial Mobile Menu
  const mCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mPage = await mCtx.newPage();
  await mPage.goto(BASE, { waitUntil: 'domcontentloaded' });
  await mPage.waitForTimeout(650);
  await mPage.screenshot({ path: `${OUT}/04_splash_mobile_390.png` });

  await mPage.waitForLoadState('networkidle');
  await mPage.evaluate(() => document.fonts.ready);
  await mPage.waitForTimeout(1600);
  const mEss = mPage.getByRole('button', { name: 'Essential Only' });
  if (await mEss.isVisible().catch(() => false)) {
    await mEss.click();
    await mPage.waitForTimeout(250);
  }
  await mPage.screenshot({ path: `${OUT}/05_hero_clean_390.png` });

  // Open new Full-Screen Luxury Mobile Menu
  await mPage.getByRole('button', { name: /Open navigation menu/i }).click();
  await mPage.waitForTimeout(550);
  await mPage.screenshot({ path: `${OUT}/06_mobile_menu_390.png` });
  await mCtx.close();

  console.log('✅ All 6 premium Hero / Splash / Mobile Menu screenshots captured cleanly!');
} finally {
  await browser.close();
}
