
import { describe, it, expect } from 'vitest'
import {
  findBestQualityModel,
  findCheapestSuitableModel,
  findCheapestTaskModel,
  findTaskSuitableModels,
} from '../utils/qualityOptimizer'

describe('Quality Optimizer', () => {
  const workload = {
    monthlyRequests: 1000,
    inputTokens: 1000,
    outputTokens: 500,
  }

  it('returns only high-quality models for high requirement', () => {
    const results = findBestQualityModel(workload, 'high')

    expect(results.length).toBeGreaterThan(0)
    expect(results.every(model =>
      ['gpt-6-sol', 'claude-sonnet-5-5', 'claude-opus-5-5', 'gemini-4-neon', 'mistral-large-4', 'deepseek-v4-pro'].includes(model.modelId),
    )).toBe(true)
  })

  it('returns suitable models for medium requirement', () => {
    const results = findBestQualityModel(workload, 'medium')

    expect(results.length).toBeGreaterThan(0)
    expect(results.some(model => model.modelId === 'mistral-small-4')).toBe(true)
  })

  it('returns suitable models for basic requirement', () => {
    const results = findBestQualityModel(workload, 'basic')

    expect(results).toHaveLength(14)
  })

  it('selects the cheapest suitable model', () => {
    const result = findCheapestSuitableModel(workload, 'high')

    expect(result).toBeDefined()
    expect(result?.modelId).toBe('mistral-large-4')
  })

  it('excludes basic models for medium general-purpose workloads', () => {
    const results = findTaskSuitableModels(workload, 'medium', 'general')

    expect(results.length).toBeGreaterThan(0)
    expect(results.every(model =>
      !['gpt-6-luna', 'groq-gpt-oss-20b'].includes(model.modelId),
    )).toBe(true)
  })

  it('returns task and quality matches in ascending cost order', () => {
    const results = findTaskSuitableModels(workload, 'medium', 'general')

    for (let i = 1; i < results.length; i++) {
      expect(results[i].totalMonthlyCost).toBeGreaterThanOrEqual(
        results[i - 1].totalMonthlyCost,
      )
    }
  })

  it('returns no model when workload is invalid', () => {
    expect(() =>
      findBestQualityModel({
        monthlyRequests: -1,
        inputTokens: 1000,
        outputTokens: 500,
      }, 'high'),
    ).toThrow()
  })
})


describe('Task-aware model recommendation', () => {
  const workload = { monthlyRequests: 1000, inputTokens: 1000, outputTokens: 500 }

  it('recommends a model that supports the selected task and quality', () => {
    const result = findCheapestTaskModel(workload, 'high', 'coding')
    expect(result).toBeDefined()
    expect(['gpt-6-sol', 'claude-sonnet-5-5', 'claude-opus-5-5', 'gemini-4-neon', 'mistral-large-4', 'deepseek-v4-pro']).toContain(result?.modelId)
  })

  it('returns no recommendation when no model matches both constraints', () => {
    expect(findCheapestTaskModel(workload, 'high', 'classification')).toBeUndefined()
  })
})
