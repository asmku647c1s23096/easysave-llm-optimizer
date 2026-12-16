
import { MODEL_PRICING } from '../data/pricing'
import {
  calculateMonthlyCost,
  type Workload,
  type CostResult,
} from './costCalculator'

export interface ModelComparison extends CostResult {
  modelId: string
  tier: string
}

export function compareModels(
  workload: Omit<Workload, 'modelId'>,
): ModelComparison[] {
  return MODEL_PRICING.map((model) => {
    const result = calculateMonthlyCost({
      ...workload,
      modelId: model.id,
    })

    return {
      ...result,
      modelId: model.id,
      tier: model.tier,
    }
  }).sort((a, b) => a.totalMonthlyCost - b.totalMonthlyCost)
}

export function findCheapestModel(
  workload: Omit<Workload, 'modelId'>,
): ModelComparison | undefined {
  return compareModels(workload)[0]
}

export function calculateSavings(
  currentCost: number,
  optimizedCost: number,
) {
  if (
    !Number.isFinite(currentCost) ||
    !Number.isFinite(optimizedCost) ||
    currentCost < 0 ||
    optimizedCost < 0
  ) {
    throw new Error('Costs must be valid non-negative numbers')
  }

  const monthlySavings = Math.max(0, currentCost - optimizedCost)

  return {
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPercentage:
      currentCost === 0
        ? 0
        : (monthlySavings / currentCost) * 100,
  }
}

