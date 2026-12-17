import {
  meetsQualityRequirement,
  MODEL_CAPABILITIES,
  type QualityRequirement,
} from '../data/modelCapabilities'

import {
  compareModels,
  type ModelComparison,
} from './modelOptimizer'

export function findBestQualityModel(
  workload: {
    monthlyRequests: number
    inputTokens: number
    outputTokens: number
  },
  requiredQuality: QualityRequirement,
): ModelComparison[] {
  return compareModels(workload).filter(model =>
    meetsQualityRequirement(model.modelId, requiredQuality),
  )
}

/** Returns all models matching both the required quality and selected task. */
export function findTaskSuitableModels(
  workload: {
    monthlyRequests: number
    inputTokens: number
    outputTokens: number
  },
  requiredQuality: QualityRequirement,
  task: string,
): ModelComparison[] {
  const supportedIds = new Set(
    MODEL_CAPABILITIES
      .filter(model => model.supportedTasks.includes(task))
      .map(model => model.modelId),
  )

  return findBestQualityModel(workload, requiredQuality)
    .filter(model => supportedIds.has(model.modelId))
}

export function findCheapestSuitableModel(
  workload: {
    monthlyRequests: number
    inputTokens: number
    outputTokens: number
  },
  requiredQuality: QualityRequirement,
): ModelComparison | undefined {
  return findBestQualityModel(workload, requiredQuality)[0]
}

export function findCheapestTaskModel(
  workload: {
    monthlyRequests: number
    inputTokens: number
    outputTokens: number
  },
  requiredQuality: QualityRequirement,
  task: string,
): ModelComparison | undefined {
  return findTaskSuitableModels(workload, requiredQuality, task)[0]
}
