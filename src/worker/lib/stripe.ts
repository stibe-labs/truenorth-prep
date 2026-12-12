import { BRAND } from '../../shared/brand';
import { generateId } from './crypto';

export interface CanadianTaxQuote {
  province: string;
  label: string;
  rate: number;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

const PROVINCIAL_TAX_RATES: Record<string, { label: string; rate: number }> = {
  ON: { label: 'HST (13%)', rate: 0.13 },
  NS: { label: 'HST (15%)', rate: 0.15 },
  NB: { label: 'HST (15%)', rate: 0.15 },
  NL: { label: 'HST (15%)', rate: 0.15 },
  PE: { label: 'HST (15%)', rate: 0.15 },
  QC: { label: 'GST + QST (14.975%)', rate: 0.14975 },
  BC: { label: 'GST (5%)', rate: 0.05 },
  AB: { label: 'GST (5%)', rate: 0.05 },
  SK: { label: 'GST (5%)', rate: 0.05 },
  MB: { label: 'GST (5%)', rate: 0.05 },
  NT: { label: 'GST (5%)', rate: 0.05 },
  NU: { label: 'GST (5%)', rate: 0.05 },
  YT: { label: 'GST (5%)', rate: 0.05 },
};

export function calculateCanadianTax(subtotalCents: number, province: string): CanadianTaxQuote {
  const cfg = PROVINCIAL_TAX_RATES[province] ?? PROVINCIAL_TAX_RATES.ON;
  const taxCents = Math.round(subtotalCents * cfg.rate);
  return {
    province,
    label: cfg.label,
    rate: cfg.rate,
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents,
  };
}

/** Creates a real Stripe Hosted Checkout Session (PCI SAQ A) with business-derived Idempotency-Key */
export async function createStripeCheckoutSession(params: {
  stripeSecretKey: string;
  orderId: string;
  idempotencyKey: string;
  customerEmail: string;
  productName: string;
  productDescription: string;
  unitAmountCents: number;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ id: string; url: string }> {
  const body = new URLSearchParams({
    mode: 'payment',
    customer_email: params.customerEmail,
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    'automatic_tax[enabled]': 'true',
    'line_items[0][quantity]': '1',
    'line_items[0][price_data][currency]': 'cad',
    'line_items[0][price_data][unit_amount]': String(params.unitAmountCents),
    'line_items[0][price_data][product_data][name]': params.productName,
    'line_items[0][price_data][product_data][description]': params.productDescription,
    'metadata[order_id]': params.orderId,
    'payment_intent_data[metadata][order_id]': params.orderId,
  });

  const resp = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${params.stripeSecretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Idempotency-Key': params.idempotencyKey,
    },
    body,
    signal: AbortSignal.timeout(8000),
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => '');
    throw new Error(`Stripe checkout creation failed (${resp.status}): ${errText.slice(0, 200)}`);
  }

  const session = (await resp.json()) as { id?: string; url?: string };
  if (!session.id || !session.url) {
    throw new Error('Stripe returned incomplete checkout session payload');
  }
  return { id: session.id, url: session.url };
}

/**
 * Atomic, idempotent order fulfillment in a single D1 batch:
 *  - Transitions order `pending → paid` (safe to replay — never double-grants entitlements)
 *  - Grants entitlements for either a single exam or all published exams (`bundle_all`).
 */
export async function fulfillOrderAtomically(
  env: Env,
  orderId: string,
  stripePaymentIntentId: string | null,
  verifiedTotalCents?: number
): Promise<{ fulfilled: boolean; alreadyPaid: boolean; reason?: string }> {
  const order = await env.DB.prepare(
    `SELECT id, user_id, package_type, exam_id, amount_cents, tax_cents, status
     FROM orders WHERE id = ? LIMIT 1`
  )
    .bind(orderId)
    .first<{
      id: string;
      user_id: string;
      package_type: 'single' | 'bundle_all';
      exam_id: string | null;
      amount_cents: number;
      tax_cents: number;
      status: string;
    }>();

  if (!order) return { fulfilled: false, alreadyPaid: false, reason: 'Order not found' };
  if (order.status === 'paid') return { fulfilled: true, alreadyPaid: true };
  if (order.status !== 'pending') {
    return { fulfilled: false, alreadyPaid: false, reason: `Invalid order state: ${order.status}` };
  }

  // Authoritative amount check (Security Pillar #18)
  if (typeof verifiedTotalCents === 'number') {
    const expectedMin = order.amount_cents;
    if (verifiedTotalCents < expectedMin) {
      return {
        fulfilled: false,
        alreadyPaid: false,
        reason: `Verified payment ${verifiedTotalCents} < authoritative subtotal ${expectedMin}`,
      };
    }
  }

  let targetExams: Array<{ id: string; access_days: number }> = [];
  if (order.package_type === 'bundle_all') {
    const res = await env.DB.prepare(`SELECT id, access_days FROM exams WHERE is_published = 1`).all<{
      id: string;
      access_days: number;
    }>();
    targetExams = res.results.map((r) => ({ id: r.id, access_days: BRAND.bundleAccessDays }));
  } else if (order.exam_id) {
    const ex = await env.DB.prepare(`SELECT id, access_days FROM exams WHERE id = ? LIMIT 1`)
      .bind(order.exam_id)
      .first<{ id: string; access_days: number }>();
    if (ex) targetExams = [ex];
  }

  if (targetExams.length === 0) {
    return { fulfilled: false, alreadyPaid: false, reason: 'No target exams resolved for order' };
  }

  const nowIso = new Date().toISOString();
  const statements: D1PreparedStatement[] = [
    env.DB.prepare(
      `UPDATE orders
       SET status = 'paid',
           stripe_payment_intent_id = COALESCE(?, stripe_payment_intent_id),
           paid_at = ?
       WHERE id = ? AND status = 'pending'`
    ).bind(stripePaymentIntentId, nowIso, order.id),
  ];

  for (const ex of targetExams) {
    const expiresIso = new Date(Date.now() + ex.access_days * 24 * 60 * 60 * 1000).toISOString();
    statements.push(
      env.DB.prepare(
        `INSERT INTO entitlements (id, user_id, exam_id, order_id, starts_at, expires_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'active')`
      ).bind(generateId('ent'), order.user_id, ex.id, order.id, nowIso, expiresIso)
    );
  }

  const batchResult = await env.DB.batch(statements);
  const updateChanges = batchResult[0]?.meta?.changes ?? 0;
  if (updateChanges === 0) {
    // Another concurrent webhook already transitioned it
    return { fulfilled: true, alreadyPaid: true };
  }
  return { fulfilled: true, alreadyPaid: false };
}
