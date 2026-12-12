import { BRAND } from '../../shared/brand';

type LegalKind = 'privacy' | 'terms' | 'refund' | 'cookies' | 'accessibility';

export function LegalPage({ kind }: { kind: LegalKind }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <article className="civic-card rounded-lg p-6 sm:p-10 space-y-6 text-sm text-slate-700 leading-relaxed">
        {kind === 'privacy' && (
          <>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#0C192C]">
              Privacy Policy (PIPEDA &amp; Quebec Law 25)
            </h1>
            <p className="text-xs text-slate-500">Policy Version: 2026-03 · Entity: {BRAND.legalEntity}</p>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">1. Designated Privacy Officer</h2>
              <p>
                In accordance with Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA) and
                Quebec’s Act Respecting the Protection of Personal Information in the Private Sector (Law 25), our
                designated Privacy Officer is <strong>{BRAND.privacyOfficer}</strong>, reachable at{' '}
                <a href={`mailto:${BRAND.privacyEmail}`} className="underline text-[#B91C1C]">
                  {BRAND.privacyEmail}
                </a>{' '}
                or {BRAND.address}.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">2. Data Collected &amp; Minimization</h2>
              <p>
                We collect only data strictly needed to provide your exam simulator: full name, email address,
                PBKDF2-SHA256 salted password hash (never stored in plaintext), consent audit records, Canadian
                province for tax calculation, order identifiers (no raw card data — processed by Stripe SAQ A), and
                your practice exam scores and FSRS study intervals.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">3. Automated Scoring &amp; Cross-Border Transfers</h2>
              <p>
                Your practice test scores, competency breakdowns, and FSRS spaced-repetition schedules are calculated
                deterministically by our scoring engine to personalize your study drills. Infrastructure is hosted on
                Cloudflare Workers global edge nodes and Stripe (Canada/US) under formal data processing safeguards.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">4. Your Rights (Access, Portability &amp; Erasure)</h2>
              <p>
                Signed-in users can export all personal records in JSON format or permanently delete their account at
                any time directly from the <strong>My Portal → Privacy &amp; Data Controls</strong> panel.
              </p>
            </section>
          </>
        )}

        {kind === 'terms' && (
          <>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Terms of Service</h1>
            <p className="text-xs text-slate-500">Effective Version: 2026-03 · {BRAND.legalEntity}</p>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
              <strong>Independent Preparation Disclaimer:</strong> {BRAND.disclaimer}
            </div>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">1. Account Licensing &amp; Anti-Piracy</h2>
              <p>
                Paid exam packages grant a personal, non-transferable license for the stated access duration (180 or
                365 days). Concurrent account sharing, automated scraping, or redistribution of practice questions or
                explanations is prohibited and enforced via single-session controls.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">2. Honest Availability Target</h2>
              <p>
                We target 99.5% best-effort platform availability excluding planned maintenance windows. Practice
                results provide realistic diagnostic readiness estimates and do not guarantee hiring outcomes by any
                Canadian law enforcement agency.
              </p>
            </section>
          </>
        )}

        {kind === 'refund' && (
          <>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Refund &amp; Pass-Extension Policy
            </h1>
            <p className="text-xs text-slate-500">Transparent Terms · Zero Recurring Billing</p>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">7-Day Unconditional Satisfaction Window</h2>
              <p>
                If you are not satisfied with the simulator within 7 calendar days of purchase and have completed fewer
                than 2 full timed exams, email{' '}
                <a href={`mailto:${BRAND.supportEmail}`} className="underline text-[#B91C1C]">
                  {BRAND.supportEmail}
                </a>{' '}
                with your order ID for a prompt refund to your original payment method within 5–10 business days.
              </p>
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-slate-900">Free Retake-Cycle Access Extension</h2>
              <p>
                If you complete all practice modules for your exam and do not pass your official written test, send us
                your redacted official notice within 30 days and we will extend your simulator access free of charge
                through your next eligible Canadian agency retake window.
              </p>
            </section>
          </>
        )}

        {kind === 'cookies' && (
          <>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Cookie Policy</h1>
            <p>
              We use a single essential <code>HttpOnly; SameSite=Lax</code> session cookie (<code>tnp_session</code>)
              strictly required for secure login and exam progress preservation. Optional analytics cookies are
              blocked by default until you affirmatively accept them via our Cookie Settings banner.
            </p>
          </>
        )}

        {kind === 'accessibility' && (
          <>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Accessibility Statement (WCAG 2.1 AA)
            </h1>
            <p>
              {BRAND.name} is designed to conform to WCAG 2.1 Level AA standards: high-contrast palettes (≥ 4.5:1),
              full keyboard exam navigation (A–D / 1–4 / Y–N / Flag / Skip), semantic landmarks, descriptive alt text
              on all SVG maps and forensic graphics, and support for <code>prefers-reduced-motion</code>. Contact{' '}
              <a href={`mailto:${BRAND.supportEmail}`} className="underline text-[#B91C1C]">
                {BRAND.supportEmail}
              </a>{' '}
              for accommodation support.
            </p>
          </>
        )}
      </article>
    </div>
  );
}
