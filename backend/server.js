import http from 'node:http'
import { randomBytes } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { validateIntakeResult } from './intakeValidation.js'

const envPath = new URL('./.env', import.meta.url)
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/)
    if (match && process.env[match[1]] === undefined) {
      const raw = match[2]
      process.env[match[1]] = raw.length >= 2 && raw.startsWith('\"') && raw.endsWith('\"') ? raw.slice(1, -1) : raw.length >= 2 && raw.startsWith("'") && raw.endsWith("'") ? raw.slice(1, -1) : raw
    }
  }
}

const PORT = Number(process.env.PORT || 8787)
const APP_ORIGIN = process.env.APP_ORIGIN || 'http://localhost:5173'
const PUBLIC_API_URL = (process.env.PUBLIC_API_URL || `http://localhost:${PORT}`).replace(/\/$/, '')
const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, '')
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const OPENAI_API_KEY = process.env.OPENAI_API_KEY
const RESEND_API_KEY = process.env.RESEND_API_KEY
const ADMIN_EMAIL = process.env.ADMIN_EMAIL
const FROM_EMAIL = process.env.FROM_EMAIL || 'EasySave LLM <onboarding@resend.dev>'
const DAILY_AI_CAP_USD = 5
const AI_RESERVE_USD = 0.02
const rateBuckets = new Map()
const memoryShares = new Map()

const send = (res, status, data, headers = {}) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers })
  res.end(JSON.stringify(data))
}
const html = (value = '') => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
const ipOf = req => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown').toString().split(',')[0].trim()

function rateLimit(req, res, key, limit, windowMs) {
  const now = Date.now()
  const id = `${key}:${ipOf(req)}`
  const bucket = rateBuckets.get(id) || { count: 0, resetAt: now + windowMs }
  if (now > bucket.resetAt) { bucket.count = 0; bucket.resetAt = now + windowMs }
  bucket.count += 1
  rateBuckets.set(id, bucket)
  if (bucket.count > limit) {
    send(res, 429, { error: 'Too many requests. Please try again later.' }, { 'retry-after': String(Math.ceil((bucket.resetAt - now) / 1000)) })
    return false
  }
  return true
}

async function readBody(req, maxBytes = 32_000) {
  let body = ''
  for await (const chunk of req) {
    body += chunk
    if (Buffer.byteLength(body) > maxBytes) throw new Error('Request body is too large.')
  }
  if (!body) return {}
  try { return JSON.parse(body) } catch { throw new Error('Invalid JSON request body.') }
}

async function supabase(path, options = {}) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) throw new Error('Database is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.')
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      ...(options.headers || {}),
    },
  })
  const text = await response.text()
  if (!response.ok) throw new Error(`Database request failed (${response.status}): ${text.slice(0, 300)}`)
  return text ? JSON.parse(text) : null
}

async function reserveAiBudget() {
  const result = await supabase('rpc/reserve_ai_budget', {
    method: 'POST',
    body: JSON.stringify({ p_reserve_usd: AI_RESERVE_USD, p_daily_cap_usd: DAILY_AI_CAP_USD }),
  })
  if (result !== true && result?.allowed !== true) throw new Error('Daily AI budget limit reached or budget could not be reserved.')
}

async function settleAiBudget(actualUsd) {
  await supabase('rpc/settle_ai_budget', {
    method: 'POST',
    body: JSON.stringify({ p_reserved_usd: AI_RESERVE_USD, p_actual_usd: actualUsd }),
  })
}

