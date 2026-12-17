# Unit economics (initial hypothesis)

## Product and cost drivers

EasySave LLM is currently a decision-support tool, not an inference gateway. The browser-side cost calculator has negligible marginal compute cost per report. The primary variable costs arise from optional AI-assisted intake, database usage, email notifications, hosting, and engineering/support time. The product must keep deterministic calculations in the browser and reserve LLM calls for extracting structured workload fields from free text. This separation reduces cost and makes the recommendation reproducible.

## AI intake budget

The backend reserves up to $0.02 per AI-assisted intake and applies a $5 UTC-day cap through a Supabase SQL function. At the maximum reservation, the theoretical ceiling is 250 reserved requests/day, before any additional rate limiting. This is a safety ceiling, not a forecast of actual usage or a guarantee that the estimate exactly matches provider billing. The cost estimator must be recalibrated whenever the intake model or its pricing changes. If the database-backed reservation is unavailable, AI intake should fail closed and the user should receive a manual/heuristic fallback.

## Revenue hypotheses

Potential future monetization could include a free self-serve calculator, a paid team workspace with saved workload portfolios and approval workflows, or a paid optimization review. These are hypotheses only; no pricing, willingness-to-pay, conversion rate, or revenue has been validated. The first commercial experiment should be a manually supported pilot with a small number of teams rather than building a complex subscription system before confirming the problem.

## Contribution margin model

For a future paid plan, monthly gross contribution can be modeled as:

`subscription revenue - hosting - database - email - AI intake - support allocation - payment fees`.

The product should monitor AI spend per active workspace and per qualified lead, database/storage growth, email delivery cost, and support minutes per customer. A free tier should have request limits and abuse protection. AI spend must remain below a documented per-day cap and should be monitored separately from hosting. If a user can obtain the same result without AI intake, the manual form should remain available.

## Sensitivity and risks

The main sensitivity is AI intake volume. A free product with unlimited parsing could create costs unrelated to revenue, so per-IP rate limits, maximum description length, a hard daily cap, and abuse monitoring are required. The second sensitivity is human support: a high-touch optimization review may be valuable but difficult to scale. The third is data freshness: stale or incorrect pricing can create customer distrust and liability even when infrastructure costs are low.

## Validation plan

Before committing to a paid model, interview real target users, measure how often they revisit cost decisions, test whether they trust the result breakdown, and ask whether they would pay for monitoring or workflow features beyond a one-time estimate. Track real acquisition, activation, retention, and pilot outcomes. All numeric revenue and conversion assumptions should be entered only after evidence is collected. No actual revenue, customer count, or validated unit margin is claimed here.
