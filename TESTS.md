# Test register

## Existing automated tests

The repository currently contains six Vitest test files. Their current case counts are listed below; run the command to confirm the suite in the target environment.

| File | Existing cases | Focus |
|---|---:|---|
| `frontend/src/__tests__/costCalculator.test.ts` | 6 | Input/output token cost arithmetic and edge cases |
| `frontend/src/__tests__/modelOptimizer.test.ts` | 7 | Model comparison and cheapest-cost selection |
| `frontend/src/__tests__/qualityOptimizer.test.ts` | 7 | Task and quality filtering |
| `backend/tests/api.test.js` | 4 | Health endpoint, large-volume heuristic parsing, description limit, share/OG metadata |
| `backend/tests/intakeValidation.test.js` | 7 | AI intake schema, enum, integer, range, and inferred-field validation |
| `frontend/src/__tests__/cachingOptimizer.test.ts` | 5 | Cached-prefix savings |
| `frontend/src/__tests__/batchOptimizer.test.ts` | 5 | Batch-eligible share savings |
| `frontend/src/__tests__/combinedOptimizer.test.ts` | 3 | Sequential savings and double-count prevention |

## Run

```bash
npm --prefix frontend ci
npm --prefix frontend test
npm --prefix frontend run build
npm --prefix frontend run lint
```

## Required additional tests before submission

- [ ] Parser schema rejects malformed JSON, unknown task/quality enums, negative values, decimals where integers are required, and out-of-range values.
- [ ] Parser marks defaults/inferred fields and manual fallback is clearly surfaced.
- [ ] API enforces request-body and description length limits.
- [ ] API rate limits parse, lead, and share routes.
- [ ] Daily AI budget refuses a request that would exceed $5 and settles reservations on success/failure.
- [ ] Lead route validates email and persists only through the server-side database credential.
- [ ] Share route never stores or returns lead PII or raw prompt text.
- [ ] OG/Twitter metadata is generated for a share URL.
- [ ] CI executes lint, type-check/build, and tests on pushes and pull requests.

Do not report the unchecked items as passing. The current automated suite contains 44 passing test cases across eight test files. AI intake schema and value validation are covered by seven dedicated unit tests. API rate-limit, AI budget reservation/settlement, database persistence, and additional security integration tests remain pending.
