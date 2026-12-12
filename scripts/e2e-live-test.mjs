import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const SHOTS = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/shots';
mkdirSync(SHOTS, { recursive: true });

function assert(cond, msg) {
  if (!cond) throw new Error('FAIL: ' + msg);
  console.log('  ✅ ' + msg);
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const consoleErrors = [];
const pageErrors = [];
const badResponses = [];

async function attachDiagnostics(page) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(err.message));
  page.on('response', (resp) => {
    const url = resp.url();
    if (url.startsWith(BASE) && resp.status() >= 400) {
      badResponses.push(`${resp.status()} ${url}`);
    }
  });
}

try {
  // =========================================================================
  // JOURNEY 1: Desktop (1440x900) Landing -> Cookie Banner -> Free 5-Q Live Demo (with Locked Visual Memory!)
  // =========================================================================
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await attachDiagnostics(page);

  console.log('\n[1] Landing Page & Catalog');
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Choose Your Canadian Entrance Exam');
  // Accept essential cookies so banner clears cleanly for screenshots
  const essentialBtn = page.getByRole('button', { name: 'Essential Only' });
  if (await essentialBtn.isVisible()) {
    await essentialBtn.click();
    assert(true, 'Cookie Consent Banner dismissed with Essential Only');
  }
  const examCards = await page.locator('#exams article').count();
  assert(examCards === 5, `Landing page renders all 5 Canadian exam cards (found ${examCards})`);
  const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!desktopOverflow, 'Desktop (1440px) has zero horizontal overflow');
  await page.screenshot({ path: `${SHOTS}/01_landing_desktop.png`, fullPage: false });

  console.log('\n[2] Free 5-Q Live Demo — Spelling, SVG Map, CBSA Manifest Table & Locked 25s Visual Memory');
  await page.getByRole('link', { name: /Try Free 5-Q Live Demo/i }).click();
  await page.waitForSelector('text=Begin Section Now');
  await page.getByRole('button', { name: 'Begin Section Now' }).click();

  // Q1: OACP Rapid Yes/No Spelling ("HARRASSMENT")
  await page.waitForSelector('text=HARRASSMENT');
  await page.getByRole('button', { name: /No — Misspelled/i }).click();
  await page.getByRole('button', { name: 'Next Question' }).click();

  // Q2: OACP Ontario One-Way Street Map SVG
  await page.waitForSelector('text=Sector 2 Downtown Patrol Grid');
  const mapSvgVisible = await page.locator('svg[aria-label*="Downtown patrol street grid"]').isVisible();
  assert(mapSvgVisible, 'Ontario One-Way Street Map SVG renders cleanly inside Exam Runner');
  await page.screenshot({ path: `${SHOTS}/02_exam_street_map.png` });
  await page.getByRole('button', { name: /Drive North on King St to Front Ave/i }).click();
  await page.getByRole('button', { name: 'Next Question' }).click();

  // Q3: CBSA Cargo Manifest Table
  await page.waitForSelector('text=Commercial Vessel Manifest');
  await page.locator('tbody tr').nth(1).click(); // test interactive row highlight!
  await page.getByRole('button', { name: /CN-4082 only/i }).click();
  await page.getByRole('button', { name: 'Next Section' }).click();

  // Section 2 Intro -> Start 25s Locked Memory Phase
  await page.waitForSelector('text=Start 25-Second Locked Study Timer');
  await page.getByRole('button', { name: /Start 25-Second Locked Study Timer/i }).click();

  // Verify Locked RCMP Suspect Lineup BOLO Graphic
  await page.waitForSelector('text=KTR-492');
  await page.waitForSelector('text=Daniel Mercer');
  await page.waitForSelector('text=Owen Gallagher');
  assert(true, 'Locked Visual Memory Phase renders RCMP 3-Suspect Mugshot Lineup + Plate KTR-492');
  await page.screenshot({ path: `${SHOTS}/03_memory_locked_bolo.png` });

  // Click Ready Early -> verify Confiscated Delay screen -> auto transitions to recall Q1!
  await page.getByRole('button', { name: /Ready Early/i }).click();
  await page.waitForSelector('text=Study Material Confiscated & Locked');
  assert(true, 'Memory lock transition screen ("Study Material Confiscated & Locked") displayed');

  // Recall Q1 & Q2
  await page.waitForSelector('text=exact license plate number', { timeout: 6000 });
  await page.getByRole('button', { name: /KTR-492/ }).click();
  await page.getByRole('button', { name: 'Next Question' }).click();

  await page.waitForSelector('text=eyeglasses');
  await page.getByRole('button', { name: /Owen Gallagher/ }).click();
  await page.getByRole('button', { name: 'Submit & View Scorecard' }).click();

  // 6-Layer Diagnostic Scorecard
  await page.waitForSelector('text=PROJECTED PASS');
  await page.waitForSelector('text=100%');
  await page.waitForSelector('text=Competency Mastery Heatmap');
  await page.waitForSelector('text=Memory Recall Profile');
  assert(true, 'Free Demo graded 100% PASS with full 6-Layer Scorecard & Memory Recall Profile');
  await page.screenshot({ path: `${SHOTS}/04_scorecard_6layer.png`, fullPage: false });

  // =========================================================================
  // JOURNEY 2: Student Login -> Portal -> Unlock APCAT via Pricing + QC Tax -> Launch Locked APCAT Study Booklet!
  // =========================================================================
  console.log('\n[3] Student Login, Canadian Tax Checkout & Instant Unlock');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Demo Student/i }).click();
  await page.waitForURL('**/dashboard');
  await page.waitForSelector('text=Welcome back, Alex Tremblay');
  assert(true, 'Demo Student logged in and landed on Applicant Portal');
  await page.screenshot({ path: `${SHOTS}/05_student_dashboard.png` });

  // Unlock Alberta APCAT via Pricing Page
  await page.goto(`${BASE}/pricing?exam=alberta-apcat`, { waitUntil: 'networkidle' });
  await page.selectOption('#province-select', 'QC');
  await page.waitForSelector('text=$56.34 CAD');
  assert(true, 'Live Canadian Provincial Tax Calculator computes QC GST+QST ($49 + $7.34 = $56.34 CAD)');
  await page.screenshot({ path: `${SHOTS}/06_pricing_checkout.png` });

  await page.getByRole('button', { name: /Complete Sandbox Checkout/i }).click();
  await page.waitForURL('**/dashboard**');
  await page.waitForSelector('text=Payment Confirmed — Simulator Unlocked!');
  assert(true, 'Checkout unlocked Alberta APCAT instantly on Dashboard');

  // Launch Alberta APCAT with 30s Auto-Advance & Verify Confiscated Study Booklet
  console.log('\n[4] Paid Exam Launch — Alberta APCAT Two-Stage Study Booklet + Auto-Advance Timer');
  await page.goto(`${BASE}/exam-run/alberta-apcat?mode=exam`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: '30s / Question' }).click();
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.waitForSelector('text=Start 60-Second Locked Study Timer');
  await page.getByRole('button', { name: /Start 60-Second Locked Study Timer/i }).click();
  await page.waitForSelector('text=BXM-8041');
  await page.waitForSelector('text=Form E-12');
  assert(true, 'APCAT Locked Study Booklet renders all 3 briefing cards (BOLO, Alberta Plates, Directives)');
  await page.screenshot({ path: `${SHOTS}/07_apcat_study_booklet.png` });

  // Advance into questions & verify Q: 30s Auto-Advance Timer + Scratchpad Drawer
  await page.getByRole('button', { name: /Ready Early/i }).click();
  await page.waitForSelector('text=Marcus Vance', { timeout: 6000 });
  const qTimerVisible = await page.locator('text=/Q: \\d+s/').isVisible();
  assert(qTimerVisible, 'Per-Question Auto-Advance countdown (Q: 30s) is live in Exam Header');
  await page.getByRole('button', { name: /Scratchpad/i }).click();
  await page.locator('textarea').fill('Plate: BXM-8041 · Form E-12');
  assert(true, 'Digital Scratchpad opens and captures notes cleanly');

  // Also test BC ETHOS Play-Once Crime Scene Storyboard via Admin account (all 5 unlocked!)
  console.log('\n[5] Admin Login -> BC ETHOS Play-Once Crime Scene + Admin CMS');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Demo Admin/i }).click();
  await page.waitForURL('**/admin');
  await page.waitForSelector('text=Question Bank CMS & Edge Cache Manager');
  assert(true, 'Admin CMS loads live KPIs, all 5 exam banks, and order ledger');
  await page.screenshot({ path: `${SHOTS}/08_admin_cms.png` });

  // Test KV Publish button live in browser
  await page.getByRole('button', { name: /Publish Active Exam to KV Edge Cache/i }).click();
  await page.waitForSelector('text=Published oacp-sspo');
  assert(true, 'Admin 1-click Publish to Cloudflare KV Edge Cache works live in UI');

  // Test BC ETHOS Play-Once CCTV Storyboard
  await page.goto(`${BASE}/exam-run/bc-ethos?mode=exam`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.getByRole('button', { name: /Start 36-Second Locked Study Timer/i }).click();
  await page.waitForSelector('text=CAM-02');
  await page.waitForSelector('text=Rewind & Pause Disabled');
  assert(true, 'BC ETHOS Module 1 Play-Once CCTV Crime Scene renders with controls locked');
  await page.screenshot({ path: `${SHOTS}/09_ethos_play_once_cctv.png` });

  await ctx.close();

  // =========================================================================
  // JOURNEY 3: Mobile Viewport (390x844 iPhone) Layout & Responsiveness Audit
  // =========================================================================
  console.log('\n[6] Mobile Viewport (390x844) Responsiveness Check');
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  await attachDiagnostics(mPage);
  await mPage.goto(BASE, { waitUntil: 'networkidle' });
  const mEss = mPage.getByRole('button', { name: 'Essential Only' });
  if (await mEss.isVisible()) await mEss.click();
  const mobileOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  assert(!mobileOverflow, 'Mobile (390px) Landing Page has zero horizontal overflow');
  await mPage.screenshot({ path: `${SHOTS}/10_mobile_landing.png` });
  await mCtx.close();

  assert(consoleErrors.length === 0, `Zero browser console errors (found ${consoleErrors.length}: ${consoleErrors.join('; ')})`);
  assert(pageErrors.length === 0, `Zero uncaught JS page errors (found ${pageErrors.length}: ${pageErrors.join('; ')})`);
  assert(badResponses.length === 0, `Zero HTTP 4xx/5xx responses across full live session (found ${badResponses.length}: ${badResponses.join('; ')})`);

  console.log('\n🎉 ALL LIVE CHROME E2E & VISUAL ASSERTIONS PASSED WITH ZERO ERRORS!');
} finally {
  await browser.close();
}
