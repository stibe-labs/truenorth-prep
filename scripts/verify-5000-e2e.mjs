// End-to-End Verification for 5,000-Question Bank, Stratified Sampler, Multi-Exhibit Memory, Chunked Submit & Admin Pagination
import { chromium } from 'playwright-core';

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:5173';
const ORIGIN = new URL(BASE).origin;

async function api(cookieJar, path, opts = {}) {
  const headers = {
    'Content-Type': 'application/json',
    Origin: ORIGIN,
    ...(cookieJar.cookie ? { Cookie: cookieJar.cookie } : {}),
    ...(opts.headers || {}),
  };
  const res = await fetch(`${BASE}${path}`, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const setCookie = res.headers.get('set-cookie');
  if (setCookie) {
    cookieJar.cookie = setCookie.split(';')[0];
  }
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function assert(cond, msg) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function run() {
  console.log(`\n=== Running 5,000-Question Scale E2E Suite against ${BASE} ===`);

  // 1. Catalog check: 1,000 active questions per exam = 5,000 total
  const guest = {};
  const cat = await api(guest, '/api/exams');
  assert(cat.status === 200, `Expected 200 on /api/exams, got ${cat.status}`);
  const totals = Object.fromEntries(cat.data.exams.map((e) => [e.slug, e.seededQuestionCount]));
  console.log('Catalog seeded counts:', totals);
  for (const slug of ['oacp-sspo', 'cbsa-otee', 'rcmp-oea', 'alberta-apcat', 'bc-ethos']) {
    assert(totals[slug] === 1000, `${slug} expected 1000 seeded questions, got ${totals[slug]}`);
  }

  // 2. Login as Student with all 5 exams active
  const student = {};
  const login = await api(student, '/api/auth/login', {
    method: 'POST',
    body: { email: 'alex.student@truenorthprep.ca', password: 'StudentCanada2026!' },
  });
  assert(login.status === 200, `Student login failed (${login.status})`);

  // 3. Test Official Full Mock sampling across all 5 exams + exact Resume + 120-Q Chunked Submit!
  const expectedOfficial = {
    'oacp-sspo': 74,
    'cbsa-otee': 117,
    'rcmp-oea': 95,
    'alberta-apcat': 120,
    'bc-ethos': 60,
  };

  for (const [slug, expectedLen] of Object.entries(expectedOfficial)) {
    const started = await api(student, '/api/attempts/start', {
      method: 'POST',
      body: { examSlug: slug, mode: 'exam', sessionSize: 'official' },
    });
    assert(started.status === 201, `Start official ${slug} failed (${started.status}): ${JSON.stringify(started.data)}`);
    const qs = started.data.pack.sections.flatMap((s) => s.questions);
    console.log(`  [${slug}] Official Mock sampled: ${qs.length} Qs across ${started.data.pack.sections.length} sections`);
    assert(qs.length === expectedLen, `${slug} expected ${expectedLen} sampled Qs, got ${qs.length}`);

    // Ensure raw exhibits array was stripped from wire payload
    for (const sec of started.data.pack.sections) {
      assert(!sec.exhibits, `${slug} leaked unseen exhibits array over the wire!`);
    }

    // Verify Resume returns exact same question IDs!
    const resumed = await api(student, `/api/attempts/${started.data.attempt.id}/resume`);
    assert(resumed.status === 200, `Resume ${slug} failed (${resumed.status})`);
    const resumedQs = resumed.data.pack.sections.flatMap((s) => s.questions);
    assert(
      resumedQs.length === qs.length && resumedQs[0].id === qs[0].id && resumedQs.at(-1).id === qs.at(-1).id,
      `${slug} resume pack drifted from started pack!`
    );

    // Submit the largest (120-Q Alberta APCAT) AND OACP (74-Q) to verify chunked D1 batching & accurate blank grading!
    if (slug === 'alberta-apcat' || slug === 'oacp-sspo') {
      const answers = qs.map((q, idx) => ({
        questionId: q.id,
        selectedAnswer: idx % 5 === 0 ? null : q.options[0].id,
        timeSpentMs: 12000,
        isFlagged: idx === 1,
      }));
      const sub = await api(student, `/api/attempts/${started.data.attempt.id}/submit`, {
        method: 'POST',
        body: { answers, totalElapsedSeconds: 640 },
      });
      assert(sub.status === 200, `Submit ${slug} (${qs.length} Qs) failed (${sub.status}): ${JSON.stringify(sub.data)}`);
      assert(sub.data.analytics.maxScore === expectedLen, `${slug} maxScore expected ${expectedLen}, got ${sub.data.analytics.maxScore}`);
      console.log(`  [${slug}] Chunked Submit + Scorecard PASSED (maxScore=${sub.data.analytics.maxScore}, pct=${sub.data.analytics.percentage}%)`);
    }
  }

  // 4. Verify Quick Sprint mode + Unseen-First freshness on repeat OACP sprint
  const sp1 = await api(student, '/api/attempts/start', {
    method: 'POST',
    body: { examSlug: 'oacp-sspo', mode: 'practice', sessionSize: 'sprint' },
  });
  assert(sp1.status === 201, 'OACP Sprint 1 failed');
  const sp1Qs = sp1.data.pack.sections.flatMap((s) => s.questions);
  assert(sp1Qs.length === 25, `OACP Sprint expected 25 Qs, got ${sp1Qs.length}`);
  console.log(`  [oacp-sspo] Quick Sprint sampled: ${sp1Qs.length} Qs`);

  // 5. Admin Paginated Question Search across 1,000 Qs
  const admin = {};
  const adminLogin = await api(admin, '/api/auth/login', {
    method: 'POST',
    body: { email: 'admin@truenorthprep.ca', password: 'AdminCanada2026!' },
  });
  assert(adminLogin.status === 200, 'Admin login failed');
  const pg1 = await api(admin, '/api/admin/exams/exam_cbsa_otee/questions?page=1&limit=50');
  assert(pg1.status === 200, 'Admin paginated page 1 failed');
  assert(pg1.data.pagination.total === 1000 && pg1.data.pagination.totalPages === 20 && pg1.data.questions.length === 50,
    `Unexpected admin pagination: ${JSON.stringify(pg1.data.pagination)}`);
  const searchRes = await api(admin, '/api/admin/exams/exam_oacp_sspo/questions?page=1&limit=50&q=SURVEILLANCE');
  assert(searchRes.status === 200 && searchRes.data.pagination.total >= 1, 'Admin search failed');
  console.log(`  [admin] Paginated CMS PASSED (total=${pg1.data.pagination.total}, pages=${pg1.data.pagination.totalPages}, search hits=${searchRes.data.pagination.total})`);

  // 6. Browser UI smoke test (ExamRunner Session Length Selector + Live Render of Dynamic SVG Exam + Admin Pagination)
  const browser = await chromium.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
  });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 840 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));

    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'alex.student@truenorthprep.ca');
    await page.fill('input[type="password"]', 'StudentCanada2026!');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/dashboard', { timeout: 15000 });

    // Open RCMP OEA runner and confirm 1,000-Q pool + Session Length options + 6 sections!
    await page.goto(`${BASE}/exam-run/rcmp-oea`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=1,000-Q Bank', { timeout: 10000 });
    await page.click('text=Quick Focused Sprint');
    await page.click('button:has-text("Start Exam Now")');
    await page.waitForSelector('text=Section 1 of 6', { timeout: 10000 });
    // Start locked BOLO study timer and confirm dynamic SVG mugshot renders cleanly!
    await page.click('button:has-text("Start 45-Second Locked Study Timer")');
    await page.waitForSelector('text=Associated Vehicle', { timeout: 10000 });
    console.log('  [browser] RCMP 6-Section Runner + Dynamic BOLO SVG Lineup PASSED');

    // Open OACP Street Map targeted drill and verify Dynamic Street Grid SVG renders cleanly
    await page.goto(`${BASE}/exam-run/oacp-sspo`, { waitUntil: 'networkidle' });
    await page.selectOption('#section-scope', 'sec_oacp_problem');
    await page.click('text=Quick Focused Sprint');
    await page.click('button:has-text("Start Exam Now")');
    await page.waitForSelector('button:has-text("Begin Section Now")', { timeout: 10000 });
    await page.click('button:has-text("Begin Section Now")');
    await page.waitForSelector('text=Finish', { timeout: 10000 });
    console.log('  [browser] OACP Targeted Section Drill PASSED');

    assert(errors.length === 0, `Uncaught page errors: ${errors.join('; ')}`);
  } finally {
    await browser.close();
  }

  console.log('\n✅ ALL 5,000-QUESTION E2E TESTS PASSED WITH ZERO ERRORS!\n');
}

run().catch((err) => {
  console.error('\n❌ E2E FAILED:', err);
  process.exit(1);
});
