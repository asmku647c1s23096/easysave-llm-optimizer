# Model tiers and task-fit policy

## Policy

The optimizer filters candidates by task support and minimum quality tier, then sorts eligible candidates by estimated monthly cost. It must not imply that price alone proves quality. A tier is a screening heuristic, not a benchmark result or a guarantee of equivalent output quality.

## Tier definitions

- **Basic:** routine, low-risk tasks where a weaker model is acceptable and outputs can be checked cheaply.
- **Medium:** everyday production tasks requiring reasonable instruction following and consistency.
- **High:** complex reasoning, code, or high-impact outputs requiring stronger evaluation and human review.

## Current catalog status

The current 14-row catalog in `frontend/src/data/pricing.ts` is a prototype fixture. Its names, IDs, prices, cache rates, and capability tiers require verification against provider documentation. Some labels may not correspond to publicly available provider model IDs. Treat the current tiers as demo-only until the register below is completed.

| Catalog | Task coverage | Quality tier | Evidence status |
|---|---|---|---|
| OpenAI entries | Configured in `modelCapabilities.ts` | Configured in code | Verify exact model IDs and benchmark evidence |
| Anthropic entries | Configured in `modelCapabilities.ts` | Configured in code | Verify exact model IDs and benchmark evidence |
| Google entries | Configured in `modelCapabilities.ts` | Configured in code | Verify exact model IDs and benchmark evidence |
| Mistral entries | Configured in `modelCapabilities.ts` | Configured in code | Verify exact model IDs and benchmark evidence |
| DeepSeek entries | Configured in `modelCapabilities.ts` | Configured in code | Verify exact model IDs and benchmark evidence |
| Groq-hosted entries | Configured in `modelCapabilities.ts` | Configured in code | Verify hosted model availability and provider pricing |
| Together-hosted entries | Configured in `modelCapabilities.ts` | Configured in code | Verify hosted model availability and provider pricing |

## Evaluation evidence to add

For every candidate, record benchmark name/version, task-specific score, evaluation date, prompt/data conditions, provider model version, and known limitations. Prefer independent task-relevant evaluations over a single global leaderboard. Re-run a small representative workload and human quality review before recommending a model switch.
