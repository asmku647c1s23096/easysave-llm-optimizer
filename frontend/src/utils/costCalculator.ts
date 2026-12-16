
import { getModelById } from '../data/pricing'

export interface Workload {
  modelId: string
  monthlyRequests: number
  inputTokens: number
  outputTokens: number
}

export interface CostResult {
  modelName: string
  provider: string
  monthlyInputCost: number
  monthlyOutputCost: number
  totalMonthlyCost: number
  annualCost: number
}

export function calculateMonthlyCost(
  workload: Workload,
): CostResult {
  const model = getModelById(workload.modelId)

  if (!model) {
    throw new Error(`Model not found: ${workload.modelId}`)
  }

  const values = [
    workload.monthlyRequests,
    workload.inputTokens,
    workload.outputTokens,
  ]

  if (values.some(value => !Number.isFinite(value) || value < 0)) {
    throw new Error('Workload values must be valid non-negative numbers')
  }

  const totalInputTokens =
    workload.monthlyRequests * workload.inputTokens

  const totalOutputTokens =
    workload.monthlyRequests * workload.outputTokens

  const monthlyInputCost =
    (totalInputTokens / model.perTokens) * model.inputPrice

  const monthlyOutputCost =
    (totalOutputTokens / model.perTokens) * model.outputPrice

  const totalMonthlyCost =
    monthlyInputCost + monthlyOutputCost

  return {
    modelName: model.name,
    provider: model.provider,
    monthlyInputCost,
    monthlyOutputCost,
    totalMonthlyCost,
    annualCost: totalMonthlyCost * 12,
  }
}
