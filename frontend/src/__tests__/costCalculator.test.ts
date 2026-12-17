
import { describe, it, expect } from 'vitest'
import { calculateMonthlyCost } from '../utils/costCalculator'

describe('Cost Calculator', () => {
  it('calculates monthly input and output costs correctly', () => {
    const result = calculateMonthlyCost({
      modelId: 'gpt-6-sol',
      monthlyRequests: 1000,
      inputTokens: 1000,
      outputTokens: 500,
    })

    expect(result.monthlyInputCost).toBeCloseTo(2)
    expect(result.monthlyOutputCost).toBeCloseTo(5)
    expect(result.totalMonthlyCost).toBeCloseTo(7)
  })

  it('calculates annual cost correctly', () => {
    const result = calculateMonthlyCost({
      modelId: 'gpt-6-sol',
      monthlyRequests: 1000,
      inputTokens: 1000,
      outputTokens: 500,
    })

    expect(result.annualCost).toBeCloseTo(84)
  })

  it('returns zero cost for zero requests', () => {
    const result = calculateMonthlyCost({
      modelId: 'gpt-6-sol',
      monthlyRequests: 0,
      inputTokens: 1000,
      outputTokens: 500,
    })

    expect(result.totalMonthlyCost).toBe(0)
  })

  it('returns zero cost for zero tokens', () => {
    const result = calculateMonthlyCost({
      modelId: 'gpt-6-sol',
      monthlyRequests: 1000,
      inputTokens: 0,
      outputTokens: 0,
    })

    expect(result.totalMonthlyCost).toBe(0)
  })

  it('rejects negative workload values', () => {
    expect(() =>
      calculateMonthlyCost({
        modelId: 'gpt-6-sol',
        monthlyRequests: -100,
        inputTokens: 1000,
        outputTokens: 500,
      }),
    ).toThrow('Workload values must be valid non-negative numbers')
  })

  it('rejects unknown models', () => {
    expect(() =>
      calculateMonthlyCost({
        modelId: 'unknown-model',
        monthlyRequests: 1000,
        inputTokens: 1000,
        outputTokens: 500,
      }),
    ).toThrow('Model not found')
  })
})
