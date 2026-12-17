
import { describe, it, expect } from 'vitest'
import {
  compareModels,
  findCheapestModel,
  calculateSavings,
} from '../utils/modelOptimizer'

describe('Model Optimizer', () => {
  const workload = {
    monthlyRequests: 1000,
    inputTokens: 1000,
    outputTokens: 500,
  }

  it('compares all available models', () => {
    const results = compareModels(workload)

    expect(results.length).toBeGreaterThan(0)
    expect(results.length).toBe(14)
  })

  it('sorts models by lowest monthly cost', () => {
    const results = compareModels(workload)

    for (let i = 1; i < results.length; i++) {
      expect(results[i].totalMonthlyCost).toBeGreaterThanOrEqual(
        results[i - 1].totalMonthlyCost,
      )
    }
  })

  it('finds the cheapest model', () => {
    const cheapest = findCheapestModel(workload)

    expect(cheapest).toBeDefined()
    const sortedResults = compareModels(workload)
    expect(cheapest?.modelId).toBe(sortedResults[0].modelId)
    expect(cheapest?.totalMonthlyCost).toBeCloseTo(
      sortedResults[0].totalMonthlyCost,
    )
  })

  it('calculates monthly and annual savings', () => {
    const result = calculateSavings(100, 60)

    expect(result.monthlySavings).toBe(40)
    expect(result.annualSavings).toBe(480)
    expect(result.savingsPercentage).toBe(40)
  })

  it('returns zero savings when optimized cost is higher', () => {
    const result = calculateSavings(50, 80)

    expect(result.monthlySavings).toBe(0)
    expect(result.annualSavings).toBe(0)
  })

  it('handles zero current cost', () => {
    const result = calculateSavings(0, 0)

    expect(result.savingsPercentage).toBe(0)
  })

  it('rejects negative costs', () => {
    expect(() => calculateSavings(-10, 5)).toThrow(
      'Costs must be valid non-negative numbers',
    )
  })
})
