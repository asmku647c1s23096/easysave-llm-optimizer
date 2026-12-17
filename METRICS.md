# Metrics plan

EasySave LLM should measure whether it helps a technical buyer make a defensible model-cost decision, not simply whether users click the analyze button. The primary activation event is a completed workload analysis with valid request volume and token averages. The primary outcome is a recommendation that the user independently validates on a representative workload and then adopts without unacceptable quality or latency regression.

## Event definitions

- `workload_submitted`: user starts an analysis; record only numeric workload dimensions and selected task/quality where consent and privacy policy permit.
- `analysis_completed`: deterministic estimate completes; record catalog version and whether pricing is marked verified.
- `recommendation_viewed`: user sees the recommended model and trade-offs.
- `report_saved`: user saves a report locally.
- `share_created`: aggregate-only share URL is created.
- `lead_submitted`: user explicitly submits lead details after seeing a result.
- `pilot_validated`: a customer confirms measured cost, quality, and latency outcomes outside the calculator.

Do not log raw prompts, API keys, email addresses, or company names in product analytics. Lead PII belongs in the lead store, not the analytics event stream. Shared snapshots must not include personal information.

## Funnel and quality metrics

Track landing-page visit to workload submission, submission to completed analysis, completed analysis to recommendation view, recommendation view to saved/shared report, and result to voluntary lead submission. For pilots, track the share of recommendations tested, realized cost reduction, task acceptance rate, latency delta, and time-to-validation. Segment by task type and workload size so that an overall average does not hide a poor result for a particular task.

## Guardrails

Monitor AI intake requests and estimated spend against the $5/day cap, parse fallback rate, schema-validation failures, API error rate, lead/share rate-limit events, database write failures, and share-page 404s. Track pricing catalog version and last verified dates alongside every estimate. A recommendation based on unverified price data must be visibly labeled as illustrative.

## Data status

No production analytics, customer conversion, retention, or pilot outcomes are available in this handoff. The above is an instrumentation plan, not a report of measured performance. Establish a privacy-conscious baseline only after analytics and consent behavior are reviewed.
