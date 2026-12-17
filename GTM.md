# Go-to-market plan

## Initial customer

The first target segment is a small software company or product team that has moved beyond occasional AI experiments and now runs repeated LLM workloads in customer support, document processing, internal search, or developer tooling. The likely buyer is a founder, engineering lead, or operations owner who can see monthly API spend but does not have a dedicated model-platform team. The first use case is not replacing an entire AI stack; it is identifying one workload where a lower-cost model, prompt caching, or asynchronous batch processing can be evaluated safely.

## Problem and positioning

Teams often compare providers by headline token price while overlooking output-token mix, cache eligibility, quality requirements, latency constraints, and the fraction of traffic that can wait. EasySave LLM is positioned as a transparent decision-support calculator: it turns workload assumptions into a comparable monthly estimate and explains which assumptions drive the result. It does not route live production traffic or promise a savings percentage. That narrower promise makes it easier for a technical buyer to validate the recommendation with a small canary test.

## Acquisition experiments

1. Publish a practical calculator landing page with a worked example and a clear explanation of the assumptions.
2. Share a short engineering note on evaluating model substitutions without sacrificing task quality.
3. Ask founders and engineering leads in relevant communities for feedback on the input fields and result explanation; do not present unverified pricing as authoritative.
4. Offer a no-cost workload review for teams willing to share anonymized request volume and token averages.
5. Convert interested teams into a pilot only after they verify their own provider invoice and benchmark the candidate model on representative prompts.

## Activation and trust

The activation moment is a user entering one real workload and seeing current spend, a quality-matched alternative, and a breakdown of each optimization lever. The first result should state missing data and uncertain assumptions. If a candidate model has no comparable quality evidence, the interface should say so rather than recommend it. Share links must omit email, company, raw prompts, and personal information. Lead capture appears only after the user has received a result.

## Pilot success criteria

A pilot should track (a) percentage of recommendations independently validated by the team, (b) measured cost change on a controlled traffic slice, (c) task quality acceptance rate, (d) latency change, and (e) time required to complete the evaluation. A successful pilot is not merely a lower spreadsheet estimate; it is a verified cost reduction with an acceptable quality and latency trade-off.

## Risks and next steps

The biggest early risk is incorrect pricing or model availability. The second is treating a nominal model tier as proof of task quality. The third is assuming that batch or committed-capacity discounts are universally available. The next step is to complete official pricing verification, conduct three real customer discovery conversations, and use those conversations to refine the target workload and landing-page language. No customer interviews or conversion results are claimed in this document yet.
