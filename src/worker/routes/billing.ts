import { Hono } from 'hono';
import { BRAND } from '../../shared/brand';
import { generateId, verifyStripeWebhookSignature } from '../lib/crypto';
import {
  type AuthVariables,
  checkRateLimit,
  getClientIp,
  isDevelopmentEnv,
  logSecurityEvent,
  requireAuth,
} from '../lib/security';
import {
  calculateCanadianTax,
  createStripeCheckoutSession,
  fulfillOrderAtomically,
} from '../lib/stripe';
import { createCheckoutSchema } from '../lib/validation';

export const billingRoutes = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

/** Public transparent tax estimator so users see exact CAD subtotal + GST/HST/QST before checkout */
billingRoutes.get('/quote', async (c) => {
  const packageType = c.req.query('packageType') === 'bundle_all' ? 'bundle_all' : 'single';
  const examSlug = c.req.query('examSlug') || '';
  const province = (c.req.query('province') || 'ON').toUpperCase();

  let subtotalCents: number = BRAND.bundlePriceCents;
  let itemTitle = 'All-Canada 5-Exam Simulator Pass (365 Days)';
  let accessDays: number = BRAND.bundleAccessDays;

  if (packageType === 'single') {
    const exam = await c.env.DB.prepare(
      `SELECT title, price_cents, access_days FROM exams WHERE slug = ? AND is_published = 1 LIMIT 1`
    )
      .bind(examSlug)
      .first<{ title: string; price_cents: number; access_days: number }>();
    if (!exam) {
      return c.json({ error: 'Selected exam package not found.' }, 404);
    }
    subtotalCents = exam.price_cents;
    itemTitle = `${exam.title} (${exam.access_days}-Day Full Access)`;
    accessDays = exam.access_days;
  }

  const quote = calculateCanadianTax(subtotalCents, province);
  return c.json({
    itemTitle,
    accessDays,
    currency: 'CAD',
    isStripeLive: Boolean(c.env.STRIPE_SECRET_KEY?.trim()),
    ...quote,
  });
});