function heuristicParse(text) {
  const lower = text.toLowerCase()
  const numberMatch = (regex, fallback) => {
    const match = lower.match(regex)
    if (!match) return fallback
    const numeric = match[1] ?? match[3]
    const suffix = match[2] ?? match[4]
    const base = Number(numeric.replaceAll(',', ''))
    const multiplier = suffix?.toLowerCase() === 'k' ? 1_000 : suffix?.toLowerCase() === 'm' ? 1_000_000 : 1
    const value = base * multiplier
    return Number.isFinite(value) ? value : fallback
  }
  const monthlyRequests = numberMatch(/([\d,]+(?:\.\d+)?)\s*(k|m)?\s*(?:[\w-]+\s+){0,3}(?:requests?|calls?|reqs?)\s*(?:per|a)?\s*(?:month|monthly)?/i, 10000)
  const inputTokens = numberMatch(/([\d,]+(?:\.\d+)?)\s*(k|m)?\s*(?:input\s*)?tokens?\s*(?:input|prompt)?/i, 1000)
  const outputTokens = numberMatch(/(?:output|completion|response)\s*(?:tokens?\s*)?(?:of|around|avg(?:erage)?)?\s*([\d,]+(?:\.\d+)?)\s*(k|m)?|([\d,]+(?:\.\d+)?)\s*(k|m)?\s*(?:output|completion|response)\s*tokens?/i, 500)
  const task = /cod(e|ing)|developer/i.test(lower) ? 'coding'
    : /summari[sz]/i.test(lower) ? 'summarization'
    : /extract/i.test(lower) ? 'extraction'
    : /classif/i.test(lower) ? 'classification'
    : /reason/i.test(lower) ? 'reasoning'
    : /support|customer service/i.test(lower) ? 'simple-support' : 'general'
  const quality = /highest|critical|complex|accurate|high quality/i.test(lower) ? 'high'
    : /basic|simple|low cost|cheap/i.test(lower) ? 'basic' : 'medium'
  return { monthlyRequests: Math.max(0, Math.round(monthlyRequests)), inputTokens: Math.max(0, Math.round(inputTokens)), outputTokens: Math.max(0, Math.round(outputTokens)), task, quality }
}

