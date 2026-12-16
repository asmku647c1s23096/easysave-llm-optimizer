import { calculateSavings } from './modelOptimizer'
import type { BatchResult } from './batchOptimizer'

export interface CombinedOptimizationResult {
  routingSavings: number
  cachingSavings: number
  batchSavings: number
  providerDiscountAmount: number
  optimizedMonthlyCost: number
  monthlySavings: number
  savingsPercentage: number
}

/** Applies each optimization to the remaining cost so savings are never added twice. */
export function calculateCombinedOptimization(
  currentMonthlyCost: number,
  routedMonthlyCost: number,
  cachingSavings: number,
  batch: BatchResult,
  providerDiscount = 0.20,
): CombinedOptimizationResult {
  const values = [currentMonthlyCost, routedMonthlyCost, cachingSavings, batch.batchEligiblePercentage, batch.batchDiscount, providerDiscount]
  if (values.some(value => !Number.isFinite(value) || value < 0) || batch.batchEligiblePercentage > 100 || batch.batchDiscount > 1 || providerDiscount > 1) {
    throw new Error('Combined optimization values are invalid')
  }

  const routingSavings = Math.max(0, currentMonthlyCost - routedMonthlyCost)
  const appliedCachingSavings = Math.min(routedMonthlyCost, cachingSavings)
  const afterCaching = Math.max(0, routedMonthlyCost - appliedCachingSavings)
  const batchSavings = afterCaching * (batch.batchEligiblePercentage / 100) * batch.batchDiscount
  const afterBatch = Math.max(0, afterCaching - batchSavings)
  const providerDiscountAmount = afterBatch * providerDiscount
  const optimizedMonthlyCost = Math.max(0, afterBatch - providerDiscountAmount)
  const totalSavings = calculateSavings(currentMonthlyCost, optimizedMonthlyCost)

  return {
    routingSavings,
    cachingSavings: appliedCachingSavings,
    batchSavings,
    providerDiscountAmount,
    optimizedMonthlyCost,
    monthlySavings: totalSavings.monthlySavings,
    savingsPercentage: totalSavings.savingsPercentage,
  }
}
