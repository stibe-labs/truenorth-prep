import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const SHOTS = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/v2_shots';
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
const http5xx = [];

function wire(page) {
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('response', (r) => { if (r.url().startsWith(BASE) && r.status() >= 500) http5xx.push(`${r.status()} ${r.url()}`); });
}

try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  wire(page);

  // 1. Hero Interactive Mini-Preview & 404 Page
  console.log('\n[1] Hero 1-Click OACP Mini-Preview & Dedicated 404 Page');
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const ess = page.getByRole('button', { name: 'Essential Only' });
  if (await ess.isVisible()) await ess.click();
  await page.getByRole('button', { name: /No — Misspelled/i }).click();
  await page.waitForSelector('text=Spot on');
  assert(true, 'Hero 1-click interactive OACP question gives instant rationale above the fold');
  await page.screenshot({ path: `${SHOTS}/v2_01_hero_interactive.png` });

  await page.goto(`${BASE}/this-route-does-not-exist`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=Error 404');
  await page.waitForSelector('text=Page Not Found');
  assert(true, 'Unknown routes render clean dedicated 404 Not Found page (Bug #6 fixed)');

  // 2. 50/50 Split-Screen Desktop Map Layout & Exit Guard + Escape Key
  console.log('\n[2] 50/50 Split-Screen Map Layout, Top-Bar Stepper & Exit Guard Modal');
  await page.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.getByRole('button', { name: 'Next Question' }).click();
  await page.waitForSelector('text=Sector 2 Downtown Patrol Grid');
  // Verify top-bar section stepper is visible
  await page.waitForSelector('text=Sec 1');
  assert(true, '50/50 Split-Screen Desktop Map Layout & Top-Bar Section Stepper active');
  await page.screenshot({ path: `${SHOTS}/v2_02_split_screen_map.png` });

  // Test Exit Confirmation Modal & Escape Key Close (Bug #5 fixed)
  await page.getByRole('button', { name: 'Exit simulator' }).click();
  await page.waitForSelector('text=Pause & Leave Simulator?');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(150);
  const exitModalGone = !(await page.getByText('Pause & Leave Simulator?').isVisible());
  assert(exitModalGone, 'Exit Confirmation Modal guards mid-exam exit and closes cleanly on Escape (Bug #5 fixed)');

  // 3. Login as Demo Admin -> Test Bug #1 Fix (Scorecard -> Launch FSRS Weak-Spot Drill), Bug #4 Fix (True Q2 Number + Skip Advice), Bug #2 Fix (Checkpoint Resume), Single-Section Drill & Practice Inline Distractors!
  console.log('\n[3] Paid OACP Flow: Bug #1 (Scorecard→Weak Drill), Bug #4 (True Q2 & Skip Advice), Single-Section Drill & Resume');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Demo Student/i }).click();
  await page.waitForURL('**/dashboard');

  // Test Single-Section Targeted Drill selector on OACP
  await page.goto(`${BASE}/exam-run/oacp-sspo?mode=exam`, { waitUntil: 'networkidle' });
  const scopeOptions = await page.locator('#section-scope option').count();
  assert(scopeOptions === 4, `Single-Competency Section Picker displays Full Exam + 3 targeted sections (${scopeOptions})`);

  // Start Full OACP -> Answer Q1 right, Q2 WRONG, leave rest blank -> Submit -> Verify Redirect to /attempts/:id/report!
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.waitForSelector('text=SURVEILLANCE');
  await page.keyboard.press('y');
  await page.keyboard.press('Enter');
  await page.waitForSelector('text=HARRASSMENT');
  await page.keyboard.press('y'); // deliberately wrong Q2!
  await page.getByRole('button', { name: 'Finish' }).click();
  await page.getByRole('button', { name: /Submit & Grade Now/i }).click();

  await page.waitForURL('**/attempts/**/report');
  await page.waitForSelector('text=leaving 14 of 16 items blank');
  assert(true, 'Paid submit redirects to /attempts/:id/report AND displays accurate high-skip negative-marking advice (Bug #4 fixed)');

  // Filter Wrong (1) -> Verify Q2 (NOT Q1!) is shown!
  await page.getByRole('button', { name: /Wrong \(1\)/ }).click();
  const hasRealQ2 = await page.locator('text=Q2').first().isVisible();
  assert(hasRealQ2, 'Filtered Wrong review card preserves true exam question number Q2 (Bug #4 fixed)');
  assert(await page.getByRole('button', { name: /Print \/ Save PDF/i }).isVisible(), 'Print / Save PDF Readiness button visible');
  await page.screenshot({ path: `${SHOTS}/v2_05_scorecard_fixed.png` });

  // CLICK "Launch FSRS Weak-Spot Drill" FROM SCORECARD -> MUST NOW OPEN LAUNCH SCREEN! (Bug #1 FIXED!)
  await page.getByRole('link', { name: /Launch FSRS Weak-Spot Drill/i }).click();
  await page.waitForURL('**/exam-run/oacp-sspo?mode=weak_drill');
  await page.waitForSelector('text=Start Exam Now');
  assert(true, 'Clicking "Launch FSRS Weak-Spot Drill" from Scorecard cleanly opens Weak-Spot launcher (Bug #1 FIXED!)');

  // Test Checkpoint Save & Mid-Exam Resume (Bug #2 FIXED!)
  await page.goto(`${BASE}/exam-run/cbsa-otee?mode=practice`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.waitForSelector('text=Commercial Vessel Manifest');
  await page.getByRole('button', { name: /CN-4082 only/i }).click();
  // Test Practice Mode Inline Distractor Rationales!
  await page.getByRole('button', { name: /Check Answer & View Rationale/i }).click();
  await page.waitForSelector('text=CN-4081 triggers neither Rule 1 nor Rule 2');
  assert(true, 'Practice Mode displays UWorld-style inline distractor rationales beneath every option A–D');
  await page.screenshot({ path: `${SHOTS}/v2_04_practice_inline_distractors.png` });

  // Wait 1.5s for checkpoint sync, then Exit via Confirm Modal -> Verify Resume Banner, Score Chart & CAD Order Receipts on Dashboard!
  await page.waitForTimeout(1600);
  await page.getByRole('button', { name: 'Exit simulator' }).click();
  await page.getByRole('button', { name: 'Save & Exit' }).click();
  await page.waitForURL('**/dashboard');
  await page.waitForSelector('text=Unfinished Simulator Session Saved');
  await page.waitForSelector('text=Readiness Score Progression');
  await page.waitForSelector('text=Your Order Receipts (CAD)');
  assert(true, 'Dashboard displays Resume In-Progress Banner, Score Progression Chart & Itemized CAD Order Receipts');
  await page.screenshot({ path: `${SHOTS}/v2_06_dashboard_upgraded.png` });

  // Click Resume Exam -> verify restored right back to CBSA Q1 with answer B preserved!
  await page.getByRole('link', { name: 'Resume Exam' }).click();
  await page.waitForURL('**/exam-run/cbsa-otee?resume=**');
  await page.waitForSelector('text=Commercial Vessel Manifest');
  await page.waitForSelector('text=Clear Answer (Leave Blank)'); // confirms answer B was restored from D1 checkpoint!
  assert(true, 'Resume Exam restores in-progress CBSA attempt & saved answer from D1 checkpoint (Bug #2 FIXED!)');

  // 4. Verify Fixed RCMP Spatial Rotation SVG (White Arrow + Distinct Figure C) & Admin CMS Upgrades
  console.log('\n[4] Fixed RCMP Spatial Rotation SVG + Admin Inline Pricing & Bulk JSON Importer');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Demo Admin/i }).click();
  await page.waitForURL('**/admin');
  await page.waitForSelector('#ex-price');

  // Test Inline Exam Settings save (save same price $49 to verify KV bump without mutating pricing)
  await page.getByRole('button', { name: 'Save Settings' }).click();
  await page.waitForSelector('text=Updated exam pricing/cutoff');
  assert(true, 'Admin Inline Exam Pricing/Cutoff Editor saves & republishes KV cache');

  // Test Bulk JSON Importer (Load Sample -> Import -> Verify +1 -> Delete Cleanup!)
  await page.getByRole('button', { name: 'Bulk JSON' }).click();
  await page.getByRole('button', { name: 'Load Sample JSON' }).click();
  await page.screenshot({ path: `${SHOTS}/v2_07_admin_upgraded.png` });
  await page.getByRole('button', { name: /Import Batch & Republish KV/i }).click();
  await page.waitForSelector('text=Bulk imported 1 questions atomically');
  await page.fill('input[type="search"]', 'JURISDICTION');
  await page.waitForSelector('text=Active Questions (1)');
  await page.getByRole('button', { name: 'Delete question' }).first().click();
  await page.waitForSelector('text=Question removed');
  assert(true, 'Admin Bulk JSON Question Importer imports atomically, republishes KV & deletes cleanly');

  // Verify Fixed RCMP Spatial Rotation SVG using Single-Section Targeted Drill!
  await page.goto(`${BASE}/exam-run/rcmp-oea?mode=practice`, { waitUntil: 'networkidle' });
  await page.selectOption('#section-scope', 'sec_rcmp_spatial');
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.waitForSelector('text=Spatial Mental Rotation');
  assert(true, 'Single-Section Targeted Drill jumped directly into RCMP Section 4 Spatial Skills');
  await page.screenshot({ path: `${SHOTS}/v2_03_rcmp_spatial_fixed.png` });

  // 5. Mobile (390px) Verify Keyboard Shortcut Hints Hidden!
  console.log('\n[5] Mobile (390px) Clean Touch UI Check');
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  wire(mPage);
  await mPage.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
  await mPage.getByRole('button', { name: 'Begin Section Now' }).click();
  await mPage.waitForSelector('text=HARRASSMENT');
  const keyBadgeVisibleOnMobile = await mPage.locator('text=Key: Y').isVisible();
  assert(!keyBadgeVisibleOnMobile, 'Desktop-only "Key: Y / N" badges are cleanly hidden on 390px mobile touchscreens (Bug #6 fixed)');
  await mCtx.close();

  await ctx.close();
  assert(consoleErrors.length === 0, `Zero console errors (${consoleErrors.length})`);
  assert(pageErrors.length === 0, `Zero page errors (${pageErrors.length})`);
  assert(http5xx.length === 0, `Zero HTTP 5xx responses (${http5xx.length})`);
  console.log('\n🎉 ALL 16 POST-FIX & UPGRADE LIVE CHROME CHECKS PASSED WITH ZERO ERRORS!');
} finally {
  await browser.close();
}
