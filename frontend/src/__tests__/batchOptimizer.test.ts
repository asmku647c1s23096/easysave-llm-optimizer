
import { describe, it, expect } from 'vitest'
import { calculateBatchSavings } from '../utils/batchOptimizer'

describe('Batch Optimizer', () => {
  const workload = {
    modelId: 'gpt-6-sol',
    monthlyRequests: 1000,
    inputTokens: 1000,
    outputTokens: 500,
    batchEligiblePercentage: 40,
  }

  it('calculates batch savings correctly', () => {
    const result = calculateBatchSavings(workload)

    expect(result.standardMonthlyCost).toBeCloseTo(7)
    expect(result.optimizedMonthlyCost).toBeCloseTo(5.6)
    expect(result.monthlySavings).toBeCloseTo(1.4)
    expect(result.annualSavings).toBeCloseTo(16.8)
  })

  it('returns zero savings when no requests are batch eligible', () => {
    const result = calculateBatchSavings({
      ...workload,
      batchEligiblePercentage: 0,
    })

    expect(result.monthlySavings).toBe(0)
  })

  it('calculates savings when all requests are batch eligible', () => {
    const result = calculateBatchSavings({
      ...workload,
      batchEligiblePercentage: 100,
    })

    expect(result.optimizedMonthlyCost).toBeCloseTo(3.5)
    expect(result.monthlySavings).toBeCloseTo(3.5)
  })

  it('rejects batch eligibility above 100 percent', () => {
    expect(() =>
      calculateBatchSavings({
        ...workload,
        batchEligiblePercentage: 120,
      }),
    ).toThrow('Invalid batch workload values')
  })

  it('rejects negative workload values', () => {
    expect(() =>
      calculateBatchSavings({
        ...workload,
        monthlyRequests: -100,
      }),
    ).toThrow('Invalid batch workload values')
  })
})

