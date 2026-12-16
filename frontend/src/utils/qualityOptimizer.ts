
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



/** Returns quality-matched models that explicitly support the requested task. */
export function findCheapestTaskModel(
  workload: { monthlyRequests: number; inputTokens: number; outputTokens: number },
  requiredQuality: QualityRequirement,
  task: string,
): ModelComparison | undefined {
  const supportedIds = new Set(
    MODEL_CAPABILITIES
      .filter(model => model.supportedTasks.includes(task))
      .map(model => model.modelId),
  )

  return findBestQualityModel(workload, requiredQuality)
    .filter(model => supportedIds.has(model.modelId))[0]
}
