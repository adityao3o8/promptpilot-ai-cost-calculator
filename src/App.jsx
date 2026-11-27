import { useMemo, useState } from 'react'
import './App.css'

const DEFAULTS = {
  ticketsPerDay: 20000,
  generationsPerTicket: 2,
  inputTokens: 1000,
  outputTokens: 500,
  inputPrice: 2,
  outputPrice: 8,
  monthlyBudget: 5000,
}

const RANGES = {
  ticketsPerDay: { min: 1000, max: 100000, step: 1000 },
  generationsPerTicket: { min: 1, max: 5, step: 1 },
  inputTokens: { min: 100, max: 5000, step: 50 },
  outputTokens: { min: 100, max: 2000, step: 50 },
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function parseNonNegative(raw) {
  const n = Number(raw)
  if (!Number.isFinite(n) || n < 0) return null
  return n
}

function formatNumber(n) {
  return new Intl.NumberFormat('en-US').format(Math.round(n))
}

function formatCurrency(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  }).format(n)
}

function formatCurrencyCompact(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n)
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  onChange,
  formatValue,
}) {
  const handleNumberChange = (e) => {
    const parsed = parseNonNegative(e.target.value)
    if (parsed === null) return
    onChange(clamp(Math.round(parsed), min, max))
  }

  return (
    <div className="field">
      <div className="field-header">
        <label htmlFor={id}>{label}</label>
        <input
          id={`${id}-num`}
          type="number"
          className="num-input"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={handleNumberChange}
          aria-label={`${label} value`}
        />
      </div>
      <input
        id={id}
        type="range"
        className="slider"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="range-labels">
        <span>{formatValue ? formatValue(min) : formatNumber(min)}</span>
        <span>{formatValue ? formatValue(max) : formatNumber(max)}</span>
      </div>
    </div>
  )
}

function PriceField({ id, label, value, onChange, min = 0 }) {
  const handleChange = (e) => {
    const parsed = parseNonNegative(e.target.value)
    if (parsed === null) return
    onChange(parsed)
  }

  return (
    <div className="field price-field">
      <label htmlFor={id}>{label}</label>
      <div className="price-input-wrap">
        <span className="currency-prefix">$</span>
        <input
          id={id}
          type="number"
          className="num-input price-input"
          value={value}
          min={min}
          step="0.01"
          onChange={handleChange}
        />
      </div>
    </div>
  )
}

function ResultCard({ label, value }) {
  return (
    <div className="result-card">
      <span className="result-label">{label}</span>
      <span className="result-value">{value}</span>
    </div>
  )
}