async function parseWithAI(text) {
  if (!OPENAI_API_KEY) return { ...heuristicParse(text), mode: 'heuristic-fallback', note: 'AI parsing is not configured; please review the extracted values.' }
  await reserveAiBudget()
  const prompt = `Extract an LLM API workload from the user's description. Return JSON only with monthlyRequests (integer), inputTokens (average input tokens per request, integer), outputTokens (average output tokens per request, integer), task (one of general,coding,reasoning,summarization,classification,extraction,simple-support), and quality (basic,medium,high). Do not invent certainty. Use defaults only for missing fields: 10000 monthly requests, 1000 input tokens, 500 output tokens. Return inferredFields as an array containing every field you estimated or defaulted, using only monthlyRequests,inputTokens,outputTokens,task,quality. Return an empty array when nothing was inferred. User description: ${text}`
  let actualCost = 0
  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { authorization: `Bearer ${OPENAI_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.AI_INTAKE_MODEL || 'gpt-4o-mini', temperature: 0.1, max_tokens: 250, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: 'You extract structured workload data. Return valid JSON only.' }, { role: 'user', content: prompt }] }),
    })
    if (!response.ok) throw new Error(`AI provider returned ${response.status}`)
    const data = await response.json()
    const usage = data.usage || {}
    actualCost = ((usage.prompt_tokens || 0) * 0.15 + (usage.completion_tokens || 0) * 0.60) / 1_000_000
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}')
    return validateIntakeResult(parsed)
  } finally {
    await settleAiBudget(actualCost).catch(error => console.error('Could not settle AI usage:', error.message))
  }
}

async function sendLeadEmail(lead) {
  if (!RESEND_API_KEY || !ADMIN_EMAIL) return { sent: false, reason: 'Email provider is not configured.' }
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: FROM_EMAIL, to: [ADMIN_EMAIL], subject: `New EasySave LLM lead: ${lead.name}`, html: `<h2>New lead</h2><p><b>Name:</b> ${html(lead.name)}</p><p><b>Email:</b> ${html(lead.email)}</p><p><b>Company:</b> ${html(lead.company || 'Not provided')}</p><p><b>Role:</b> ${html(lead.role || 'Not provided')}</p><p><b>Monthly AI spend:</b> ${html(lead.monthly_spend_band || 'Not provided')}</p><p><b>Use case:</b> ${html(lead.use_case || 'Not provided')}</p>` }),
  })
  if (!response.ok) throw new Error(`Email provider returned ${response.status}`)
  return { sent: true }
}

async function getShare(slug) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return memoryShares.get(slug) || null
  const rows = await supabase(`shares?slug=eq.${encodeURIComponent(slug)}&select=slug,title,summary,current_model,recommended_model,current_monthly_cost,optimized_monthly_cost,monthly_savings,savings_percent,created_at&limit=1`)
  return rows?.[0] || null
}

const server = http.createServer(async (req, res) => {
  res.setHeader('x-content-type-options', 'nosniff')
  res.setHeader('x-frame-options', 'DENY')
  res.setHeader('referrer-policy', 'strict-origin-when-cross-origin')
  res.setHeader('permissions-policy', 'camera=(), microphone=(), geolocation=()')
  const origin = req.headers.origin
  if (origin && (origin === APP_ORIGIN || origin === 'http://localhost:5173')) {
    res.setHeader('access-control-allow-origin', origin)
    res.setHeader('vary', 'Origin')
    res.setHeader('access-control-allow-headers', 'content-type')
    res.setHeader('access-control-allow-methods', 'GET,POST,OPTIONS')
  }
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`)
  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return send(res, 200, { ok: true, service: 'EasySave LLM API', databaseConfigured: Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY), aiConfigured: Boolean(OPENAI_API_KEY), emailConfigured: Boolean(RESEND_API_KEY && ADMIN_EMAIL) })
    }

    if (req.method === 'POST' && url.pathname === '/api/parse-intake') {
      if (!rateLimit(req, res, 'parse', 12, 60 * 60 * 1000)) return
      const body = await readBody(req, 8000)
      const text = String(body.description || '').trim()
      if (text.length < 12 || text.length > 3000) return send(res, 400, { error: 'Description must be between 12 and 3000 characters.' })
      try { return send(res, 200, await parseWithAI(text)) }
      catch (error) { return send(res, 503, { error: error.message, fallback: heuristicParse(text), mode: 'manual-fallback' }) }
    }

    if (req.method === 'POST' && url.pathname === '/api/leads') {
      if (!rateLimit(req, res, 'lead', 5, 60 * 60 * 1000)) return
      const body = await readBody(req, 6000)
      const lead = { name: String(body.name || '').trim().slice(0, 100), email: String(body.email || '').trim().toLowerCase().slice(0, 254), company: String(body.company || '').trim().slice(0, 120), role: String(body.role || '').trim().slice(0, 120), monthly_spend_band: String(body.monthlySpendBand || '').trim().slice(0, 40), use_case: String(body.useCase || '').trim().slice(0, 1000) }
      if (lead.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return send(res, 400, { error: 'Please provide a valid name and email address.' })
      await supabase('leads', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(lead) })
      let emailStatus = { sent: false }
      try { emailStatus = await sendLeadEmail(lead) } catch (error) { console.error('Lead email failed:', error.message) }
      return send(res, 201, { ok: true, message: 'Thanks. Your details have been received.', emailNotification: emailStatus.sent })
    }

    if (req.method === 'POST' && url.pathname === '/api/share') {
      if (!rateLimit(req, res, 'share', 20, 60 * 60 * 1000)) return
      const body = await readBody(req, 5000)
      const share = {
        slug: randomBytes(7).toString('base64url'),
        title: 'LLM cost optimization snapshot',
        summary: String(body.summary || 'A privacy-safe LLM cost optimization estimate created with EasySave LLM.').slice(0, 220),
        current_model: String(body.currentModel || 'Current model').slice(0, 100),
        recommended_model: String(body.recommendedModel || 'Recommended model').slice(0, 100),
        current_monthly_cost: Math.max(0, Number(body.currentMonthlyCost) || 0),
        optimized_monthly_cost: Math.max(0, Number(body.optimizedMonthlyCost) || 0),
        monthly_savings: Math.max(0, Number(body.monthlySavings) || 0),
        savings_percent: Math.max(0, Math.min(100, Number(body.savingsPercent) || 0)),
      }
      if (SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY) await supabase('shares', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(share) })
      else memoryShares.set(share.slug, share)
      return send(res, 201, { ok: true, slug: share.slug, url: `${PUBLIC_API_URL}/s/${share.slug}` })
    }

    const shareApi = url.pathname.match(/^\/api\/share\/([a-zA-Z0-9_-]{8,32})$/)
    if (req.method === 'GET' && shareApi) {
      const share = await getShare(shareApi[1])
      return share ? send(res, 200, share) : send(res, 404, { error: 'Share not found.' })
    }

    const ogImage = url.pathname.match(/^\/og\/([a-zA-Z0-9_-]{8,32})\.svg$/)
    if (req.method === 'GET' && ogImage) {
      const share = await getShare(ogImage[1])
      if (!share) { res.writeHead(404); return res.end() }
      const savings = `$${Number(share.monthly_savings).toFixed(2)}`
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#101a31"/><stop offset="1" stop-color="#243b68"/></linearGradient></defs><rect width="1200" height="630" fill="url(#g)"/><text x="84" y="120" fill="#91b5ff" font-family="Arial,sans-serif" font-size="32" font-weight="700">EASYSAVE LLM</text><text x="84" y="245" fill="#ffffff" font-family="Arial,sans-serif" font-size="54" font-weight="700">Estimated monthly savings</text><text x="84" y="410" fill="#48e0b0" font-family="Arial,sans-serif" font-size="112" font-weight="700">${savings}</text><text x="84" y="500" fill="#d5def1" font-family="Arial,sans-serif" font-size="28">${html(share.recommended_model)} · Cost optimization estimate</text></svg>`
      res.writeHead(200, { 'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=300' })
      return res.end(svg)
    }

    const sharePage = url.pathname.match(/^\/s\/([a-zA-Z0-9_-]{8,32})$/)
    if (req.method === 'GET' && sharePage) {
      const share = await getShare(sharePage[1])
      if (!share) { res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }); return res.end('<h1>Share not found</h1>') }
      const title = 'LLM Cost Optimization Snapshot | EasySave LLM'
      const description = `${share.recommended_model} estimated at $${Number(share.optimized_monthly_cost).toFixed(2)}/month, saving $${Number(share.monthly_savings).toFixed(2)} per month.`
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' })
      return res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${html(title)}</title><meta name="description" content="${html(description)}"><meta property="og:type" content="website"><meta property="og:title" content="${html(title)}"><meta property="og:description" content="${html(description)}"><meta property="og:image" content="${html(PUBLIC_API_URL)}/og/${html(share.slug)}.svg"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${html(PUBLIC_API_URL)}/og/${html(share.slug)}.svg"><meta name="twitter:title" content="${html(title)}"><meta name="twitter:description" content="${html(description)}"><meta http-equiv="refresh" content="2;url=${html(APP_ORIGIN)}/?share=${html(share.slug)}"></head><body><main><h1>${html(title)}</h1><p>${html(description)}</p><p><a href="${html(APP_ORIGIN)}/?share=${html(share.slug)}">Open EasySave LLM snapshot</a></p></main></body></html>`)
    }

    send(res, 404, { error: 'Route not found.' })
  } catch (error) {
    console.error(error)
    const status = error.message?.includes('Database is not configured') ? 503 : error.message?.startsWith('Invalid JSON') || error.message?.startsWith('Request body') ? 400 : 500
    send(res, status, { error: status === 503 ? error.message : 'Unexpected server error.' })
  }
})

server.listen(PORT, () => console.log(`EasySave LLM API listening on port ${PORT}`))
