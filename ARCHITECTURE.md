# Architecture

## System overview

```mermaid
flowchart LR
  U[User browser] --> FE[React + TypeScript + Vite]
  FE -->|local deterministic calculations| CE[Cost and optimization engine]
  FE -->|POST /api/parse-intake| API[Node.js HTTP API]
  FE -->|POST /api/leads| API
  FE -->|POST /api/share| API
  API -->|server-side only| OAI[OpenAI API]
  API -->|service-role REST| DB[(Supabase Postgres)]
  API -->|optional notification| MAIL[Resend]
  Crawler[Social preview crawler] -->|GET /s/:slug| API
```

## Request and data flow

1. The browser collects workload volumes, token averages, task, quality, repeated-prefix share, and batch-eligible share. The form is intended to persist locally; saved reports currently use browser `localStorage`.
2. Cost calculations run in TypeScript in the browser. They use the versioned model catalog and do not send workload prompts or token-level inputs to an LLM.
3. Plain-English intake posts a bounded description to `/api/parse-intake`. The backend calls OpenAI only when configured and when the Supabase-backed daily budget reservation succeeds. Otherwise it returns a heuristic/manual fallback.
4. Lead data is validated and rate-limited by the backend, then inserted into Supabase. Resend notification is optional.
5. Share creation stores aggregate model names and cost totals only. Public share pages expose no lead identity, email, raw prompt, or company data.

## Stack rationale

- React, TypeScript, and Vite provide a compact interactive client and static deployment output.
- The Node built-in HTTP server avoids an extra backend runtime dependency for a small API surface.
- Supabase Postgres provides durable lead/share storage and transactional budget reservation through SQL RPC.
- OpenAI is restricted to intake extraction. Deterministic code owns cost arithmetic and model ranking.
- Resend is an optional transactional notification provider.

## Cost and latency bounds

- AI intake has an 8 KB request-body limit, 3,000-character description limit, per-IP rate limit, maximum response tokens, and a server-side $5 UTC-day budget reservation. The reservation is $0.02 per call; actual settlement is capped at the reservation. Confirm the actual model price and refine the estimator before production.
- Cost calculations are local and should not incur model inference latency or token charges.
- If the AI provider, database, or budget reservation is unavailable, intake must clearly fall back to heuristic/manual entry. It must not silently fabricate certainty.

## 10,000 reports/day considerations

The current prototype is not load-tested for 10,000 reports/day. Before claiming that capacity: move in-memory rate-limit buckets to a shared store, add database indexes and connection pooling, use idempotency for lead/share writes, add request timeouts and structured observability, cache static pricing metadata, load-test the API and Supabase plan, and place the API behind a managed rate limiter/WAF. Share reads can use short-lived CDN caching. AI intake should remain separately throttled by its hard daily spend budget.

## Trust boundaries

- `OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `RESEND_API_KEY` belong only in backend environment variables.
- Never expose service-role credentials in `VITE_*` variables or frontend bundles.
- Public share data is an aggregate snapshot. Lead PII is stored separately and never copied into share rows.
- Pricing catalog values and discount assumptions are estimates, not provider quotes.
