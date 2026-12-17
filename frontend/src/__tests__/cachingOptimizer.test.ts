
import { describe, it, expect } from 'vitest'
import { calculateCachingSavings } from '../utils/cachingOptimizer'

describe('Caching Optimizer', () => {
  const workload = {
    modelId: 'gpt-6-sol',
    monthlyRequests: 1000,
    inputTokens: 1000,
    repeatedPrefixPercentage: 30,
  }

  it('calculates caching savings correctly', () => {
    const result = calculateCachingSavings(workload)

    expect(result.originalInputCost).toBeCloseTo(2)
    expect(result.optimizedInputCost).toBeCloseTo(1.46)
    expect(result.monthlySavings).toBeCloseTo(0.54)
    expect(result.savingsPercentage).toBeCloseTo(27)
  })

  it('returns zero savings when caching is zero percent', () => {
    const result = calculateCachingSavings({
      ...workload,
      repeatedPrefixPercentage: 0,
    })

    expect(result.monthlySavings).toBe(0)
  })

  it('calculates full caching savings', () => {
    const result = calculateCachingSavings({
      ...workload,
      repeatedPrefixPercentage: 100,
    })

    expect(result.optimizedInputCost).toBeCloseTo(0.2)
    expect(result.monthlySavings).toBeCloseTo(1.8)
  })

  it('rejects invalid caching percentage', () => {
    expect(() =>
      calculateCachingSavings({
        ...workload,
        repeatedPrefixPercentage: 120,
      }),
    ).toThrow('Invalid caching workload values')
  })

  it('rejects models without cached input pricing', () => {
    expect(() =>
      calculateCachingSavings({
        ...workload,
        modelId: 'mistral-small-4',
      }),
    ).toThrow('Cached input pricing is unavailable')
  })
})

