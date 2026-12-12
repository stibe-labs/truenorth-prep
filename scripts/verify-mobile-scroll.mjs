import { chromium } from 'playwright-core';

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173';

function assert(cond, msg) {
  if (!cond) throw new Error(`MOBILE SCROLL QA FAILED: ${msg}`);
  console.log(`  ✅ ${msg}`);
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();

  // 1. Scroll to bottom of LandingPage on mobile → tap "Launch Free Demo"
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const ess = page.getByRole('button', { name: 'Essential Only' });
  if (await ess.isVisible().catch(() => false)) await ess.click();

  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(300);
  const beforeY = await page.evaluate(() => window.scrollY);
  assert(beforeY > 1500, `Scrolled deep down mobile landing page (scrollY=${beforeY})`);

  // Click a footer link ("Privacy Policy") from the bottom of the page
  await page.getByRole('link', { name: /Privacy Policy/i }).click();
  await page.waitForURL('**/privacy', { timeout: 10000 });
  await page.waitForTimeout(350);
  const privacyY = await page.evaluate(() => window.scrollY);
  assert(privacyY === 0, `Footer → Privacy Policy opens at top (scrollY=${privacyY})`);

  // Go back home, scroll to 5th exam card → tap "Exam Details"
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => window.scrollTo(0, 2600));
  await page.waitForTimeout(250);
  const detailsLinks = page.getByRole('link', { name: 'Exam Details' });
  await detailsLinks.last().scrollIntoViewIfNeeded();
  await detailsLinks.last().click();
  await page.waitForURL('**/exams/**', { timeout: 10000 });
  await page.waitForSelector('text=Simulator Sections & Modules Included', { timeout: 10000 });
  await page.waitForTimeout(250);
  const detailY = await page.evaluate(() => window.scrollY);
  assert(detailY === 0, `Deep Exam Card → Exam Details opens at top (scrollY=${detailY})`);

  // Scroll down Exam Detail → tap "Unlock" → PricingPage opens at top
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  await page.getByRole('link', { name: /Pricing/i }).first().click().catch(async () => {
    await page.getByRole('button', { name: /Open navigation menu/i }).click();
    await page.getByRole('link', { name: 'Pricing' }).click();
  });
  await page.waitForURL('**/pricing**', { timeout: 10000 });
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(400);
  const pricingY = await page.evaluate(() => window.scrollY);
  assert(pricingY === 0, `Scrolled Exam Detail → Pricing opens at top (scrollY=${pricingY})`);

  // Scroll to bottom of Pricing → tap "Sign Up & Proceed to Checkout" → RegisterPage opens at top
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: /Sign Up & Proceed to Checkout/i }).click();
  await page.waitForURL('**/register**', { timeout: 10000 });
  await page.waitForTimeout(350);
  const regY = await page.evaluate(() => window.scrollY);
  assert(regY === 0, `Bottom of Pricing → Register opens at top (scrollY=${regY})`);

  // Inside Free Demo on mobile: scroll down on Q1 → tap "Next Question" → Q2 opens at top!
  await page.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.waitForTimeout(250);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(200);
  await page.getByRole('button', { name: 'Next Question' }).click();
  await page.waitForTimeout(300);
  const q2Y = await page.evaluate(() => window.scrollY);
  assert(q2Y === 0, `Mobile Simulator Next Question resets cleanly to top (scrollY=${q2Y})`);

  console.log(`\n🎉 ALL MOBILE SCROLL-TO-TOP CHECKS PASSED ON ${BASE}!`);
} finally {
  await browser.close();
}
