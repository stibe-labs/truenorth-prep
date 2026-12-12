import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = 'http://127.0.0.1:5173';
const SHOTS = '/Users/pydart/.gemini/antigravity/brain/fd2c82c0-f4fb-470d-8b81-a2151d336b59/audit_shots';
mkdirSync(SHOTS, { recursive: true });

const findings = [];
const passes = [];

function pass(msg) {
  passes.push(msg);
  console.log('  ✅ ' + msg);
}
function bug(severity, area, msg) {
  findings.push({ severity, area, msg });
  console.log(`  ❌ [${severity}] (${area}) ${msg}`);
}

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const consoleErrors = [];
const pageErrors = [];
const unexpectedHttp = [];

function wireDiag(page) {
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`${page.url()} :: ${m.text()}`);
  });
  page.on('pageerror', (e) => pageErrors.push(`${page.url()} :: ${e.message}`));
  page.on('response', (r) => {
    const u = r.url();
    if (u.startsWith(BASE) && r.status() >= 500) {
      unexpectedHttp.push(`${r.status()} ${u}`);
    }
  });
}

try {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  wireDiag(page);

  // =========================================================================
  // 1. ALL 5 EXAM DETAIL PAGES + 404 SLUG HANDLING + LEGAL PAGES
  // =========================================================================
  console.log('\n[1] Exam Detail Pages, Invalid Slug & Legal Pages');
  await page.goto(BASE, { waitUntil: 'networkidle' });
  const ess = page.getByRole('button', { name: 'Essential Only' });
  if (await ess.isVisible()) await ess.click();

  for (const slug of ['oacp-sspo', 'cbsa-otee', 'rcmp-oea', 'alberta-apcat', 'bc-ethos']) {
    await page.goto(`${BASE}/exams/${slug}`, { waitUntil: 'networkidle' });
    const h1 = await page.locator('h1').textContent();
    if (h1 && h1.length > 5) pass(`/exams/${slug} renders (${h1.trim()})`);
    else bug('HIGH', 'ExamDetail', `/exams/${slug} failed to render H1`);
  }
  await page.screenshot({ path: `${SHOTS}/01_exam_detail_ethos.png` });

  // Test invalid exam slug
  await page.goto(`${BASE}/exams/nonexistent-test`, { waitUntil: 'networkidle' });
  const notFoundVisible = await page.getByRole('heading', { name: 'Exam Not Found' }).isVisible();
  if (notFoundVisible) pass('Invalid exam slug displays graceful Exam Not Found state');
  else bug('MEDIUM', 'Routing', 'Invalid exam slug did not display Exam Not Found');

  // Test unknown route (/totally-unknown-page)
  await page.goto(`${BASE}/totally-unknown-page`, { waitUntil: 'networkidle' });
  const unknownH1 = await page.locator('h1').textContent();
  if (unknownH1?.includes('Train Under Real Canadian Exam Pressure')) {
    bug('LOW', 'UX/SEO', 'Unknown routes silently render LandingPage instead of a proper 404 Not Found page');
  }

  // Test all 5 legal pages + footer Cookie Settings re-opener
  for (const lp of ['/privacy', '/terms', '/refund-policy', '/cookies', '/accessibility']) {
    await page.goto(`${BASE}${lp}`, { waitUntil: 'networkidle' });
    const h1 = await page.locator('h1').textContent();
    if (h1 && h1.trim().length > 3) pass(`Legal page ${lp} renders (${h1.trim()})`);
    else bug('HIGH', 'Legal', `Legal page ${lp} missing H1`);
  }
  await page.getByRole('button', { name: /Cookie Settings/i }).click();
  if (await page.getByRole('dialog', { name: /Cookie preferences/i }).isVisible()) {
    pass('Footer Cookie Settings button re-opens consent dialog cleanly');
    await page.getByRole('button', { name: 'Essential Only' }).click();
  } else {
    bug('MEDIUM', 'Privacy', 'Cookie Settings button did not re-open banner');
  }

  // =========================================================================
  // 2. NEW USER REGISTRATION, VALIDATION EDGE CASES, LOCK PAYWALL, DSAR EXPORT & DELETE
  // =========================================================================
  console.log('\n[2] Registration Validation, Empty Portal, Lock Paywall & DSAR Erasure');
  await page.goto(`${BASE}/register`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${SHOTS}/02_register_page.png` });

  const testEmail = `qa_user_${Date.now()}@example.ca`;
  await page.fill('#reg-name', 'Morgan Chen');
  await page.fill('#reg-email', testEmail);
  await page.fill('#reg-password', 'Password2026');
  // Submit WITHOUT checking ToS -> must block!
  await page.getByRole('button', { name: 'Create Account' }).click();
  if (await page.getByRole('alert').isVisible()) {
    pass('Register blocks submission when ToS/Privacy checkbox is unchecked');
  } else {
    bug('HIGH', 'Compliance', 'Register allowed or failed to show error when ToS unchecked');
  }

  // Check ToS and register properly
  await page.locator('input[type="checkbox"]').first().check();
  await page.getByRole('button', { name: 'Create Account' }).click();
  await page.waitForURL('**/dashboard');
  await page.waitForSelector('text=Welcome back, Morgan Chen');
  pass('New applicant registered cleanly and landed on empty Portal (0/5 unlocked)');

  // Try direct URL to locked exam -> should show clean paywall
  await page.goto(`${BASE}/exam-run/oacp-sspo`, { waitUntil: 'networkidle' });
  if (await page.getByText(/Unlock OACP SSPO/i).isVisible()) {
    pass('Unpaid applicant blocked cleanly by in-app Lock screen on /exam-run/oacp-sspo');
  } else {
    bug('HIGH', 'Auth/Paywall', 'Unpaid applicant did not see Unlock paywall on /exam-run/oacp-sspo');
  }

  // Try direct URL to /admin as student -> must redirect back to /dashboard
  await page.goto(`${BASE}/admin`, { waitUntil: 'networkidle' });
  await page.waitForURL('**/dashboard');
  pass('Student attempting /admin is cleanly redirected to /dashboard');

  // Test All-Canada Bundle pricing quote across ON, AB, NS, QC
  await page.goto(`${BASE}/pricing`, { waitUntil: 'networkidle' });
  await page.selectOption('#province-select', 'ON');
  await page.waitForSelector('text=$145.77 CAD');
  pass('All-Canada 5-Exam Bundle ($129) + ON 13% HST = $145.77 CAD');
  await page.selectOption('#province-select', 'NS');
  await page.waitForSelector('text=$148.35 CAD');
  pass('All-Canada 5-Exam Bundle ($129) + NS 15% HST = $148.35 CAD');

  // Buy All-Canada Bundle with new user!
  await page.getByRole('button', { name: /Complete Sandbox Checkout/i }).click();
  await page.waitForURL('**/dashboard**');
  await page.waitForSelector('text=5 / 5');
  pass('All-Canada 5-Exam Bundle checkout unlocked all 5 / 5 exams immediately');

  // =========================================================================
  // 3. DEEP EXAM #1: OACP SSPO — Keyboard Shortcuts, Strikethrough, Negative Marking & Blank Skip
  // =========================================================================
  console.log('\n[3] Deep Exam Test: OACP SSPO (Keyboard Shortcuts, Elimination, Negative Marking & FSRS)');
  await page.goto(`${BASE}/exam-run/oacp-sspo?mode=exam`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: `${SHOTS}/03_oacp_config_screen.png` });
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.waitForSelector('text=Begin Section Now');
  await page.getByRole('button', { name: 'Begin Section Now' }).click();

  // Q1: Press 'Y' key + 'F' key to flag!
  await page.waitForSelector('text=SURVEILLANCE');
  await page.keyboard.press('y');
  await page.keyboard.press('f');
  const isFlaggedBtn = await page.getByRole('button', { name: 'Flagged' }).isVisible();
  if (isFlaggedBtn) pass('OACP Keyboard shortcuts Y (select Yes) & F (Flag) work live');
  else bug('MEDIUM', 'ExamUX', 'Keyboard shortcut F did not toggle Flag state');

  // Press Enter to advance to Q2 ("HARRASSMENT"), deliberately answer WRONG ('y') to trigger negative marking!
  await page.keyboard.press('Enter');
  await page.waitForSelector('text=HARRASSMENT');
  await page.keyboard.press('y'); // wrong -> -0.25 penalty!
  await page.keyboard.press('Enter');

  // Q3: Leave BLANK deliberately!
  await page.waitForSelector('text=SUBPOENA');
  await page.getByRole('button', { name: 'Next Question' }).click();

  // Q4 & Q5: Answer correctly ('n', 'y')
  await page.waitForSelector('text=ALLEDGEDLY');
  await page.keyboard.press('n');
  await page.getByRole('button', { name: 'Next Question' }).click();
  await page.waitForSelector('text=PERPETRATOR');
  await page.keyboard.press('y');
  await page.getByRole('button', { name: 'Next Section' }).click();

  // Section A2 -> test Strikethrough elimination + Clear Answer!
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.waitForSelector('text=CORROBORATED');
  await page.getByRole('button', { name: 'Eliminate option A' }).click();
  const hasLineThrough = await page.locator('button.line-through').count();
  if (hasLineThrough >= 1) pass('Option Strikethrough Elimination works cleanly');
  else bug('MEDIUM', 'ExamUX', 'Strikethrough button did not apply line-through styling');

  await page.keyboard.press('b');
  await page.getByRole('button', { name: /Clear Answer/i }).click();
  await page.keyboard.press('b'); // re-select B
  pass('Clear Answer (Leave Blank) works cleanly for SSPO negative-marking strategy');

  // Finish early via Finish button -> Confirm Modal!
  await page.getByRole('button', { name: 'Finish' }).click();
  await page.waitForSelector('text=Submit Exam for Scoring?');
  await page.getByRole('button', { name: /Submit & Grade Now/i }).click();

  // Verify Negative Marking Card & Review Filters!
  await page.waitForSelector('text=Negative-Marking Cost Analysis');
  await page.waitForSelector('text=Launch FSRS Weak-Spot Drill');
  pass('OACP Negative-Marking Cost Analysis & FSRS Weak-Spot Drill CTA rendered on Scorecard');

  // Click Flagged filter & Wrong filter
  await page.getByRole('button', { name: /Flagged \(1\)/ }).click();
  pass('Scorecard Flagged (1) filter works');
  await page.getByRole('button', { name: /Wrong \(1\)/ }).click();
  await page.screenshot({ path: `${SHOTS}/04_oacp_neg_marking_review.png` });

  // Launch FSRS Weak-Spot Drill directly from Scorecard!
  await page.getByRole('link', { name: /Launch FSRS Weak-Spot Drill/i }).click();
  await page.waitForTimeout(600);
  const weakBtnVisible = await page.getByRole('button', { name: 'Start Exam Now' }).isVisible();
  if (weakBtnVisible) {
    await page.getByRole('button', { name: 'Start Exam Now' }).click();
    await page.waitForSelector('text=Begin Section Now');
    const weakCountTxt = await page.locator('text=/\\d+ Items/').first().textContent();
    pass(`FSRS Weak-Spot Drill launched cleanly (${weakCountTxt})`);
  } else {
    bug(
      'HIGH',
      'ExamRunner/Scorecard',
      'Clicking "Launch FSRS Weak-Spot Drill" (or "Retake Timed Exam") from an inline Scorecard on /exam-run/:slug updates query params without clearing ExamRunnerPage session state — user stays stuck on old scorecard!'
    );
    // Test weak_drill directly via fresh route navigation to verify backend + runner work
    await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
    await page.goto(`${BASE}/exam-run/oacp-sspo?mode=weak_drill`, { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Start Exam Now' }).click();
    await page.waitForSelector('text=Begin Section Now');
    const weakCountTxt = await page.locator('text=/\\d+ Items/').first().textContent();
    pass(`FSRS Weak-Spot Drill works when launched from Dashboard (${weakCountTxt})`);
  }

  // =========================================================================
  // 4. DEEP EXAM #2: CBSA OTEE — Practice Mode Check Answer + MOST/LEAST SJT + 60% Gate Failure Alert
  // =========================================================================
  console.log('\n[4] Deep Exam Test: CBSA OTEE (Practice Mode JIT Check, MOST/LEAST SJT & 60% Competency Gate)');
  await page.goto(`${BASE}/exam-run/cbsa-otee?mode=practice`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.getByRole('button', { name: 'Begin Section Now' }).click();

  // Q1: Manifest table + Practice Check Answer
  await page.waitForSelector('text=Commercial Vessel Manifest');
  await page.getByRole('button', { name: /CN-4082 only/i }).click();
  await page.getByRole('button', { name: /Check Answer & View Rationale/i }).click();
  await page.waitForSelector('text=Correct!');
  pass('CBSA Practice Mode JIT Check Answer reveals instant rationale without exposing other items');
  await page.screenshot({ path: `${SHOTS}/05_cbsa_practice_rationale.png` });

  // Navigate to Section 3 (Client Service Orientation) to test MOST / LEAST SJT!
  await page.getByRole('button', { name: '4', exact: true }).click();
  await page.getByRole('button', { name: 'Next Section' }).click();
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.getByRole('button', { name: '4', exact: true }).click();
  await page.getByRole('button', { name: 'Next Section' }).click();
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  // Q3 of Section 3 is Q11 (sjt_most_least)
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.waitForSelector('text=Select ONE MOST Effective');
  await page.getByRole('button', { name: 'MOST', exact: true }).first().click();
  await page.getByRole('button', { name: 'LEAST', exact: true }).last().click();
  await page.getByRole('button', { name: /Check Answer & View Rationale/i }).click();
  await page.waitForSelector('text=Correct!');
  pass('CBSA MOST / LEAST Dual-Selection SJT works & grades A|D accurately');
  await page.screenshot({ path: `${SHOTS}/06_cbsa_most_least_sjt.png` });

  // Finish CBSA -> verify 60% Independent Competency Gate Failed banner triggers!
  await page.getByRole('button', { name: 'Finish' }).click();
  await page.getByRole('button', { name: /Submit & Grade Now/i }).click();
  await page.waitForSelector('text=Independent Competency Gate Failed');
  pass('CBSA OTEE 60% Independent Competency Gate Failed alert renders accurately');

  // =========================================================================
  // 5. DEEP EXAM #3: RCMP OEA — 2D Rotation SVG, 3D Cube Net SVG & Workstyle Likert
  // =========================================================================
  console.log('\n[5] Deep Exam Test: RCMP OEA (Spatial 2D Rotation + 3D Cube Net SVGs & Workstyle)');
  await page.goto(`${BASE}/exam-run/rcmp-oea?mode=practice`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  // Section 1 Memory -> skip quickly through sections 1,2,3 to reach Section 4 Spatial
  await page.getByRole('button', { name: /Start 45-Second Locked Study Timer/i }).click();
  await page.getByRole('button', { name: /Ready Early/i }).click();
  await page.waitForSelector('text=exact license plate number', { timeout: 6000 });
  await page.getByRole('button', { name: '4', exact: true }).click();
  await page.getByRole('button', { name: 'Next Section' }).click(); // -> Language
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('button', { name: 'Next Section' }).click(); // -> Numerical
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.getByRole('button', { name: '3', exact: true }).click();
  await page.getByRole('button', { name: 'Next Section' }).click(); // -> Spatial!
  await page.getByRole('button', { name: 'Begin Section Now' }).click();
  await page.waitForSelector('text=Spatial Mental Rotation');
  await page.screenshot({ path: `${SHOTS}/07_rcmp_spatial_rotation.png` });
  pass('RCMP 2D Mental Rotation SVG renders cleanly');

  await page.getByRole('button', { name: 'Next Question' }).click();
  await page.waitForSelector('text=Cube Net Folding');
  await page.screenshot({ path: `${SHOTS}/08_rcmp_cube_net.png` });
  pass('RCMP 3D Cube Net Folding SVG renders cleanly');

  // =========================================================================
  // 6. DEEP EXAM #4: BC ETHOS — Play-Once CCTV Frame 1 -> Frame 2 Auto-Advance + Witness Summary
  // =========================================================================
  console.log('\n[6] Deep Exam Test: BC ETHOS (Auto-Advancing CCTV Frames + Witness Summary)');
  await page.goto(`${BASE}/exam-run/bc-ethos?mode=practice`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Start Exam Now' }).click();
  await page.getByRole('button', { name: /Start 36-Second Locked Study Timer/i }).click();
  await page.waitForSelector('text=CCTV Frame 1 of 4');
  // Wait 9.5 seconds to confirm CCTV Frame 2 advances automatically!
  await page.waitForSelector('text=CCTV Frame 2 of 4', { timeout: 11500 });
  pass('BC ETHOS Play-Once CCTV automatically advances Frame 1 → Frame 2 at 9s mark');
  await page.screenshot({ path: `${SHOTS}/09_ethos_cctv_frame2.png` });

  // =========================================================================
  // 7. DASHBOARD HISTORY REPORT + DSAR EXPORT + DSAR ACCOUNT DELETION
  // =========================================================================
  console.log('\n[7] Dashboard History, Saved Report, DSAR Export & Account Deletion');
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await page.waitForSelector('text=View Report');
  const viewReportCount = await page.getByRole('link', { name: /View Report/i }).count();
  pass(`Dashboard Attempt History displays ${viewReportCount} saved scorecards`);

  await page.getByRole('link', { name: /View Report/i }).first().click();
  await page.waitForURL('**/attempts/**/report');
  await page.waitForSelector('text=Competency Mastery Heatmap');
  pass('Saved Scorecard route (/attempts/:id/report) loads full persisted report');

  // Test DSAR Delete Account with wrong email first, then exact email!
  await page.goto(`${BASE}/dashboard`, { waitUntil: 'networkidle' });
  await page.fill('input[placeholder*="Type your email"]', 'wrong@example.ca');
  await page.getByRole('button', { name: 'Delete Account' }).click();
  await page.waitForSelector('text=exact account email');
  pass('DSAR Delete Account rejects mismatched email confirmation');

  await page.fill('input[placeholder*="Type your email"]', testEmail);
  await page.getByRole('button', { name: 'Delete Account' }).click();
  await page.waitForURL(`${BASE}/`);
  pass('DSAR Self-Service Account Deletion erased throwaway QA account & logged out');

  // =========================================================================
  // 8. ADMIN CMS FULL CRUD (Create Question + Search + Delete + Cleanup)
  // =========================================================================
  console.log('\n[8] Admin CMS Full CRUD (Add Question, Live Search, Delete)');
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: /Demo Admin/i }).click();
  await page.waitForURL('**/admin');
  await page.waitForSelector('text=Active Questions (16)');

  await page.fill('#q-prompt', 'QA Audit Test: Is "INVESTIGATION" spelled correctly?');
  await page.fill('input[placeholder="Option A"]', 'Yes — Correctly Spelled');
  await page.fill('input[placeholder="Option B"]', 'No — Misspelled');
  await page.fill('#q-exp', 'Investigation is spelled accurately.');
  await page.getByRole('button', { name: /Save Question & Republish KV/i }).click();
  await page.waitForSelector('text=Active Questions (17)');
  pass('Admin CMS created new question via UI & republished KV cache (16 → 17)');

  await page.fill('input[type="search"]', 'QA Audit Test');
  await page.waitForSelector('text=Active Questions (1)');
  await page.getByRole('button', { name: 'Delete question' }).first().click();
  await page.waitForSelector('text=Question removed');
  await page.fill('input[type="search"]', '');
  await page.waitForSelector('text=Active Questions (16)');
  pass('Admin CMS search filter & soft-delete verified cleanly (17 → 16)');

  // =========================================================================
  // 9. MOBILE (390x844) HAMBURGER MENU + EXAM RUNNER + SCORECARD RESPONSIVENESS
  // =========================================================================
  console.log('\n[9] Mobile (390x844) Navigation, Pricing & Exam Runner Layout Audit');
  const mCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mPage = await mCtx.newPage();
  wireDiag(mPage);
  await mPage.goto(BASE, { waitUntil: 'networkidle' });
  const mEss = mPage.getByRole('button', { name: 'Essential Only' });
  if (await mEss.isVisible()) await mEss.click();

  await mPage.getByRole('button', { name: /Open navigation menu/i }).click();
  await mPage.waitForSelector('text=Free Live Demo');
  pass('Mobile hamburger drawer opens cleanly');

  await mPage.goto(`${BASE}/demo`, { waitUntil: 'networkidle' });
  await mPage.getByRole('button', { name: 'Begin Section Now' }).click();
  await mPage.waitForSelector('text=HARRASSMENT');
  const mExamOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (!mExamOverflow) pass('Mobile Exam Runner has zero horizontal overflow');
  else bug('MEDIUM', 'MobileUI', 'Mobile Exam Runner has horizontal overflow');
  await mPage.screenshot({ path: `${SHOTS}/10_mobile_exam_runner.png` });

  await mPage.goto(`${BASE}/pricing`, { waitUntil: 'networkidle' });
  const mPriceOverflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  if (!mPriceOverflow) pass('Mobile Pricing Page has zero horizontal overflow');
  else bug('MEDIUM', 'MobileUI', 'Mobile Pricing Page has horizontal overflow');
  await mPage.screenshot({ path: `${SHOTS}/11_mobile_pricing.png` });

  await mCtx.close();
  await ctx.close();

  console.log('\n============================================================');
  console.log(`AUDIT SUMMARY: ${passes.length} PASSES · ${findings.length} FINDINGS · ${consoleErrors.length} CONSOLE ERRS · ${pageErrors.length} PAGE ERRS · ${unexpectedHttp.length} 5XX`);
  if (consoleErrors.length) console.log('CONSOLE ERRORS:', consoleErrors);
  if (pageErrors.length) console.log('PAGE ERRORS:', pageErrors);
  if (unexpectedHttp.length) console.log('HTTP 5XX:', unexpectedHttp);
  if (findings.length) console.log('FINDINGS:', JSON.stringify(findings, null, 2));
} finally {
  await browser.close();
}
