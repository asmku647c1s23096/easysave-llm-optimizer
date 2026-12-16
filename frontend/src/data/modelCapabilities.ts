export type QualityRequirement = 'basic' | 'medium' | 'high'

export interface ModelCapability {
  modelId: string
  quality: QualityRequirement
  supportedTasks: string[]
  notes: string
}

export const MODEL_CAPABILITIES: ModelCapability[] = [
  { modelId: 'gpt-6-luna', quality: 'basic', supportedTasks: ['general', 'classification', 'extraction', 'simple-support', 'summarization'], notes: 'Low-cost model for simple, high-volume tasks.' },
  { modelId: 'gpt-6-sol', quality: 'high', supportedTasks: ['general', 'coding', 'reasoning', 'summarization'], notes: 'General-purpose model for demanding tasks.' },
  { modelId: 'claude-sonnet-5-5', quality: 'high', supportedTasks: ['general', 'coding', 'reasoning', 'summarization'], notes: 'Strong general-purpose and coding capability.' },
  { modelId: 'claude-opus-5-5', quality: 'high', supportedTasks: ['general', 'coding', 'reasoning'], notes: 'Flagship option for complex tasks.' },
  { modelId: 'gemini-4-hydrogen', quality: 'medium', supportedTasks: ['general', 'summarization', 'classification', 'extraction'], notes: 'Balanced option for everyday workloads.' },
  { modelId: 'gemini-4-neon', quality: 'high', supportedTasks: ['general', 'coding', 'reasoning', 'summarization'], notes: 'Higher-capability option for complex workloads.' },
  { modelId: 'mistral-large-4', quality: 'high', supportedTasks: ['general', 'coding', 'reasoning'], notes: 'Flagship model for complex tasks.' },
  { modelId: 'mistral-small-4', quality: 'medium', supportedTasks: ['general', 'summarization', 'extraction'], notes: 'Lower-cost option for suitable workloads.' },
  { modelId: 'deepseek-v4-flash', quality: 'medium', supportedTasks: ['general', 'coding', 'reasoning', 'summarization'], notes: 'Cost-conscious model for common workloads.' },
  { modelId: 'deepseek-v4-pro', quality: 'high', supportedTasks: ['general', 'coding', 'reasoning'], notes: 'Higher-capability DeepSeek option.' },
  { modelId: 'groq-gpt-oss-20b', quality: 'basic', supportedTasks: ['general', 'classification', 'extraction', 'simple-support'], notes: 'Fast, low-cost hosted open-weight model.' },
  { modelId: 'groq-gpt-oss-120b', quality: 'medium', supportedTasks: ['general', 'coding', 'summarization', 'extraction'], notes: 'Hosted open-weight model for broader tasks.' },
  { modelId: 'together-deepseek-v4-flash', quality: 'medium', supportedTasks: ['general', 'coding', 'reasoning', 'summarization'], notes: 'Hosted DeepSeek option through Together AI.' },
  { modelId: 'together-gpt-oss-120b', quality: 'medium', supportedTasks: ['general', 'coding', 'summarization', 'extraction'], notes: 'Hosted open-weight model through Together AI.' },
]

export function meetsQualityRequirement(modelId: string, requirement: QualityRequirement): boolean {
  const model = MODEL_CAPABILITIES.find(item => item.modelId === modelId)
  if (!model) return false
  const qualityRank: Record<QualityRequirement, number> = { basic: 1, medium: 2, high: 3 }
  return qualityRank[model.quality] >= qualityRank[requirement]
}