/** Create authoritative server-priced checkout session (Stripe Hosted SAQ A or local dev sandbox) */
billingRoutes.post('/checkout', requireAuth, async (c) => {
  const user = c.get('user')!;
  const ip = getClientIp(c);
  const rl = await checkRateLimit(c.env, `chk:${user.id}:${ip}`, 15, 600);
  if (!rl.allowed) {
    return c.json({ error: 'Too many checkout requests. Please wait a moment.' }, 429);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = createCheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: parsed.error.issues[0]?.message || 'Invalid checkout request.' }, 400);
  }

  const { packageType, examSlug, province } = parsed.data;

  // Authoritative DB price lookup — client never dictates amounts (Security Pillar #18)
  let examId: string | null = null;
  let subtotalCents: number = BRAND.bundlePriceCents;
  let productName = 'All-Canada 5-Exam Pass (OACP, CBSA, RCMP, APCAT, ETHOS)';
  let productDesc = `${BRAND.bundleAccessDays}-day unlimited simulator, timed memory trainer & FSRS weak-spot engine. One-time CAD payment.`;

  if (packageType === 'single') {
    if (!examSlug) return c.json({ error: 'examSlug is required for single exam purchase.' }, 400);
    const exam = await c.env.DB.prepare(
      `SELECT id, title, price_cents, access_days FROM exams WHERE slug = ? AND is_published = 1 LIMIT 1`
    )
      .bind(examSlug)
      .first<{ id: string; title: string; price_cents: number; access_days: number }>();
    if (!exam) return c.json({ error: 'Exam package not found.' }, 404);
    examId = exam.id;
    subtotalCents = exam.price_cents;
    productName = exam.title;
    productDesc = `${exam.access_days}-day unlimited timed exam simulator, memory trainer & diagnostic scorecards. One-time CAD payment.`;
  }

  const quote = calculateCanadianTax(subtotalCents, province);
  const idempotencyKey =
    parsed.data.idempotencyKey ||
    `order-${user.id}-${packageType}-${examId ?? 'all'}-${Math.floor(Date.now() / 60000)}`;

  // Idempotent duplicate protection
  const existingOrder = await c.env.DB.prepare(
    `SELECT id, status, stripe_session_id, amount_cents, tax_cents FROM orders WHERE idempotency_key = ? LIMIT 1`
  )
    .bind(idempotencyKey)
    .first<{
      id: string;
      status: string;
      stripe_session_id: string | null;
      amount_cents: number;
      tax_cents: number;
    }>();

  if (existingOrder && existingOrder.status === 'paid') {
    return c.json({
      mode: 'already_paid',
      orderId: existingOrder.id,
      redirectUrl: '/dashboard?unlocked=1',
    });
  }

  const orderId = existingOrder?.id ?? generateId('ord');
  const appUrl = (c.env.APP_URL || new URL(c.req.url).origin).replace(/\/$/, '');

  if (!existingOrder) {
    await c.env.DB.prepare(
      `INSERT INTO orders (id, user_id, package_type, exam_id, amount_cents, tax_cents, currency, status, idempotency_key)
       VALUES (?, ?, ?, ?, ?, ?, 'CAD', 'pending', ?)`
    )
      .bind(orderId, user.id, packageType, examId, quote.subtotalCents, quote.taxCents, idempotencyKey)
      .run();
  }

  // Live Stripe Hosted Checkout when STRIPE_SECRET_KEY is bound
  const stripeKey = c.env.STRIPE_SECRET_KEY?.trim();
  if (stripeKey) {
    try {
      const session = await createStripeCheckoutSession({
        stripeSecretKey: stripeKey,
        orderId,
        idempotencyKey,
        customerEmail: user.email,
        productName,
        productDescription: productDesc,
        unitAmountCents: quote.subtotalCents,
        successUrl: `${appUrl}/dashboard?checkout=success&order=${orderId}`,
        cancelUrl: `${appUrl}/pricing?checkout=cancelled`,
      });

      await c.env.DB.prepare(`UPDATE orders SET stripe_session_id = ? WHERE id = ?`)
        .bind(session.id, orderId)
        .run();

      return c.json({
        mode: 'stripe',
        orderId,
        checkoutUrl: session.url,
        quote,
      });
    } catch (err) {
      logSecurityEvent(c, 'STRIPE_CHECKOUT_ERROR', user.id, {
        orderId,
        message: err instanceof Error ? err.message.slice(0, 160) : 'unknown',
      });
      return c.json({ error: 'Payment processor temporarily unavailable. Please try again.' }, 502);
    }
  }

  // Strictly dev-only sandbox checkout flow (fail-closed in production! Security Pillar #9)
  if (!isDevelopmentEnv(c.env)) {
    return c.json({ error: 'Payment gateway is not configured on this environment.' }, 503);
  }

  const devSessionId = `cs_dev_${orderId}`;
  await c.env.DB.prepare(`UPDATE orders SET stripe_session_id = ? WHERE id = ?`)
    .bind(devSessionId, orderId)
    .run();

  const fulfilled = await fulfillOrderAtomically(envFromCtx(c), orderId, `pi_dev_${orderId}`, quote.totalCents);
  if (!fulfilled.fulfilled) {
    return c.json({ error: fulfilled.reason || 'Could not complete sandbox order.' }, 500);
  }

  return c.json({
    mode: 'dev_instant',
    orderId,
    quote,
    unlocked: true,
    redirectUrl: `/dashboard?unlocked=1&exam=${examSlug || 'all'}`,
  });
});

/** List user's own order receipts (strictly scoped to user_id) */
billingRoutes.get('/orders', requireAuth, async (c) => {
  const user = c.get('user')!;
  const res = await c.env.DB.prepare(
    `SELECT o.id, o.package_type, o.exam_id, e.title AS exam_title, o.amount_cents, o.tax_cents,
            o.currency, o.status, o.created_at, o.paid_at
     FROM orders o
     LEFT JOIN exams e ON e.id = o.exam_id
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC
     LIMIT 25`
  )
    .bind(user.id)
    .all();
  return c.json({ orders: res.results });
});

