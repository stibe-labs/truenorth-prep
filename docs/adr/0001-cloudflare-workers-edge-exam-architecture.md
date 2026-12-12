# ADR-0001: Edge-Native Cloudflare Workers Architecture for High-Concurrency Exam Simulation

- **Status:** Accepted
- **Date:** 2026-03-01
- **Context:** TrueNorth Prep serves timed Canadian law enforcement and border services exams (OACP SSPO, CBSA OTEE, RCMP OEA, Alberta APCAT, BC ETHOS) with strict timers, locked visual/text memory phases, and instant 6-layer scoring. Traffic spikes sharply when major federal/municipal hiring cycles open.

## Decision
1. **Compute & Static Assets:** Deploy a single **Cloudflare Worker** combining **Workers Static Assets CDN** (React 19 + Vite + Tailwind v4 SPA) with a **Hono** TypeScript API (`run_worker_first: ["/api/*"]`), avoiding legacy Cloudflare Pages setups.
2. **Zero-DB-Read Exam Delivery & `<5ms` Grading:** Because Cloudflare D1 instances process writes sequentially (~1,000 1ms QPS), active exams NEVER read from D1 per question. On Admin publish, the Worker compiles two immutable versioned JSON blobs into **Cloudflare KV** (`exam:public:{slug}:v{n}` stripped of all answer keys, and `exam:keys:{slug}:v{n}` server-only). Submitting an exam grades against KV in `<5ms` and commits attempt results + answers + FSRS spaced-repetition schedules in a single atomic `env.DB.batch([...])`.
3. **Payments & Security:** Use **Stripe Hosted Checkout (PCI SAQ A)** with automatic Canadian provincial tax calculation (`GST/HST/QST/PST`), business-derived idempotency keys, HMAC-verified durable `webhook_events` inbox, PBKDF2-SHA256 Web Crypto password hashing, pinned `HS256` `HttpOnly` session cookies with KV single-session concurrency enforcement, and PIPEDA / Quebec Law 25 consent & DSAR controls.

## Consequences
- Scales effortlessly to tens of thousands of simultaneous exam takers with `<20ms` edge latency and near-zero D1 contention.
- Requires keeping `wrangler types` in sync after binding edits and running `wrangler d1 migrations apply --remote` before production deployments.
