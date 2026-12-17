import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validateIntakeResult } from '../intakeValidation.js'

const validResponse = {
  monthlyRequests: 800000,
  inputTokens: 900,
  outputTokens: 250,
  task: 'simple-support',
  quality: 'medium',
  inferredFields: ['quality'],
}

test('accepts a valid structured AI intake response', () => {
  const result = validateIntakeResult(validResponse)
  assert.equal(result.monthlyRequests, 800000)
  assert.equal(result.mode, 'ai')
  assert.deepEqual(result.inferredFields, ['quality'])
})

test('rejects an invalid task enum', () => {
  assert.throws(
    () => validateIntakeResult({ ...validResponse, task: 'unknown-task' }),
    /task/
  )
})

test('rejects an invalid quality enum', () => {
  assert.throws(
    () => validateIntakeResult({ ...validResponse, quality: 'extreme' }),
    /quality/
  )
})

test('rejects negative workload values', () => {
  assert.throws(
    () => validateIntakeResult({ ...validResponse, monthlyRequests: -10 }),
    /monthlyRequests/
  )
})

test('rejects decimal workload values', () => {
  assert.throws(
    () => validateIntakeResult({ ...validResponse, inputTokens: 10.5 }),
    /inputTokens/
  )
})

test('rejects missing required workload fields', () => {
  const { outputTokens, ...incomplete } = validResponse
  assert.throws(() => validateIntakeResult(incomplete), /outputTokens/)
})

test('rejects invalid inferred field names', () => {
  assert.throws(
    () => validateIntakeResult({ ...validResponse, inferredFields: ['email'] }),
    /inferred fields/
  )
})
