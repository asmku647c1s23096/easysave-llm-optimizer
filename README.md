# EasySave LLM — LLM Cost Optimizer

EasySave LLM is a full-stack prototype for estimating LLM workload costs, comparing task/quality-filtered model candidates, and exploring optimization scenarios. It keeps cost arithmetic deterministic in TypeScript and uses an optional server-side LLM only to extract structured fields from a plain-English workload description.

## Live deployment

- Frontend: https://easysave-llm-optimizer-1.onrender.com/
- Backend API (health): https://easysave-llm-optimizer.onrender.com/api/health

These are the deployment URLs shown during the development handoff. Confirm both are still live and correctly connected before submission.

## Features in the current prototype

- Workload form with local draft persistence, manual entry, JSON input, and plain-English intake fallback.
- Deterministic input/output token cost calculation.
- Task/quality-aware model candidate filtering and cost comparison.
- Sequential model-routing, prompt-caching, batch-scenario, and 20% provider-discount estimates to avoid double counting.
- Monthly and annualized savings estimates, CSV export, and locally saved reports.
- Lead capture with name/email and optional company, role, monthly spend band, and use case.
- Aggregate-only share records and generated Open Graph/Twitter SVG preview metadata.
- Node API rate limits, request-size bounds, server-side credentials, and a Supabase-backed daily AI budget design.

## Screenshots and demo video

Add at least three genuine screenshots (workload intake, results breakdown, and share/report view) to `docs/screenshots/` and link a real demo video here before submission. No screenshots or video are fabricated in this repository handoff.

## Stack

- Frontend: React, TypeScript, Vite
- Backend: Node.js built-in HTTP server
- Database: Supabase Postgres (REST API)
- AI intake: OpenAI API, server-side only
- Optional email: Resend
- CI: GitHub Actions

## Quick start

Requirements: Node.js 20.6+ and npm.

```bash
# Install frontend dependencies
npm --prefix frontend ci

# Terminal 1: backend
cp backend/.env.example backend/.env
npm run dev

# Terminal 2: frontend
cd frontend
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` and `/s/` to `http://localhost:8787`.

## Environment variables

Backend `backend/.env`:

- `PORT` (default `8787`)
- `APP_ORIGIN` (frontend origin)
- `PUBLIC_API_URL` (backend public origin)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose in a `VITE_*` variable)
- `OPENAI_API_KEY` (server-only)
- `AI_INTAKE_MODEL` (default `gpt-4o-mini`)
- `RESEND_API_KEY`, `ADMIN_EMAIL`, optional `FROM_EMAIL`

Frontend build environment:

- `VITE_API_BASE_URL` — backend origin. Leave blank locally to use the Vite proxy. For the Render static site, set it to the deployed backend service origin, not the static-site URL.

## Supabase setup

Run `backend/schema.sql` in the Supabase SQL editor. It creates the lead, share, and daily AI budget tables and budget RPC functions. Keep Row Level Security enabled and the service-role key only on the backend. The schema includes additive columns for role and monthly spend band.

## Build, tests, lint

```bash
npm --prefix frontend run build
npm --prefix frontend test
npm --prefix frontend run lint
node --check backend/server.js
```

CI is configured in `.github/workflows/ci.yml` to run lint, production build/type-check, tests, and backend syntax validation on pushes and pull requests to `main`.

## Architecture and decisions

See `ARCHITECTURE.md` for system/data flow, trust boundaries, cost/latency bounds, and a 10k reports/day scale-up plan. Key trade-offs:

1. Deterministic cost arithmetic instead of LLM-generated calculations.
2. Local report storage for a low-friction MVP; durable lead/share storage through Supabase.
3. Optional AI intake with a manual fallback.
4. A planning calculator rather than a live inference proxy/router.
5. Explicitly labeled cache, batch, and committed-capacity scenarios instead of guaranteed savings claims.

## Pricing and model evidence

`frontend/src/data/pricing.ts` is currently a prototype fixture. Model names, IDs, prices, cached-input rates, and verification dates require row-by-row confirmation. See `PRICING_SOURCES.md` and `MODEL_TIERS.md`. Do not use the demo values for procurement or represent them as verified provider quotes.

## Known gaps before assignment submission

- The current workload UI models one workload line at a time; the assignment asks for multiple workload lines.
- The parser needs stricter schema validation and explicit inferred-field review in the UI.
- Verify every exact model ID, provider price, cache rate, batch term, and model-quality claim against current official documentation.
- Run the full test suite and add API/security tests listed in `TESTS.md`.
- Configure and verify Supabase, OpenAI, and Resend credentials in Render; confirm the daily cap and persistent lead/share paths.
- Capture three real screenshots and a demo video.
- Complete three real customer interviews in `CUSTOMER_CONVERSATIONS.md`; do not invent quotes.
- Complete the remaining daily entries and personal retrospective answers honestly.
- Run Lighthouse against the deployed mobile site and record actual scores.

## Deployed URLs and ownership

The candidate owns the project code according to the assignment brief. No deployment, GitHub push, API integration, customer interview, pricing audit, or Lighthouse score should be considered complete solely because this README lists a target or configuration.
