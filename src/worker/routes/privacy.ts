import { Hono } from 'hono';
import {
  type AuthVariables,
  clearAuthCookie,
  logSecurityEvent,
  requireAuth,
} from '../lib/security';
import { dsarDeleteSchema } from '../lib/validation';

export const privacyRoutes = new Hono<{ Bindings: Env; Variables: AuthVariables }>();

privacyRoutes.use('*', requireAuth);

/** PIPEDA & Quebec Law 25 Data Portability Export (DSAR) */
privacyRoutes.get('/export', async (c) => {
  const user = c.get('user')!;
  const [consents, orders, entitlements, attempts] = await Promise.all([
    c.env.DB.prepare(
      `SELECT consent_type, policy_version, granted, created_at FROM user_consents WHERE user_id = ? ORDER BY created_at DESC`
    )
      .bind(user.id)
      .all(),
    c.env.DB.prepare(
      `SELECT id, package_type, amount_cents, tax_cents, currency, status, created_at, paid_at FROM orders WHERE user_id = ? ORDER BY created_at DESC`
    )
      .bind(user.id)
      .all(),
    c.env.DB.prepare(
      `SELECT exam_id, starts_at, expires_at, status FROM entitlements WHERE user_id = ? ORDER BY created_at DESC`
    )
      .bind(user.id)
      .all(),
    c.env.DB.prepare(
      `SELECT id, exam_id, mode, status, raw_score, max_score, percentage, passed, started_at, completed_at
       FROM exam_attempts WHERE user_id = ? ORDER BY started_at DESC`
    )
      .bind(user.id)
      .all(),
  ]);

  logSecurityEvent(c, 'DSAR_EXPORT', user.id, {});

  return c.json({
    exportedAt: new Date().toISOString(),
    jurisdiction: 'Canada (PIPEDA & Quebec Law 25)',
    profile: user,
    consents: consents.results,
    orders: orders.results,
    entitlements: entitlements.results,
    examAttempts: attempts.results,
  });
});

/** PIPEDA & Quebec Law 25 Self-Service Account Deletion / Erasure */
privacyRoutes.post('/delete-request', async (c) => {
  const user = c.get('user')!;
  if (user.role === 'admin') {
    return c.json({ error: 'Admin accounts must be rotated via operator controls.' }, 400);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = dsarDeleteSchema.safeParse(body);
  if (!parsed.success || parsed.data.confirmEmail.toLowerCase() !== user.email.toLowerCase()) {
    return c.json({ error: 'Please enter your exact account email to confirm deletion.' }, 400);
  }

  logSecurityEvent(c, 'DSAR_ACCOUNT_DELETED', user.id, { reason: parsed.data.reason ?? '' });
  await c.env.EXAM_KV.delete(`active_jti:${user.id}`);
  await c.env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(user.id).run();
  clearAuthCookie(c);

  return c.json({ deleted: true });
});
