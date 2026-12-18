import { describe, expect, it } from 'vitest'
import { calculateBatchSavings } from '../utils/batchOptimizer'
import { calculateCombinedOptimization } from '../utils/combinedOptimizer'

describe('Combined optimizer', () => {
  it('applies routing, caching, batch, and provider discount sequentially without double counting', () => {
    const batch = calculateBatchSavings({ modelId: 'gpt-6-sol', monthlyRequests: 1, inputTokens: 1, outputTokens: 1, batchEligiblePercentage: 50 })
    const result = calculateCombinedOptimization(100, 80, 10, batch, 0.20)
    expect(result.routingSavings).toBe(20)
    expect(result.cachingSavings).toBe(10)
    expect(result.batchSavings).toBeCloseTo(17.5)
    expect(result.providerDiscountAmount).toBeCloseTo(10.5)
    expect(result.optimizedMonthlyCost).toBeCloseTo(42)
    expect(result.monthlySavings).toBeCloseTo(58)
  })

  it('caps caching savings at the routed cost', () => {
    const batch = calculateBatchSavings({ modelId: 'gpt-6-sol', monthlyRequests: 1, inputTokens: 1, outputTokens: 1, batchEligiblePercentage: 0 })
    const result = calculateCombinedOptimization(10, 5, 20, batch, 0)
    expect(result.cachingSavings).toBe(5)
    expect(result.optimizedMonthlyCost).toBe(0)
  })

  it('reports negative routing impact when the routed model costs more', () => {
    const batch = calculateBatchSavings({ modelId: 'gpt-6-sol', monthlyRequests: 1, inputTokens: 1, outputTokens: 1, batchEligiblePercentage: 0 })
    const result = calculateCombinedOptimization(35, 45, 0, batch, 0)

    expect(result.routingSavings).toBe(-10)
    expect(result.optimizedMonthlyCost).toBe(45)
    expect(result.monthlySavings).toBe(0)
  })

  it('rejects invalid discount values', () => {
    const batch = calculateBatchSavings({ modelId: 'gpt-6-sol', monthlyRequests: 1, inputTokens: 1, outputTokens: 1, batchEligiblePercentage: 50 })
    expect(() => calculateCombinedOptimization(10, 5, 1, batch, 1.5)).toThrow('Combined optimization values are invalid')
  })
})
