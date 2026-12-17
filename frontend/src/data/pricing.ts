export type ModelTier = 'flagship' | 'mid-tier' | 'budget'

export interface ModelPricing {
  id: string
  name: string
  provider: string
  tier: ModelTier
  inputPrice: number
  outputPrice: number
  cachedInputPrice?: number
  currency: 'USD'
  perTokens: number
  sourceUrl: string
  lastVerified: string
}

// USD per 1M tokens. Prices are a versioned local snapshot, not a live feed.
// Verify provider terms before using estimates for purchasing or production budgets.
export const MODEL_PRICING: ModelPricing[] = [
  { id: 'gpt-6-luna', name: 'GPT-6 Luna', provider: 'OpenAI', tier: 'budget', inputPrice: 0.1, outputPrice: 0.5, cachedInputPrice: 0.01, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://openai.com/api/pricing/', lastVerified: '2026-12-17' },
  { id: 'gpt-6-sol', name: 'GPT-6 Sol', provider: 'OpenAI', tier: 'mid-tier', inputPrice: 2, outputPrice: 10, cachedInputPrice: 0.2, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://openai.com/api/pricing/', lastVerified: '2026-12-17' },
  { id: 'claude-sonnet-5-5', name: 'Claude Sonnet 5.5', provider: 'Anthropic', tier: 'mid-tier', inputPrice: 2, outputPrice: 10, cachedInputPrice: 0.1, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing', lastVerified: '2026-12-17' },
  { id: 'claude-opus-5-5', name: 'Claude Opus 5.5', provider: 'Anthropic', tier: 'flagship', inputPrice: 4, outputPrice: 20, cachedInputPrice: 0.2, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://platform.claude.com/docs/en/about-claude/pricing', lastVerified: '2026-12-17' },
  { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen', provider: 'Google', tier: 'budget', inputPrice: 1.5, outputPrice: 7.5, cachedInputPrice: 0.075, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://cloud.google.com/model-garden/pricing', lastVerified: '2026-12-17' },
  { id: 'gemini-4-neon', name: 'Gemini 4 Neon', provider: 'Google', tier: 'mid-tier', inputPrice: 3, outputPrice: 15, cachedInputPrice: 0.15, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://cloud.google.com/model-garden/pricing', lastVerified: '2026-12-17' },
  { id: 'mistral-large-4', name: 'Mistral Large 4', provider: 'Mistral', tier: 'flagship', inputPrice: 0.7, outputPrice: 2.1, cachedInputPrice: 0.07, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://docs.mistral.ai/inference/pricing', lastVerified: '2026-12-17' },
  { id: 'mistral-small-4', name: 'Mistral Small 4', provider: 'Mistral', tier: 'budget', inputPrice: 0.15, outputPrice: 0.6, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://docs.mistral.ai/inference/pricing', lastVerified: '2026-12-17' },
  { id: 'deepseek-v4-flash', name: 'DeepSeek V4.1 Flash 1214', provider: 'DeepSeek', tier: 'budget', inputPrice: 0.3, outputPrice: 1.2, cachedInputPrice: 0.006, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing', lastVerified: '2026-12-17' },
  { id: 'deepseek-v4-pro', name: 'DeepSeek V4 Pro', provider: 'DeepSeek', tier: 'flagship', inputPrice: 1.32, outputPrice: 3.96, cachedInputPrice: 0.044, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://api-docs.deepseek.com/quick_start/pricing', lastVerified: '2026-12-17' },
  { id: 'groq-gpt-oss-20b', name: 'GPT-OSS 20B (Groq)', provider: 'Groq', tier: 'budget', inputPrice: 0.17, outputPrice: 0.36, cachedInputPrice: 0.09, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://console.groq.com/docs/models', lastVerified: '2026-12-17' },
  { id: 'groq-gpt-oss-120b', name: 'GPT-OSS 120B (Groq)', provider: 'Groq', tier: 'mid-tier', inputPrice: 0.33, outputPrice: 0.71, cachedInputPrice: 0.17, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://console.groq.com/docs/models', lastVerified: '2026-12-17' },
  { id: 'together-deepseek-v4-flash', name: 'DeepSeek V4.1 Flash 1214 (Together)', provider: 'Together AI', tier: 'budget', inputPrice: 0.24, outputPrice: 0.96, cachedInputPrice: 0.0048, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://www.together.ai/pricing', lastVerified: '2026-12-17' },
  { id: 'together-gpt-oss-120b', name: 'GPT-OSS 120B (Together)', provider: 'Together AI', tier: 'budget', inputPrice: 0.15, outputPrice: 0.6, currency: 'USD', perTokens: 1_000_000, sourceUrl: 'https://www.together.ai/pricing', lastVerified: '2026-12-17' },
]

export function getModelById(id: string) {
  return MODEL_PRICING.find(model => model.id === id)
}
