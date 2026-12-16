# EasySave LLM — LLM Cost Optimizer

EasySave LLM is a full-stack prototype for estimating LLM workload costs across providers, selecting task- and quality-appropriate models, and exploring cost optimization scenarios.

## Included capabilities

1. **Multi-provider workload costing** — local, versioned pricing catalog for OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq, and Together AI.
2. **Plain-English intake** — optional server-side AI parsing with manual form and JSON fallback. If AI credentials or daily budget are unavailable, a local heuristic parser keeps the workflow usable.
3. **Cost optimization engine** — input/output token cost, quality-aware model routing, prompt caching, batch-eligible workload estimates, and a 20% provider-discount scenario.
4. **Results dashboard** — current vs optimized cost, top-three model comparison chart, detailed comparison table, CSV export, and locally saved reports.
5. **Lead capture** — validated lead endpoint, database persistence, request rate limit, and optional Resend email notification. AI intake is protected by a $5/day server-side budget reservation.
6. **Privacy-safe share pages** — random share slug, public Open Graph/Twitter preview HTML, and an aggregate-only snapshot. Raw prompts, token counts, lead names, and emails are not included in the share record.

## Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js built-in HTTP server (no backend npm dependencies)
- Database: Supabase Postgres via REST API
- AI intake: OpenAI API (server-side only)
- Email: Resend API (server-side only)

## Run locally

Requirements: Node.js 20.6+ and npm.

1. Install frontend dependencies:

   ```bash
   cd frontend
   npm install
   cd ..
   ```

2. Configure the backend:

   ```bash
   cp backend/.env.example backend/.env
   ```

   Fill in Supabase URL and service-role key, OpenAI API key, Resend API key, and the frontend/backend origins. Keep `backend/.env` private; never put server keys in a `VITE_` variable.

3. Run the backend in terminal 1:

   ```bash
   npm run dev
   ```

4. Run the frontend in terminal 2:

   ```bash
   cd frontend
   npm run dev
   ```

   Open the Vite URL, normally `http://localhost:5173`.

The Vite development server proxies `/api` and `/s` to `http://localhost:8787`.

## Supabase setup

1. Create a Supabase project.
2. Open SQL Editor and run `backend/schema.sql`.
3. Copy the project URL and **service-role** key into `backend/.env`.
4. Keep the service-role key on the backend only. The SQL enables RLS and restricts the AI-budget RPC functions to `service_role`.

## Environment variables

Backend (`backend/.env`):

- `PORT` — API port (default `8787`).
- `APP_ORIGIN` — deployed frontend origin allowed by CORS and used for post-preview redirect.
- `PUBLIC_API_URL` — public backend origin used for share URLs and social previews.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — database access.
- `OPENAI_API_KEY`, optional `AI_INTAKE_MODEL` — AI workload parsing.
- `RESEND_API_KEY`, `ADMIN_EMAIL`, optional `FROM_EMAIL` — lead notification email.

Frontend (`frontend/.env`):

- `VITE_API_BASE_URL` — deployed backend origin. Leave blank locally to use the Vite proxy.

## Validate

```bash
npm run build
npm run test
npm run lint
```

## Pricing and assumptions

Pricing is a versioned snapshot in `frontend/src/data/pricing.ts`, expressed as USD per 1 million tokens. It is not a live provider pricing feed. Each row links to a provider pricing page and includes a `lastVerified` date; verify exact model availability, token tiers, cache rates, region, and provider terms before production use.

The optimization calculation is sequential to avoid double-counting: (1) route to the lowest-cost model matching task and quality, (2) apply estimated prompt-cache savings to the routed model's input tokens, (3) apply the illustrative 50% batch discount only to the remaining batch-eligible share, and (4) apply the 20% provider-discount scenario to the remaining cost. The combined saving is computed once against the current monthly cost. The 50% batch and 20% provider discounts are scenario assumptions, not guarantees from any provider.

The AI budget reserves up to $0.02 per AI intake request and enforces a maximum of $5 per UTC day using the Supabase RPC. The usage cost estimator is intentionally conservative and should be recalibrated to the actual intake model's current price if that model changes.

## Deployment outline

- Deploy the backend folder as a Node web service (Render or another Node host), with the environment variables above.
- Deploy `frontend` as a Vite static site (Vercel, Netlify, Cloudflare Pages, or Render Static Site).
- Set `VITE_API_BASE_URL` to the backend origin during the frontend build.
- Set backend `APP_ORIGIN` to the frontend origin and `PUBLIC_API_URL` to the backend origin.
- Run the Supabase schema before testing lead capture, AI-budget enforcement, or persistent share links.

## Current limitations to verify before submission

- The pricing catalog is static; there is no automatic pricing-feed updater.
- The AI intake needs a configured OpenAI key and Supabase database to run in AI mode under the $5/day cap; otherwise the manual/JSON/heuristic fallback is used.
- Lead persistence and durable share links need Supabase credentials; lead email needs Resend credentials.
- The share preview page is served by the backend. Configure the backend's public URL so social crawlers can fetch its Open Graph/Twitter metadata.
- This prototype estimates costs from average token counts and does not proxy real LLM inference requests.
