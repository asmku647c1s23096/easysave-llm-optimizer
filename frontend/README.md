# EasySave LLM — LLM Cost Optimizer

A browser-based LLM workload cost analysis and optimization prototype built with React, TypeScript, and Vite.

## Features

- Calculate monthly and annual input/output token costs from request volume and average token usage.
- Compare all models in the local pricing catalog and sort them by estimated monthly cost.
- Recommend the lowest-cost model that matches both the selected task capability and minimum quality requirement.
- Estimate prompt-caching savings for models with cached-input pricing in the catalog.
- Estimate batch-processing savings using an explicitly illustrative 50% discount assumption on the eligible workload share.
- Save up to 20 analysis summaries in browser local storage.
- Export an analysis as CSV.
- Responsive dashboard, analyzer, comparison, and reports views.

## Tech stack

- React 19
- TypeScript
- Vite
- Vitest (unit tests)

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite.

## Validate

```bash
npm run build
npm run test
npm run lint
```

## Pricing and calculation notes

Pricing is loaded from `src/data/pricing.ts`. The app uses the values and source URLs stored in that file; it does not fetch live provider pricing. Before a production launch or judging demo, verify each model's current price, currency, token unit, cache price, and provider terms from the linked provider pricing page and update `lastVerified`.

The batch optimizer currently uses a 50% illustrative discount assumption, not a universal provider promise. The UI and CSV label this estimate accordingly. Caching estimates assume the user-entered repeated-prefix percentage is cacheable and that the selected model has a cached-input price in the catalog.

All calculations are performed client-side. The current project archive contains a frontend only: no backend, authentication, hosted database, live provider API integration, or server-side lead capture is included. Saved reports stay in the current browser's local storage and are not synced across devices.

## Project structure

```text
src/
  data/       model pricing and task/quality capabilities
  utils/      cost, model, caching, batch, and quality optimizers
  __tests__/  unit tests for calculation modules
  App.tsx     responsive application UI and report workflows
```
