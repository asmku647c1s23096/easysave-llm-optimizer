import { useEffect, useMemo, useState, type FormEvent } from 'react'
import './App.css'
import { MODEL_PRICING, getModelById } from './data/pricing'
import { calculateMonthlyCost } from './utils/costCalculator'
import { compareModels } from './utils/modelOptimizer'
import { calculateCombinedOptimization } from './utils/combinedOptimizer'
import { calculateCachingSavings } from './utils/cachingOptimizer'
import { calculateBatchSavings } from './utils/batchOptimizer'
import { findTaskSuitableModels } from './utils/qualityOptimizer'
import type { QualityRequirement } from './data/modelCapabilities'

type Section = 'dashboard' | 'analyzer' | 'comparison' | 'reports'
type TaskType = 'general' | 'coding' | 'reasoning' | 'summarization' | 'classification' | 'extraction' | 'simple-support'

const money = (value: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 4 }).format(value)
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? ''

function App() {
  const [initialWorkload] = useState<Record<string, string>>(() => {
    try { return JSON.parse(localStorage.getItem('easysave-workload') ?? '{}') as Record<string, string> }
    catch { return {} }
  })
  const [section, setSection] = useState<Section>('dashboard')
  const [requests, setRequests] = useState(initialWorkload.requests ?? '100000')
  const [inputTokens, setInputTokens] = useState(initialWorkload.inputTokens ?? '1000')
  const [outputTokens, setOutputTokens] = useState(initialWorkload.outputTokens ?? '500')
  const [modelId, setModelId] = useState(initialWorkload.modelId ?? MODEL_PRICING[0]?.id ?? '')
  const [task, setTask] = useState<TaskType>(initialWorkload.task as TaskType ?? 'general')
  const [quality, setQuality] = useState<QualityRequirement>(initialWorkload.quality as QualityRequirement ?? 'medium')
  const [cachePercent, setCachePercent] = useState(initialWorkload.cachePercent ?? '30')
  const [batchPercent, setBatchPercent] = useState(initialWorkload.batchPercent ?? '20')
  const [analyzed, setAnalyzed] = useState(false)
  const [error, setError] = useState('')
  const [savedAt, setSavedAt] = useState('')
  const [description, setDescription] = useState('')
  const [jsonInput, setJsonInput] = useState('{"monthlyRequests": 100000, "inputTokens": 1000, "outputTokens": 500, "task": "general", "quality": "medium"}')
  const [intakeStatus, setIntakeStatus] = useState('')
  const [leadName, setLeadName] = useState('')
  const [leadEmail, setLeadEmail] = useState('')
  const [leadCompany, setLeadCompany] = useState('')
  const [leadRole, setLeadRole] = useState('')
  const [leadSpendBand, setLeadSpendBand] = useState('')
  const [leadUseCase, setLeadUseCase] = useState('')
  const [leadStatus, setLeadStatus] = useState('')
  const [shareStatus, setShareStatus] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [sharedSnapshot, setSharedSnapshot] = useState<Record<string, unknown> | null>(null)


  useEffect(() => {
    localStorage.setItem('easysave-workload', JSON.stringify({ requests, inputTokens, outputTokens, modelId, task, quality, cachePercent, batchPercent }))
  }, [requests, inputTokens, outputTokens, modelId, task, quality, cachePercent, batchPercent])

  useEffect(() => {
    const shareId = new URLSearchParams(window.location.search).get('share')
    if (!shareId) return
    fetch(`${API_BASE}/api/share/${encodeURIComponent(shareId)}`).then(response => response.ok ? response.json() : null).then(data => { if (data) setSharedSnapshot(data) }).catch(() => setSharedSnapshot(null))
  }, [])

  const workload = useMemo(() => ({
    monthlyRequests: Number(requests),
    inputTokens: Number(inputTokens),
    outputTokens: Number(outputTokens),
  }), [requests, inputTokens, outputTokens])

  const result = useMemo(() => {
    if (!analyzed || !modelId) return null
    try {
      const current = calculateMonthlyCost({ ...workload, modelId })
      const comparisons = compareModels(workload)
      const suitableModels = findTaskSuitableModels(workload, quality, task)
      const suitable = suitableModels[0]
      const currentModel = getModelById(modelId)
      const routedModelId = suitable?.modelId ?? modelId
      const routedModel = getModelById(routedModelId)
      const undiscountedRecommendedCost = suitable?.totalMonthlyCost ?? current.totalMonthlyCost
      const caching = !suitable || routedModel?.cachedInputPrice === undefined
        ? { monthlySavings: 0, savingsPercentage: 0, available: false }
        : { ...calculateCachingSavings({ modelId: routedModelId, ...workload, repeatedPrefixPercentage: Number(cachePercent) }), available: true }
      const batchRaw = calculateBatchSavings({ modelId: routedModelId, ...workload, batchEligiblePercentage: Number(batchPercent) })
      const combined = suitable
        ? calculateCombinedOptimization(current.totalMonthlyCost, undiscountedRecommendedCost, caching.monthlySavings, batchRaw, 0.20)
        : { routingSavings: 0, cachingSavings: 0, batchSavings: 0, providerDiscountAmount: 0, optimizedMonthlyCost: current.totalMonthlyCost, monthlySavings: 0, savingsPercentage: 0 }
      const batch = { ...batchRaw, monthlySavings: combined.batchSavings, savingsPercentage: undiscountedRecommendedCost === 0 ? 0 : combined.batchSavings / Math.max(0.000001, undiscountedRecommendedCost - combined.cachingSavings) * 100 }
      const savings = { monthlySavings: combined.monthlySavings, savingsPercentage: combined.savingsPercentage }
      return { current, comparisons, suitable, suitableModels, caching, batch, savings, currentModel, undiscountedRecommendedCost, routingSavings: combined.routingSavings, providerDiscountAmount: combined.providerDiscountAmount, discountedOptimizedCost: combined.optimizedMonthlyCost, providerDiscount: suitable ? 0.20 : 0 }
    } catch (cause) {
      return { error: cause instanceof Error ? cause.message : 'Unable to calculate this workload.' }
    }
  }, [analyzed, modelId, workload, quality, task, cachePercent, batchPercent])

  const runAnalysis = () => {
    const values = [requests, inputTokens, outputTokens, cachePercent, batchPercent].map(Number)
    if (values.some(value => !Number.isFinite(value) || value < 0) || Number(cachePercent) > 100 || Number(batchPercent) > 100) {
      setError('Enter valid non-negative numbers. Cache and batch percentages must be between 0 and 100.')
      setAnalyzed(false)
      return
    }
    if (!Number.isSafeInteger(Number(requests)) || !Number.isSafeInteger(Number(inputTokens)) || !Number.isSafeInteger(Number(outputTokens))) {
      setError('Requests and token counts must be whole numbers.')
      setAnalyzed(false)
      return
    }
    setError('')
    setAnalyzed(true)
    setSection('analyzer')
  }

  const saveReport = () => {
    if (!result || 'error' in result) return
    const report = {
      createdAt: new Date().toISOString(),
      model: result.currentModel?.name ?? modelId,
      workload,
      task,
      quality,
      currentMonthlyCost: result.current.totalMonthlyCost,
      bestModel: result.suitable?.modelName ?? 'No suitable model found for this task and quality',
      optimizedMonthlyCost: result.discountedOptimizedCost,
      estimatedMonthlySavings: result.savings.monthlySavings,
      cachingSavings: result.caching.monthlySavings,
      batchSavings: result.batch.monthlySavings,
    }
    const previous = JSON.parse(localStorage.getItem('easysave-reports') ?? '[]') as typeof report[]
    localStorage.setItem('easysave-reports', JSON.stringify([report, ...previous].slice(0, 20)))
    setSavedAt(new Date().toLocaleString())
  }

  const downloadReport = () => {
    if (!result || 'error' in result) return
    const rows = [
      ['Metric', 'Value'],
      ['Current model', result.current.modelName],
      ['Provider', result.current.provider],
      ['Monthly requests', String(workload.monthlyRequests)],
      ['Average input tokens', String(workload.inputTokens)],
      ['Average output tokens', String(workload.outputTokens)],
      ['Current monthly cost (USD)', result.current.totalMonthlyCost.toFixed(6)],
      ['Recommended model', result.suitable?.modelName ?? 'No suitable model for selected task/quality'],
      ['Recommended monthly cost before discount (USD)', result.undiscountedRecommendedCost.toFixed(6)],
      ['Optimized monthly cost after 20% scenario discount (USD)', result.discountedOptimizedCost.toFixed(6)],
      ['Model routing savings (USD)', result.routingSavings.toFixed(6)],
      ['Caching savings (USD)', result.caching.monthlySavings.toFixed(6)],
      ['Batch savings after caching (illustrative) (USD)', result.batch.monthlySavings.toFixed(6)],
      ['20% provider discount scenario (USD)', result.providerDiscountAmount.toFixed(6)],
      ['Estimated combined monthly savings (USD)', result.savings.monthlySavings.toFixed(6)],
    ]
    const csv = rows.map(row => row.map(cell => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'easysave-llm-analysis.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const applyIntake = (data: Record<string, unknown>, source: string) => {
    const nextRequests = Number(data.monthlyRequests)
    const nextInput = Number(data.inputTokens)
    const nextOutput = Number(data.outputTokens)
    if (![nextRequests, nextInput, nextOutput].every(value => Number.isFinite(value) && value >= 0)) {
      setIntakeStatus('Could not read valid request/token values. Please enter them manually.')
      return
    }
    setRequests(String(Math.round(nextRequests)))
    setInputTokens(String(Math.round(nextInput)))
    setOutputTokens(String(Math.round(nextOutput)))
    if (typeof data.task === 'string' && ['general', 'coding', 'reasoning', 'summarization', 'classification', 'extraction', 'simple-support'].includes(data.task)) setTask(data.task as TaskType)
    if (typeof data.quality === 'string' && ['basic', 'medium', 'high'].includes(data.quality)) setQuality(data.quality as QualityRequirement)
    setAnalyzed(false)
    setIntakeStatus(source)
  }

  const parseDescription = async () => {
    if (description.trim().length < 12) { setIntakeStatus('Describe your workload in at least 12 characters.'); return }
    setIntakeStatus('Analyzing your description…')
    try {
      const response = await fetch(`${API_BASE}/api/parse-intake`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ description }) })
      const data = await response.json()
      if (data.fallback) applyIntake(data.fallback, 'AI service unavailable. Fallback values were extracted; please review them.')
      else if (response.ok) applyIntake(data, data.mode === 'ai' ? 'AI intake parsed successfully. Review the extracted values below.' : 'Fallback parser used. Review the extracted values below.')
      else throw new Error(data.error || 'AI intake is unavailable.')
    } catch {
      const lower = description.toLowerCase()
      const read = (regex: RegExp, fallback: number) => { const match = lower.match(regex); if (!match) return fallback; const factor = match[2]?.toLowerCase() === 'k' ? 1000 : match[2]?.toLowerCase() === 'm' ? 1000000 : 1; return Number(match[1].replaceAll(',', '')) * factor }
      const fallback = { monthlyRequests: read(/([\d,.]+)\s*(k|m)?\s*(?:[\w-]+\s+){0,3}(?:requests?|calls?)/, 10000), inputTokens: read(/([\d,.]+)\s*(k|m)?\s*input\s*tokens?/, 1000), outputTokens: read(/([\d,.]+)\s*(k|m)?\s*output\s*tokens?/, 500), task: /cod(e|ing)/.test(lower) ? 'coding' : /summari[sz]/.test(lower) ? 'summarization' : 'general', quality: /high|complex|accurate/.test(lower) ? 'high' : 'medium' }
      applyIntake(fallback, 'Local fallback parser used because the API is unreachable. Please review all values.')
    }
  }

  const applyJson = () => {
    try { applyIntake(JSON.parse(jsonInput) as Record<string, unknown>, 'JSON values applied. Review them before running analysis.') }
    catch { setIntakeStatus('Invalid JSON. Check the field names and syntax.') }
  }

  const submitLead = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLeadStatus('Sending…')
    try {
      const response = await fetch(`${API_BASE}/api/leads`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: leadName, email: leadEmail, company: leadCompany, role: leadRole, monthlySpendBand: leadSpendBand, useCase: leadUseCase }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Lead submission failed.')
      setLeadStatus(data.message || 'Thank you. Your details were submitted.')
      setLeadName(''); setLeadEmail(''); setLeadCompany(''); setLeadRole(''); setLeadSpendBand(''); setLeadUseCase('')
    } catch (cause) { setLeadStatus(cause instanceof Error ? cause.message : 'Unable to submit right now. Please try again later.') }
  }

  const createShare = async () => {
    if (!result || 'error' in result) return
    setShareStatus('Creating privacy-safe link…')
    try {
      const response = await fetch(`${API_BASE}/api/share`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ currentModel: result.current.modelName, recommendedModel: result.suitable?.modelName ?? result.current.modelName, currentMonthlyCost: result.current.totalMonthlyCost, optimizedMonthlyCost: result.discountedOptimizedCost, monthlySavings: result.savings.monthlySavings, savingsPercent: result.savings.savingsPercentage, summary: 'A privacy-safe estimate comparing LLM model costs and a 20% scenario discount.' }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Share link creation failed.')
      setShareUrl(data.url)
      setShareStatus('Share link created. Raw prompts, token counts, names, and emails are not included.')
    } catch (cause) { setShareStatus(cause instanceof Error ? cause.message : 'Unable to create a share link. Check the API configuration.') }
  }

  const storedReports = (() => {
    try { return JSON.parse(localStorage.getItem('easysave-reports' ) ?? '[]') as Array<{ createdAt: string; model: string; currentMonthlyCost: number; bestModel: string; estimatedMonthlySavings: number }> }
    catch { return [] }
  })()

  const navItems: Array<{ id: Section; icon: string; label: string }> = [
    { id: 'dashboard', icon: '▦', label: 'Dashboard' },
    { id: 'analyzer', icon: '◈', label: 'Cost Analyzer' },
    { id: 'comparison', icon: '⇄', label: 'Model Comparison' },
    { id: 'reports', icon: '◷', label: 'Reports' },
  ]

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand"><div className="brand-icon">E</div><span>EasySave <b>LLM</b></span></div>
        <p className="nav-label">WORKSPACE</p>
        <nav aria-label="Main navigation">
          {navItems.map(item => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => setSection(item.id)}><span>{item.icon}</span>{item.label}</button>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span>Optimization guide</span><p>Compare model costs and explore practical ways to reduce AI spend.</p><a href="https://platform.openai.com/docs/pricing" target="_blank" rel="noreferrer">Pricing reference ↗</a></div>
          <div className="profile"><div className="avatar">U</div><div><b>Your Workspace</b><small>Local demo workspace</small></div></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar"><span>Workspace / {navItems.find(item => item.id === section)?.label}</span><div className="top-right"><span className="status-dot"/> Calculation engine ready <div className="user-avatar">U</div></div></header>
        <section className="content">
          <div className="welcome"><div><p className="eyebrow">AI COST INTELLIGENCE</p><h1>Spend smarter. <span>Save more.</span></h1><p className="subtitle">Understand your LLM usage costs and find lower-cost models for your workload.</p></div><div className="date-tag">✦ &nbsp; Cost optimization workspace</div></div>

          {sharedSnapshot && <div className="shared-banner"><b>Shared optimization snapshot</b><span>{String(sharedSnapshot.recommended_model || 'Recommended model')} · estimated monthly savings {money(Number(sharedSnapshot.monthly_savings) || 0)}</span></div>}
          <div className="stats">
            <div className="stat-card"><span>YOUR MONTHLY AI SPEND</span><h2>{result && !('error' in result) ? money(result.current.totalMonthlyCost) : '—'}</h2><small>{analyzed ? 'Calculated from your workload' : 'Run an analysis to calculate'}</small></div>
            <div className="stat-card"><span>ESTIMATED MONTHLY SAVINGS</span><h2 className="green">{result && !('error' in result) ? money(result.savings.monthlySavings) : '—'}</h2><small>Based on quality-matched model choice</small></div>
            <div className="stat-card"><span>POTENTIAL REDUCTION</span><h2>{result && !('error' in result) ? `${result.savings.savingsPercentage.toFixed(1)}%` : '—'}</h2><small>Model cost comparison estimate</small></div>
            <div className="stat-card"><span>MODELS IN CATALOG</span><h2>{MODEL_PRICING.length}</h2><small>Across {new Set(MODEL_PRICING.map(item => item.provider)).size} providers</small></div>
          </div>

          {section === 'dashboard' || section === 'analyzer' ? <>
            <div className="section-heading"><div><h2>Analyze your AI workload</h2><p>Enter your usage details to calculate costs and compare optimization opportunities.</p></div><span className="step-tag">LIVE CALCULATION</span></div>
            <div className="intake-card"><div><span className="live-tag">AI-ASSISTED INTAKE</span><h3>Describe your workload in plain English</h3><p>Example: We make 80,000 support requests each month, averaging 900 input and 250 output tokens. We need medium quality.</p></div><textarea value={description} onChange={event => setDescription(event.target.value)} placeholder="Describe request volume, average input/output tokens, task type, and quality needs…" rows={3} /><div className="intake-actions"><button className="secondary-btn" onClick={parseDescription}>Parse description ↗</button><details><summary>Use JSON input instead</summary><textarea value={jsonInput} onChange={event => setJsonInput(event.target.value)} rows={3} /><button className="secondary-btn" onClick={applyJson}>Apply JSON values</button></details></div>{intakeStatus && <p className="intake-status">{intakeStatus}</p>}</div>
            <div className="analyzer-grid">
              <div className="form-card">
                <h3>Workload details</h3><p className="card-description">All calculations run in your browser. No API key is required for this estimate.</p>
                <label htmlFor="model">Current AI model</label>
                <select id="model" value={modelId} onChange={event => { setModelId(event.target.value); setAnalyzed(false) }}>{MODEL_PRICING.map(model => <option key={model.id} value={model.id}>{model.name} · {model.provider}</option>)}</select>
                <div className="form-row"><div><label htmlFor="requests">Monthly requests</label><input id="requests" value={requests} onChange={event => setRequests(event.target.value)} type="number" min="0" step="1" /></div><div><label htmlFor="inputTokens">Avg. input tokens / request</label><input id="inputTokens" value={inputTokens} onChange={event => setInputTokens(event.target.value)} type="number" min="0" step="1" /></div></div>
                <label htmlFor="outputTokens">Avg. output tokens / request</label><input id="outputTokens" value={outputTokens} onChange={event => setOutputTokens(event.target.value)} type="number" min="0" step="1" />
                <div className="form-row"><div><label htmlFor="task">Primary task</label><select id="task" value={task} onChange={event => setTask(event.target.value as TaskType)}><option value="general">General purpose</option><option value="coding">Code generation</option><option value="reasoning">Complex reasoning</option><option value="summarization">Summarization</option><option value="classification">Classification</option><option value="extraction">Data extraction</option><option value="simple-support">Simple customer support</option></select></div><div><label htmlFor="quality">Required quality</label><select id="quality" value={quality} onChange={event => setQuality(event.target.value as QualityRequirement)}><option value="basic">Basic</option><option value="medium">Medium</option><option value="high">High</option></select></div></div>
                <div className="form-row"><div><label htmlFor="cache">Repeated prompt prefix (%)</label><input id="cache" type="number" min="0" max="100" value={cachePercent} onChange={event => setCachePercent(event.target.value)} /></div><div><label htmlFor="batch">Batch-eligible workload (%)</label><input id="batch" type="number" min="0" max="100" value={batchPercent} onChange={event => setBatchPercent(event.target.value)} /></div></div>
                {error && <p className="error" role="alert">{error}</p>}
                {result && 'error' in result && <p className="error" role="alert">{result.error}</p>}
                <button className="analyze-btn" onClick={runAnalysis}>Analyze my workload <span>→</span></button>
                <p className="privacy">🔒 Your workload values stay in this browser for this demo.</p>
              </div>
              <div className="insight-card"><div className="insight-top"><span className="sparkle">✦</span><span className="live-tag">OPTIMIZATION TOOLKIT</span></div><h3>Make every token count.</h3><p>EasySave LLM evaluates your usage against the local model pricing catalog and estimates savings opportunities.</p>
                <div className="insight-item"><span>↘</span><div><b>Quality-aware model selection</b><small>Find the lowest-cost model that meets your quality requirement.</small></div></div>
                <div className="insight-item"><span>◫</span><div><b>Prompt caching estimate</b><small>Estimate savings on repeated input tokens where cached pricing exists.</small></div></div>
                <div className="insight-item"><span>◷</span><div><b>Batch processing estimate</b><small>Explore a clearly labelled illustrative batch discount scenario.</small></div></div>
                <div className="insight-item"><span>⇄</span><div><b>Model cost comparison</b><small>Compare monthly spend across the available model catalog.</small></div></div>
                <div className="insight-footer"><span>Transparent estimates · USD</span><b>EasySave LLM ↗</b></div>
              </div>
            </div>
            {result && !('error' in result) && <section className="results-section"><div className="section-heading"><div><h2>Your optimization results</h2><p>Estimates based on the inputs and pricing data currently in this demo.</p></div><span className="step-tag">RESULTS</span></div>
              
<div className="result-grid">
  <article className="result-card featured">
    <span>CURRENT MONTHLY COST</span>
    <strong>{money(result.current.totalMonthlyCost)}</strong>
    <small>{result.current.modelName} · {result.current.provider}</small>
  </article>

  <article className="result-card">
    <span>BEST QUALITY-MATCHED MODEL</span>
    <strong>{result.suitable?.modelName ?? 'No task/quality match'}</strong>
    <small>
      {result.suitable
        ? `${result.suitable.provider} · ${money(result.suitable.totalMonthlyCost)}/mo`
        : 'Try a lower quality requirement'}
    </small>
  </article>

  <article className="result-card">
    <span>TOTAL OPTIMIZATION MONTHLY SAVINGS</span>
    <strong className="green">{money(result.savings.monthlySavings)}</strong>
    <small>
      {result.savings.savingsPercentage.toFixed(1)}% estimated reduction after routing, caching, batching and provider discount.
    </small>
  </article>
  <article className="result-card">
    <span>ESTIMATED ANNUAL SAVINGS</span>
    <strong className="green">{money(result.savings.monthlySavings * 12)}</strong>
    <small>Simple 12-month projection; assumes workload and pricing remain unchanged.</small>
  </article>
</div>

              <div className="optimization-breakdown"><div><div className="breakdown-heading"><h3>Optimization opportunities</h3><span>Monthly estimates</span></div><div className="bar-row"><div><b>Prompt caching</b><strong>{result.caching.available ? money(result.caching.monthlySavings) : 'N/A'}</strong></div><div className="meter"><i style={{ width: `${Math.min(100, result.caching.savingsPercentage)}%` }} /></div><small>{result.caching.available ? `${result.caching.savingsPercentage.toFixed(1)}% reduction on input-token cost, assuming the selected repeated-prefix share is cacheable.` : 'Cached-input pricing is not available for this model in the current catalog.'}</small></div><div className="bar-row"><div><b>Batch processing</b><strong>{money(result.batch.monthlySavings)}</strong></div><div className="meter"><i style={{ width: `${Math.min(100, result.batch.savingsPercentage)}%` }} /></div><small>Illustrative 50% discount applied only to the batch-eligible workload share; confirm provider terms before relying on it.</small></div><div className="bar-row"><div><b>{result.routingSavings < 0 ? "Additional routing cost" : "Smart model routing savings"}</b><strong>{money(Math.abs(result.routingSavings))}</strong></div><small>{result.routingSavings < 0 ? "The recommended task- and quality-matched model costs more than your current model." : "Estimated savings from routing to the lowest-cost model that meets the selected task and quality."}</small></div><div className="bar-row"><div><b>20% provider discount scenario</b><strong>{money(result.providerDiscountAmount)}</strong></div><small>Applied after routing, caching, and batch estimates.</small></div><div className="bar-row total-optimized"><div><b>Combined optimized monthly cost</b><strong>{money(result.discountedOptimizedCost)}</strong></div><small>Sequential calculation: route → cache → batch eligible share → 20% discount. Each saving is applied to the remaining cost, so the same dollars are not counted twice.</small></div></div></div>
              <div className="top-models"><div className="breakdown-heading"><h3>Top 3 task & quality matches</h3><span>Before scenario discount</span></div><div className="top-model-chart">{result.suitableModels.slice(0, 3).map(model => <div className="chart-row" key={model.modelId}><span>{model.modelName}</span><div className="meter"><i style={{ width: `${Math.max(3, model.totalMonthlyCost / Math.max(...result.suitableModels.slice(0, 3).map(item => item.totalMonthlyCost), 0.000001) * 100)}%` }} /></div><b>{money(model.totalMonthlyCost)}</b></div>)}</div>{result.suitableModels.slice(0, 3).map((model, index) => <div className="top-model-row" key={model.modelId}><span className="rank">#{index + 1}</span><div><b>{model.modelName}</b><small>{model.provider}</small></div><strong>{money(model.totalMonthlyCost)}<small>/ month</small></strong></div>)}</div>
              <div className="result-actions"><button className="secondary-btn" onClick={saveReport}>Save report</button><button className="secondary-btn" onClick={downloadReport}>Download CSV ↓</button><button className="secondary-btn" onClick={createShare}>Create share link ↗</button>{savedAt && <span className="saved-note">Saved locally at {savedAt}</span>}</div>{shareStatus && <p className="intake-status">{shareStatus}</p>}{shareUrl && <div className="share-link"><a href={shareUrl} target="_blank" rel="noreferrer">{shareUrl}</a><button className="secondary-btn" onClick={() => navigator.clipboard.writeText(shareUrl)}>Copy link</button></div>}
              <div className="lead-card"><div><h3>Get an optimization follow-up</h3><p>Leave your contact details to request a personalized review. Your workload prompt is not sent with this form.</p></div><form onSubmit={submitLead}><div className="form-row"><div><label htmlFor="leadName">Name</label><input id="leadName" required minLength={2} value={leadName} onChange={event => setLeadName(event.target.value)} /></div><div><label htmlFor="leadEmail">Work email</label><input id="leadEmail" required type="email" value={leadEmail} onChange={event => setLeadEmail(event.target.value)} /></div></div><label htmlFor="leadCompany">Company (optional)</label><input id="leadCompany" value={leadCompany} onChange={event => setLeadCompany(event.target.value)} /><label htmlFor="leadRole">Role (optional)</label><input id="leadRole" value={leadRole} onChange={event => setLeadRole(event.target.value)} /><label htmlFor="leadSpendBand">Monthly AI spend (optional)</label><select id="leadSpendBand" value={leadSpendBand} onChange={event => setLeadSpendBand(event.target.value)}><option value="">Prefer not to say</option><option value="Under $100">Under $100</option><option value="$100-$1,000">$100–$1,000</option><option value="$1,000-$5,000">$1,000–$5,000</option><option value="$5,000-$20,000">$5,000–$20,000</option><option value="$20,000+">$20,000+</option></select><label htmlFor="leadUseCase">What are you building? (optional)</label><input id="leadUseCase" value={leadUseCase} onChange={event => setLeadUseCase(event.target.value)} /><button className="analyze-btn" type="submit">Request follow-up →</button>{leadStatus && <p className="intake-status">{leadStatus}</p>}</form></div>
            </section>}
          </> : null}

          {section === 'comparison' && <section className="table-section"><div className="section-heading"><div><h2>Model comparison</h2><p>Estimated monthly cost for your current workload inputs.</p></div><button className="secondary-btn" onClick={() => setSection('analyzer')}>Edit workload</button></div>{analyzed && result && !('error' in result) ? <ModelTable rows={result.comparisons} currentId={modelId} /> : <div className="empty-state"><h3>Start with a workload analysis</h3><p>Enter request and token volumes to compare available models.</p><button className="analyze-btn" onClick={() => setSection('analyzer')}>Open cost analyzer →</button></div>}</section>}

          {section === 'reports' && <section className="table-section"><div className="section-heading"><div><h2>Saved reports</h2><p>Reports saved in this browser on this device.</p></div><button className="secondary-btn" onClick={() => setSection('analyzer')}>Create report</button></div>{storedReports.length ? <div className="comparison-table"><div className="table-head report-head"><span>DATE</span><span>CURRENT MODEL</span><span>RECOMMENDED</span><span>MONTHLY SAVINGS</span></div>{storedReports.map((report, index) => <div className="table-row report-row" key={`${report.createdAt}-${index}`}><span>{new Date(report.createdAt).toLocaleString()}</span><span>{report.model}</span><span>{report.bestModel}</span><b className="green">{money(report.estimatedMonthlySavings)}</b></div>)}</div> : <div className="empty-state"><h3>No saved reports yet</h3><p>Run an analysis and choose “Save report” to keep a local copy here.</p><button className="analyze-btn" onClick={() => setSection('analyzer')}>Analyze workload →</button></div>}</section>}

          <footer>© 2026 EasySave LLM. Estimates are informational and depend on the accuracy of the pricing catalog and workload assumptions.</footer>
        </section>
      </main>
    </div>
  )
}

function ModelTable({ rows, currentId }: { rows: ReturnType<typeof compareModels>; currentId: string }) {
  return <div className="comparison-table"><div className="table-head"><span>MODEL</span><span>PROVIDER</span><span>INPUT / 1M</span><span>OUTPUT / 1M</span><span>MONTHLY COST</span><span>PRICING SOURCE</span></div>{rows.map((row) => { const pricing = getModelById(row.modelId); return <div className={`table-row ${row.modelId === currentId ? 'current-row' : ''}`} key={row.modelId}><span><b>{row.modelName}</b>{row.modelId === currentId && <small className="current-label">CURRENT</small>}</span><span>{row.provider}</span><span>{money(pricing?.inputPrice ?? 0)}</span><span>{money(pricing?.outputPrice ?? 0)}</span><strong>{money(row.totalMonthlyCost)}</strong><span><a className="source-link" href={pricing?.sourceUrl} target="_blank" rel="noreferrer">Provider page ↗</a><small className="source-date">Checked {pricing?.lastVerified}</small></span></div> })}</div>
}

export default App
