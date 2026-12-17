import { spawn } from 'node:child_process'
import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'

const port = 18987
const base = `http://127.0.0.1:${port}`
let server

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, PORT: String(port), APP_ORIGIN: 'http://localhost:5173', PUBLIC_API_URL: base },
    stdio: 'ignore',
  })
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(`${base}/api/health`)
      if (response.ok) return
    } catch { /* wait for server startup */ }
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  throw new Error('API test server did not start')
})

after(() => server?.kill())

test('health endpoint reports service status without exposing secrets', async () => {
  const response = await fetch(`${base}/api/health`)
  const data = await response.json()
  assert.equal(response.status, 200)
  assert.equal(data.ok, true)
  assert.equal(data.service, 'EasySave LLM API')
  assert.equal('OPENAI_API_KEY' in data, false)
})

test('heuristic intake parses large customer-support request volumes exactly', async () => {
  const response = await fetch(`${base}/api/parse-intake`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ description: 'We handle 800000 customer support requests per month. Each request uses 900 input tokens and 250 output tokens. We need medium quality responses.' }),
  })
  const data = await response.json()
  assert.equal(response.status, 200)
  assert.equal(data.monthlyRequests, 800000)
  assert.equal(data.inputTokens, 900)
  assert.equal(data.outputTokens, 250)
  assert.equal(data.mode, 'heuristic-fallback')
})

test('intake rejects descriptions above the documented character limit', async () => {
  const response = await fetch(`${base}/api/parse-intake`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ description: 'x'.repeat(3001) }),
  })
  assert.equal(response.status, 400)
})

test('share page includes a generated social preview image without lead data', async () => {
  const created = await fetch(`${base}/api/share`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ currentModel: 'Current', recommendedModel: 'Candidate', currentMonthlyCost: 100, optimizedMonthlyCost: 80, monthlySavings: 20, savingsPercent: 20 }),
  })
  const share = await created.json()
  assert.equal(created.status, 201)
  const pageResponse = await fetch(`${base}/s/${share.slug}`)
  const page = await pageResponse.text()
  assert.equal(pageResponse.status, 200)
  assert.match(page, /og:image/)
  assert.match(page, /summary_large_image/)
  assert.doesNotMatch(page, /email|company|lead/i)
  const imageResponse = await fetch(`${base}/og/${share.slug}.svg`)
  assert.equal(imageResponse.status, 200)
  assert.match(imageResponse.headers.get('content-type'), /image\/svg\+xml/)
})
