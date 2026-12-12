# TrueNorth Prep — Canadian Police & Border Services Exam Simulator

Edge-native Canadian exam preparation platform deployed on **Cloudflare Workers** (`Hono` + `D1` + `KV` + `R2` + `Workers Static Assets` + `React 19` + `Tailwind CSS v4` + `Stripe Checkout`).

## Supported Canadian Entrance Exams
1. **Ontario OACP Certificate — SSPO** *(also mirrors Saskatchewan SIGMA)* — Rapid Yes/No spelling, vocabulary, grammar, one-way SVG patrol maps, scenarios, optional `−0.25` negative-marking analyzer.
2. **CBSA Border Services — OTEE** — 4 independently gated competencies (60% minimum per skill), interactive cargo manifest & discrepancy tables, MOST/LEAST situational judgment, objective report writing.
3. **RCMP Online Entrance Assessment (OEA)** — Locked timed visual suspect lineup & vehicle BOLO memory trainer, 2D/3D spatial cube-net visualizations, 5-min language sprints, non-calc math, workstyle consistency.
4. **Alberta APCAT** — Two-stage confiscated Study Booklet (BOLOs, Alberta plates, timelines, directives) + 70% cutoff calibration.
5. **BC ETHOS (JIBC)** — Play-once 4-frame CCTV crime scene storyboard (pause & rewind locked), police bulletin recall, non-calc math, witness summary hearsay filter, report editing.

## Local Development

```bash
cd /Users/pydart/Canada-exam
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev
```

### Seeded Local Test Accounts
- **Demo Student:** `alex.student@truenorthprep.ca` / `StudentCanada2026!` *(OACP & CBSA pre-unlocked; RCMP, APCAT, ETHOS ready to test checkout)*
- **Demo Admin:** `admin@truenorthprep.ca` / `AdminCanada2026!` *(Full Admin Question CMS + KV Edge Publish)*

## Production Deployment to Cloudflare Workers

1. Provision your Cloudflare D1 database, KV namespace, and R2 bucket:
   ```bash
   npx wrangler d1 create canada_exam_db
   npx wrangler kv namespace create EXAM_KV
   npx wrangler r2 bucket create truenorth-exam-media
   ```
2. Update `database_id` and KV `id` in `wrangler.jsonc`, and set `ENVIRONMENT = "production"`, `APP_URL`, and `ALLOWED_ORIGINS`.
3. Set production secrets (never commit secrets):
   ```bash
   npx wrangler secret put JWT_SECRET
   npx wrangler secret put STRIPE_SECRET_KEY
   npx wrangler secret put STRIPE_WEBHOOK_SECRET
   npx wrangler secret put TURNSTILE_SECRET
   ```
4. Apply remote D1 migrations and deploy:
   ```bash
   npm run db:migrate:remote
   npm run deploy
   ```
