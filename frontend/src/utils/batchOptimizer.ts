
import { getModelById } from '../data/pricing'

export interface BatchWorkload {
  modelId: string
  monthlyRequests: number
  inputTokens: number
  outputTokens: number
  batchEligiblePercentage: number
}

export interface BatchResult {
  standardMonthlyCost: number
  optimizedMonthlyCost: number
  monthlySavings: number
  annualSavings: number
  savingsPercentage: number
  batchEligiblePercentage: number
  batchDiscount: number
}

export function calculateBatchSavings(
  workload: BatchWorkload,
): BatchResult {
  const model = getModelById(workload.modelId)

  if (!model) {
    throw new Error(`Model not found: ${workload.modelId}`)
  }

  const values = [
    workload.monthlyRequests,
    workload.inputTokens,
    workload.outputTokens,
    workload.batchEligiblePercentage,
  ]

  if (
    values.some(value => !Number.isFinite(value) || value < 0) ||
    workload.batchEligiblePercentage > 100
  ) {
    throw new Error('Invalid batch workload values')
  }

  // Illustrative batch discount: 50%.
  // Replace with verified provider-specific pricing before production.
  const batchDiscount = 0.5

  const totalInputTokens =
    workload.monthlyRequests * workload.inputTokens

  const totalOutputTokens =
    workload.monthlyRequests * workload.outputTokens

  const standardInputCost =
    (totalInputTokens / model.perTokens) * model.inputPrice

  const standardOutputCost =
    (totalOutputTokens / model.perTokens) * model.outputPrice

  const standardMonthlyCost =
    standardInputCost + standardOutputCost

  const eligibleShare = workload.batchEligiblePercentage / 100

  const eligibleCost = standardMonthlyCost * eligibleShare
  const regularCost = standardMonthlyCost - eligibleCost

  const optimizedMonthlyCost =
    regularCost + eligibleCost * (1 - batchDiscount)

  const monthlySavings =
    standardMonthlyCost - optimizedMonthlyCost

  return {
    standardMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercentage:
      standardMonthlyCost === 0
        ? 0
        : (monthlySavings / standardMonthlyCost) * 100,
    batchEligiblePercentage: workload.batchEligiblePercentage,
    batchDiscount,
  }
}