export default function App() {
  const [ticketsPerDay, setTicketsPerDay] = useState(DEFAULTS.ticketsPerDay)
  const [generationsPerTicket, setGenerationsPerTicket] = useState(
    DEFAULTS.generationsPerTicket,
  )
  const [inputTokens, setInputTokens] = useState(DEFAULTS.inputTokens)
  const [outputTokens, setOutputTokens] = useState(DEFAULTS.outputTokens)
  const [inputPrice, setInputPrice] = useState(DEFAULTS.inputPrice)
  const [outputPrice, setOutputPrice] = useState(DEFAULTS.outputPrice)
  const [monthlyBudget, setMonthlyBudget] = useState(DEFAULTS.monthlyBudget)

  const results = useMemo(() => {
    const dailyRequests = ticketsPerDay * generationsPerTicket
    const costPerRequest =
      (inputTokens * inputPrice + outputTokens * outputPrice) / 1_000_000
    const dailyCost = dailyRequests * costPerRequest
    const monthlyCost = dailyCost * 30
    const budget = monthlyBudget > 0 ? monthlyBudget : 0
    const utilisation = budget > 0 ? (monthlyCost / budget) * 100 : 0

    return {
      dailyRequests,
      costPerRequest,
      dailyCost,
      monthlyCost,
      utilisation,
    }
  }, [
    ticketsPerDay,
    generationsPerTicket,
    inputTokens,
    outputTokens,
    inputPrice,
    outputPrice,
    monthlyBudget,
  ])

  const budgetState = useMemo(() => {
    const pct = results.utilisation
    if (pct > 100) {
      return { key: 'exceeded', label: 'Budget exceeded', width: 100 }
    }
    if (pct >= 80) {
      return { key: 'approaching', label: 'Approaching budget', width: pct }
    }
    return {
      key: 'within',
      label: 'Within budget',
      width: Math.min(pct, 100),
    }
  }, [results.utilisation])

  const challengeComplete =
    ticketsPerDay === 20000 &&
    inputPrice === 2 &&
    outputPrice === 8 &&
    results.monthlyCost < 5000

  const handleBudgetChange = (e) => {
    const parsed = parseNonNegative(e.target.value)
    if (parsed === null) return
    if (parsed === 0) {
      setMonthlyBudget(0.01)
      return
    }
    setMonthlyBudget(parsed)
  }

  const reset = () => {
    setTicketsPerDay(DEFAULTS.ticketsPerDay)
    setGenerationsPerTicket(DEFAULTS.generationsPerTicket)
    setInputTokens(DEFAULTS.inputTokens)
    setOutputTokens(DEFAULTS.outputTokens)
    setInputPrice(DEFAULTS.inputPrice)
    setOutputPrice(DEFAULTS.outputPrice)
    setMonthlyBudget(DEFAULTS.monthlyBudget)
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>PromptPilot — AI Cost Calculator</h1>
          <p className="subtitle">
            Estimate AI drafting costs for support ticket workflows. Pricing
            values are illustrative, not actual provider rates.
          </p>
        </div>
        <button type="button" className="reset-btn" onClick={reset}>
          Reset
        </button>
      </header>

      <div className="layout">
        <section className="panel inputs-panel" aria-label="Calculator inputs">
          <h2 className="panel-title">Inputs</h2>

          <SliderField
            id="tickets"
            label="Support tickets per day"
            value={ticketsPerDay}
            {...RANGES.ticketsPerDay}
            onChange={setTicketsPerDay}
          />
          <SliderField
            id="generations"
            label="Draft generations per ticket"
            value={generationsPerTicket}
            {...RANGES.generationsPerTicket}
            onChange={setGenerationsPerTicket}
          />
          <SliderField
            id="input-tokens"
            label="Avg input tokens per generation"
            value={inputTokens}
            {...RANGES.inputTokens}
            onChange={setInputTokens}
          />
          <SliderField
            id="output-tokens"
            label="Avg output tokens per generation"
            value={outputTokens}
            {...RANGES.outputTokens}
            onChange={setOutputTokens}
          />

          <div className="pricing-note">
            Illustrative pricing only — not actual provider rates.
          </div>

          <div className="price-grid">
            <PriceField
              id="input-price"
              label="Input price / 1M tokens"
              value={inputPrice}
              onChange={setInputPrice}
            />
            <PriceField
              id="output-price"
              label="Output price / 1M tokens"
              value={outputPrice}
              onChange={setOutputPrice}
            />
            <div className="field price-field">
              <label htmlFor="budget">Monthly AI budget</label>
              <div className="price-input-wrap">
                <span className="currency-prefix">$</span>
                <input
                  id="budget"
                  type="number"
                  className="num-input price-input"
                  value={monthlyBudget}
                  min="0.01"
                  step="1"
                  onChange={handleBudgetChange}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="panel results-panel" aria-label="Results">
          <h2 className="panel-title">Results</h2>

          <div className="results-grid">
            <ResultCard
              label="Daily AI requests"
              value={formatNumber(results.dailyRequests)}
            />
            <ResultCard
              label="Cost per generation"
              value={formatCurrency(results.costPerRequest)}
            />
            <ResultCard
              label="Estimated daily cost"
              value={formatCurrencyCompact(results.dailyCost)}
            />
            <ResultCard
              label="Estimated monthly cost"
              value={formatCurrencyCompact(results.monthlyCost)}
            />
          </div>

          <div className="budget-block">
            <div className="budget-header">
              <span>Budget utilisation</span>
              <span className={`budget-status budget-status--${budgetState.key}`}>
                {budgetState.label} ({results.utilisation.toFixed(1)}%)
              </span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={Math.round(results.utilisation)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Budget utilisation"
            >
              <div
                className={`progress-fill progress-fill--${budgetState.key}`}
                style={{ width: `${budgetState.width}%` }}
              />
            </div>
          </div>

          <div
            className={`challenge-card ${challengeComplete ? 'challenge-card--done' : ''}`}
          >
            <div className="challenge-header">
              <span className="challenge-badge">Learning challenge</span>
              <span
                className={`challenge-status ${challengeComplete ? 'is-complete' : ''}`}
              >
                {challengeComplete ? 'Completed' : 'Not yet completed'}
              </span>
            </div>
            <p className="challenge-text">
              PromptPilot receives 20,000 tickets every day. Can you keep its
              estimated monthly AI cost below $5,000 without reducing the number
              of tickets served?
            </p>
            <p className="challenge-hint">
              Adjust draft generations or token consumption — leave model pricing
              unchanged at $2 / $8 per million tokens.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