/** Stripe Webhook Handler with HMAC Verification + Durable Inbox + Authoritative Fulfillment */
export const stripeWebhookRoutes = new Hono<{ Bindings: Env }>();

stripeWebhookRoutes.post('/stripe', async (c) => {
  const webhookSecret = c.env.STRIPE_WEBHOOK_SECRET?.trim();
  const sigHeader = c.req.header('stripe-signature');
  if (!webhookSecret || !sigHeader) {
    return c.json({ error: 'Missing webhook signature configuration' }, 400);
  }

  const rawBody = await c.req.text();
  const validSig = await verifyStripeWebhookSignature(rawBody, sigHeader, webhookSecret);
  if (!validSig) {
    logSecurityEvent(c, 'STRIPE_WEBHOOK_INVALID_SIG', null, {});
    return c.json({ error: 'Invalid Stripe signature' }, 400);
  }

  let event: {
    id: string;
    type: string;
    data?: {
      object?: {
        id?: string;
        payment_intent?: string;
        payment_status?: string;
        amount_total?: number;
        metadata?: { order_id?: string };
      };
    };
  };
  try {
    event = JSON.parse(rawBody);
  } catch {
    return c.json({ error: 'Malformed JSON payload' }, 400);
  }

  if (!event.id || !event.type) {
    return c.json({ error: 'Missing event fields' }, 400);
  }

  // Durable inbox insert — idempotent on (provider, event_id)
  const inboxRes = await c.env.DB.prepare(
    `INSERT OR IGNORE INTO webhook_events (provider, event_id, event_type, payload_json, status, attempts)
     VALUES ('stripe', ?, ?, ?, 'pending', 1)`
  )
    .bind(event.id, event.type, rawBody)
    .run();

  if ((inboxRes.meta?.changes ?? 0) === 0) {
    const existing = await c.env.DB.prepare(
      `SELECT status FROM webhook_events WHERE provider = 'stripe' AND event_id = ? LIMIT 1`
    )
      .bind(event.id)
      .first<{ status: string }>();
    if (existing?.status === 'completed') {
      return c.json({ received: true, duplicate: true });
    }
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const obj = event.data?.object;
      const orderId = obj?.metadata?.order_id;
      if (orderId && obj?.payment_status === 'paid') {
        const res = await fulfillOrderAtomically(
          c.env,
          orderId,
          typeof obj.payment_intent === 'string' ? obj.payment_intent : null,
          typeof obj.amount_total === 'number' ? obj.amount_total : undefined
        );
        if (!res.fulfilled) {
          logSecurityEvent(c, 'STRIPE_FULFILL_MISMATCH', null, { orderId, reason: res.reason });
          throw new Error(res.reason || 'Fulfillment rejected');
        }
      }
    } else if (event.type === 'charge.refunded' || event.type === 'charge.dispute.created') {
      const orderId = event.data?.object?.metadata?.order_id;
      if (orderId) {
        const nextStatus = event.type === 'charge.refunded' ? 'refunded' : 'disputed';
        await c.env.DB.batch([
          c.env.DB.prepare(`UPDATE orders SET status = ? WHERE id = ?`).bind(nextStatus, orderId),
          c.env.DB.prepare(`UPDATE entitlements SET status = 'revoked' WHERE order_id = ?`).bind(orderId),
        ]);
      }
    }

    await c.env.DB.prepare(
      `UPDATE webhook_events
       SET status = 'completed', processed_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
       WHERE provider = 'stripe' AND event_id = ?`
    )
      .bind(event.id)
      .run();

    return c.json({ received: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message.slice(0, 240) : 'processing error';
    await c.env.DB.prepare(
      `UPDATE webhook_events SET status = 'failed', attempts = attempts + 1, last_error = ?
       WHERE provider = 'stripe' AND event_id = ?`
    )
      .bind(msg, event.id)
      .run();
    return c.json({ error: 'Event processing failed; will retry.' }, 500);
  }
});

function envFromCtx(c: { env: Env }): Env {
  return c.env;
}
