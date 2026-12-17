const ALLOWED_TASKS = [
  'general', 'coding', 'reasoning', 'summarization',
  'classification', 'extraction', 'simple-support',
]

const ALLOWED_QUALITY = ['basic', 'medium', 'high']

const LIMITS = {
  monthlyRequests: 1_000_000_000,
  inputTokens: 1_000_000,
  outputTokens: 1_000_000,
}

export function validateIntakeResult(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AI intake response must be a JSON object.')
  }

  for (const [field, maximum] of Object.entries(LIMITS)) {
    const value = parsed[field]
    if (!Number.isSafeInteger(value) || value < 0 || value > maximum) {
      throw new Error(`Invalid AI intake field: ${field}`)
    }
  }

  if (!ALLOWED_TASKS.includes(parsed.task)) {
    throw new Error('Invalid AI intake task.')
  }

  if (!ALLOWED_QUALITY.includes(parsed.quality)) {
    throw new Error('Invalid AI intake quality.')
  }

  const allowedInferred = ['monthlyRequests', 'inputTokens', 'outputTokens', 'task', 'quality']
  const inferredFields = parsed.inferredFields ?? []

  if (!Array.isArray(inferredFields) ||
      inferredFields.some(field => !allowedInferred.includes(field))) {
    throw new Error('Invalid AI intake inferred fields.')
  }

  return {
    monthlyRequests: parsed.monthlyRequests,
    inputTokens: parsed.inputTokens,
    outputTokens: parsed.outputTokens,
    task: parsed.task,
    quality: parsed.quality,
    inferredFields,
    mode: 'ai',
  }
}
