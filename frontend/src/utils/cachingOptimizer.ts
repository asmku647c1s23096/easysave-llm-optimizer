
import { getModelById } from '../data/pricing'

export interface CachingWorkload {
  modelId: string
  monthlyRequests: number
  inputTokens: number
  repeatedPrefixPercentage: number
}

export interface CachingResult {
  originalInputCost: number
  optimizedInputCost: number
  monthlySavings: number
  savingsPercentage: number
}

export function calculateCachingSavings(
  workload: CachingWorkload,
): CachingResult {
  const model = getModelById(workload.modelId)

  if (!model) {
    throw new Error(`Model not found: ${workload.modelId}`)
  }

  const values = [
    workload.monthlyRequests,
    workload.inputTokens,
    workload.repeatedPrefixPercentage,
  ]

  if (
    values.some(value => !Number.isFinite(value) || value < 0) ||
    workload.repeatedPrefixPercentage > 100
  ) {
    throw new Error('Invalid caching workload values')
  }

  if (model.cachedInputPrice === undefined) {
    throw new Error('Cached input pricing is unavailable for this model')
  }

  const totalInputTokens =
    workload.monthlyRequests * workload.inputTokens

  const repeatedTokens =
    totalInputTokens * (workload.repeatedPrefixPercentage / 100)

  const normalTokens = totalInputTokens - repeatedTokens

  const originalInputCost =
    (totalInputTokens / model.perTokens) * model.inputPrice

  const optimizedInputCost =
    (normalTokens / model.perTokens) * model.inputPrice +
    (repeatedTokens / model.perTokens) * model.cachedInputPrice

  const monthlySavings = originalInputCost - optimizedInputCost

  return {
    originalInputCost,
    optimizedInputCost,
    monthlySavings,
    savingsPercentage:
      originalInputCost === 0
        ? 0
        : (monthlySavings / originalInputCost) * 100,
  }
}
