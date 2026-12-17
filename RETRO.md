# Retrospective

This is a truthful draft scaffold. Complete each response from your own experience before submission; do not present the prompts below as completed reflections.

## 1. What did you build, and what are you most proud of?

The current prototype combines a React/TypeScript workload analyzer with a deterministic cost engine and a small Node API. The strongest engineering decision is separating arithmetic and model selection from the LLM intake step: the LLM extracts fields, while code calculates costs and optimization scenarios. The interface includes workload entry, comparison, results, CSV export, local reports, lead capture, and share-link flows. Before final submission, add a personal account of the hardest part you completed, the feature you are most proud of, and a link to the deployed build you personally tested.

## 2. What did you deliberately cut, and why?

The current implementation is a planning calculator rather than a live inference proxy or automatic production router. That boundary reduces security and reliability risk for a short MVP. A real router would need provider credentials, request forwarding, retries, latency controls, observability, and quality evaluation across live traffic. Add your own explanation of which scope decisions you made, what you deferred, and how user feedback or the deadline influenced those decisions.

## 3. What assumptions did you make, and which are still unvalidated?

The prototype assumes that users can provide representative monthly request and token averages, that task/quality tiers are useful screening filters, and that cache/batch/discount assumptions can be represented as explicit scenarios. The current pricing fixture still needs official row-by-row verification, and model tiers need benchmark evidence. Add the assumptions you personally tested, the ones you did not test, and what evidence would change your mind.

## 4. What would you change with another week?

Priorities should be: verify every provider price and model ID; complete parser schema validation and inferred-field review; add backend security/API tests; finish Supabase and Resend configuration; validate public share metadata; collect three real customer discovery conversations; and run Lighthouse on the deployed site. Add your own ranking and explain why the first two improvements matter most to the intended customer.

## 5. How did you use AI coding tools, and what did you learn?

AI assistance was used during development to help reason about implementation, debugging, and documentation. The developer remains responsible for reviewing generated code, testing behavior, checking security boundaries, and verifying external pricing claims. Add the tools you actually used, examples of accepted/rejected suggestions, bugs discovered during review, and what you learned about using AI without treating its output as evidence.
