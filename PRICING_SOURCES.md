# Pricing Sources and Verification Register

**Research date:** 2026-12-17  
**Currency:** USD  
**Unit:** All token prices are per 1 million tokens unless stated otherwise.

## Important pricing assumptions

- These are public list-price estimates, not guaranteed customer-specific quotes.
- Prices may vary by region, context length, service tier, processing speed, and provider account.
- The date below records the date the official source was reviewed for this project. It is not a claim that the user independently checked every provider account or API deployment.
- The calculator currently uses one input price and one output price per model. It does not yet model every provider's regional, peak/off-peak, long-context, cache-write, or service-tier variation.
- Batch discounts and committed-capacity discounts must only be presented as estimates when the workload and provider are eligible. They are not guaranteed savings.
- Quality tiers in the application are heuristic classifications, not independent benchmark results.

## Model pricing register

| Provider | Project model ID | Provider model ID / version | Input | Cached input / cache hit | Output | Status / conditions |
|---|---|---|---:|---:|---:|---|
| OpenAI | `gpt-6-luna` | `gpt-6-luna` | $0.10 | $0.01 | $0.50 | Standard short-context rate |
| OpenAI | `gpt-6-sol` | `gpt-6-sol` | $2.00 | $0.20 | $10.00 | Standard short-context rate |
| Anthropic | `claude-sonnet-5-5` | `claude-sonnet-5-5` | $2.00 | $0.10 | $10.00 | Cache-hit rate; cache writes cost extra |
| Anthropic | `claude-opus-5-5` | `claude-opus-5-5` | $4.00 | $0.20 | $20.00 | Cache-hit rate; cache writes cost extra |
| Google | `gemini-4-hydrogen` | `gemini-4-hydrogen` | $1.50 | $0.075 | $7.50 | Global region list price |
| Google | `gemini-4-neon` | `gemini-4-neon` | $3.00 | $0.15 | $15.00 | Global region list price; availability may be restricted |
| Mistral | `mistral-large-4` | `mistral-large-4` | $0.70 | $0.07 | $2.10 | Official listed cache input rate |
| Mistral | `mistral-small-4` | `mistral-small-4` | $0.15 | Not recorded | $0.60 | Cache price omitted from application until confirmed |
| DeepSeek | `deepseek-v4-flash` | Current: `deepseek-flash`; legacy alias accepted | $0.30 peak / $0.15 off-peak | $0.006 peak / $0.003 off-peak | $1.20 peak / $0.60 off-peak | Project currently stores peak rates |
| DeepSeek | `deepseek-v4-pro` | `deepseek-v4-pro` | $1.32 peak / $0.66 off-peak | $0.044 peak / $0.022 off-peak | $3.96 peak / $1.98 off-peak | Project currently stores peak rates |
| Groq | `groq-gpt-oss-20b` | `openai/gpt-oss-20b` | $0.17 | $0.09 | $0.36 | Official Groq model page |
| Groq | `groq-gpt-oss-120b` | `openai/gpt-oss-120b` | $0.33 | $0.17 | $0.71 | Official Groq model page |
| Together AI | `together-deepseek-v4-flash` | DeepSeek V4.1 Flash 1214 | $0.24 | $0.0048 | $0.96 | Together serverless list price |
| Together AI | `together-gpt-oss-120b` | Provider model mapping needs confirmation | $0.15* | Not recorded | $0.60* | Price appears in project fixture; re-confirm provider availability and exact model mapping before production use |

\* Together GPT-OSS 120B values are retained from the project fixture but were not independently confirmed in the current official pricing review. Do not treat them as production-verified.

## Official provider sources

| Provider | Official source | Reviewed |
|---|---|---|
| OpenAI | https://developers.openai.com/api/docs/pricing | 2026-12-17 |
| Anthropic | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-17 |
| Google Gemini | https://cloud.google.com/model-garden/pricing | 2026-12-17 |
| Mistral | https://docs.mistral.ai/inference/pricing | 2026-12-17 |
| DeepSeek | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-17 |
| Groq | https://console.groq.com/docs/models | 2026-12-17 |
| Groq GPT-OSS 20B | https://console.groq.com/docs/model/openai/gpt-oss-20b | 2026-12-17 |
| Groq GPT-OSS 120B | https://console.groq.com/docs/model/openai/gpt-oss-120b | 2026-12-17 |
| Together AI | https://www.together.ai/pricing | 2026-12-17 |

## Provider-specific pricing conditions

### OpenAI
The project records standard short-context prices. OpenAI publishes separate rates for long context, Batch/Flex, Fast mode, cache writes, and other processing options. These are not all represented by the current calculator.

### Anthropic
The cached-input values above are cache-hit prices. Cache writes have separate 5-minute and 1-hour rates. The Batch API has separate discounted input/output rates for eligible asynchronous workloads.

### Google Gemini
The listed Gemini 4 prices use the Global region. Non-global rates differ. Gemini cache reads and cache writes have separate pricing; cache-write pricing and availability can change by effective date. Gemini 4 Neon availability may be restricted to verified enterprise customers in select regions.

### Mistral
The listed Large 4 and Small 4 prices are from the official inference pricing page. Cached input is listed for both models. Provider pricing and model availability should be rechecked before production deployment.

### DeepSeek
DeepSeek has peak and off-peak rates. The current project fixture uses peak rates as a conservative estimate. The legacy project ID `deepseek-v4-flash` is not the current preferred API identifier; the current Flash API model name is `deepseek-flash`. Confirm the provider API mapping before sending live requests.

### Groq
Groq's official model pages list cached-input prices as well as standard input and output prices. The current project pricing fixture does not yet store the cached-input values for Groq models. Add these values to the fixture before using Groq cache savings in production calculations.

### Together AI
Together's official serverless pricing lists DeepSeek V4.1 Flash 1214 at the prices recorded above. The GPT-OSS 120B row needs an exact current provider model mapping and availability check before it is recommended to users.

## Required checks before production release

- [ ] Confirm every provider model ID against the actual API endpoint used by the application.
- [ ] Confirm the exact region and service tier used for each price.
- [ ] Add DeepSeek peak/off-peak pricing selection or clearly label the current estimate as peak pricing.
- [ ] Add Groq cached-input prices to the application data if cache optimization is enabled for Groq.
- [ ] Confirm Together GPT-OSS 120B model availability and exact API model identifier.
- [ ] Ensure the cost calculator does not apply cache savings when a cached-input price is missing.
- [ ] Verify batch eligibility and provider-specific batch pricing before applying a batch discount.
- [ ] Recheck official pricing pages before each production release.
- [ ] Keep model capability/quality tiers separate from verified price data; do not describe heuristic tiers as benchmark scores.

## Verification policy

`lastVerified` in `frontend/src/data/pricing.ts` records the date this pricing source was reviewed for the project. It must not be interpreted as a guarantee that the provider price will remain unchanged or that the exact API model has been tested with a live account.

When a price, model ID, region, or eligibility condition cannot be confirmed, mark it as unverified and do not present it as a guaranteed production price.
