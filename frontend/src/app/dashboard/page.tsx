'use client'
import { useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import type { AnalysisResponse, ScenarioType, DemoPortfolioMeta } from '@/lib/types'
import { analyzeDemo, fetchDemoPortfolios } from '@/lib/api'
import { HealthScore } from '@/components/charts/HealthScore'
import { RiskMeter } from '@/components/charts/RiskMeter'
import { AllocationDonut, AllocationBars } from '@/components/charts/AllocationChart'
import { ScenarioCards } from '@/components/scenario/ScenarioCards'
import { RecommendationPanel } from '@/components/recommendation/RecommendationPanel'
import { TransparencyPanel } from '@/components/recommendation/TransparencyPanel'

function fmt(n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

export default function DashboardPage() {
  const params = useSearchParams()
  const demoId = params.get('demo') ?? 'balanced_retirement'

  const [portfolios, setPortfolios] = useState<DemoPortfolioMeta[]>([])
  const [activeDemo, setActiveDemo] = useState(demoId)
  const [scenario, setScenario] = useState<ScenarioType | null>(null)
  const [result, setResult] = useState<AnalysisResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [demoMeta, setDemoMeta] = useState<DemoPortfolioMeta | null>(null)

  useEffect(() => {
    fetchDemoPortfolios()
      .then((data) => {
        setPortfolios(data)
        setDemoMeta(data.find((d) => d.id === activeDemo) ?? data[0])
      })
      .catch(() => setError('Could not reach the API. Make sure the backend is running on port 8000.'))
  }, [activeDemo])

  const runAnalysis = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await analyzeDemo(activeDemo, scenario ?? undefined)
      setResult(data)
    } catch {
      setError('Analysis failed. Make sure the backend is running: cd backend && uvicorn main:app')
    } finally {
      setLoading(false)
    }
  }, [activeDemo, scenario])

  useEffect(() => {
    runAnalysis()
  }, [runAnalysis])

  const switchDemo = (id: string) => {
    setActiveDemo(id)
    setScenario(null)
    setResult(null)
    setDemoMeta(portfolios.find((p) => p.id === id) ?? null)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Portfolio Dashboard</h1>
          {demoMeta && (
            <p className="text-slate-500 text-sm mt-1">
              Demo: <strong>{demoMeta.name}</strong> · {demoMeta.horizon_years}-year horizon ·{' '}
              <span className="capitalize">{demoMeta.risk_profile.replace('_', ' ')}</span>
            </p>
          )}
        </div>
        {/* Persona switcher */}
        <div className="flex gap-2 flex-wrap">
          {portfolios.map((p) => (
            <button
              key={p.id}
              onClick={() => switchDemo(p.id)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-all ${
                activeDemo === p.id
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {p.name.split('(')[0].trim()}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          <strong>Connection error:</strong> {error}
        </div>
      )}

      {loading && !result && (
        <div className="flex items-center justify-center py-20 gap-3 text-slate-500">
          <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <span>Running multi-agent analysis…</span>
        </div>
      )}

      {result && (
        <>
          {/* Top stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="card text-center">
              <div className="text-xs text-slate-500 uppercase tracking-wide">Portfolio Value</div>
              <div className="text-2xl font-bold text-slate-800 mt-1">
                {fmt(portfolios.find((p) => p.id === activeDemo)?.total_value ?? 0)}
              </div>
            </div>
            <div className="card text-center">
              <div className="text-xs text-slate-500 uppercase tracking-wide">Unrealized Gain</div>
              <div className={`text-2xl font-bold mt-1 ${result.metrics.unrealized_gain_pct >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                {result.metrics.unrealized_gain_pct >= 0 ? '+' : ''}{result.metrics.unrealized_gain_pct.toFixed(1)}%
              </div>
            </div>
            <div className="card text-center">
              <div className="text-xs text-slate-500 uppercase tracking-wide">Drift from Target</div>
              <div className={`text-2xl font-bold mt-1 ${result.metrics.drift_score > 10 ? 'text-red-500' : result.metrics.drift_score > 5 ? 'text-amber-500' : 'text-emerald-600'}`}>
                {result.metrics.drift_score.toFixed(1)}%
              </div>
            </div>
            <div className="card text-center">
              <div className="text-xs text-slate-500 uppercase tracking-wide">Top Holding</div>
              <div className={`text-2xl font-bold mt-1 ${result.metrics.top_holding_weight > 35 ? 'text-amber-500' : 'text-slate-800'}`}>
                {result.metrics.top_holding_weight.toFixed(1)}%
              </div>
            </div>
          </div>

          {/* Main 3-column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Health + Risk */}
            <div className="space-y-4">
              <HealthScore
                score={result.metrics.health_score}
                breakdown={result.metrics.health_breakdown}
              />
              <div className="card">
                <RiskMeter
                  level={result.metrics.risk_level}
                  label={result.metrics.risk_label}
                />
              </div>
            </div>

            {/* Middle: Allocation */}
            <div className="space-y-4">
              <div className="card">
                <div className="text-sm font-semibold text-slate-700 mb-4">Asset Allocation</div>
                <div className="grid grid-cols-2 gap-2">
                  <AllocationDonut current={result.metrics.current_allocation} label="Current" size="sm" />
                  <AllocationDonut current={result.metrics.target_allocation} label="Target" size="sm" />
                </div>
              </div>
              <div className="card">
                <div className="text-sm font-semibold text-slate-700 mb-4">Drift from Target</div>
                <AllocationBars
                  current={result.metrics.current_allocation}
                  target={result.metrics.target_allocation}
                />
              </div>
            </div>

            {/* Right: Recommendation */}
            <div className="space-y-4">
              <div className="card">
                <RecommendationPanel
                  recommendation={result.recommendation}
                  explanation={result.explanation}
                  plainSummary={result.plain_summary}
                  scenarioImpact={result.scenario_impact}
                />
              </div>
            </div>
          </div>

          {/* Scenarios */}
          <div className="card">
            <ScenarioCards
              active={scenario}
              onSelect={(s) => {
                setScenario(s)
              }}
            />
          </div>

          {/* After scenario selection — show before/after */}
          {result.scenario_impact && (
            <div className="card space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-lg">📊</span>
                <h3 className="font-semibold text-slate-800">Before vs After: {result.scenario_impact.scenario_label}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <AllocationDonut current={result.metrics.current_allocation} label="Before Scenario" size="sm" />
                </div>
                <div>
                  <AllocationDonut current={result.scenario_impact.shocked_allocation} label="After Scenario" size="sm" />
                </div>
              </div>
              <div className="space-y-2">
                {result.scenario_impact.key_risks.map((r) => (
                  <div key={r} className="flex items-start gap-2 text-sm text-slate-600">
                    <span className="text-amber-500 mt-0.5 shrink-0">⚠</span>
                    {r}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transparency */}
          <TransparencyPanel data={result} />

          {/* Agent trace */}
          <details className="bg-slate-800 rounded-2xl p-5 text-sm text-slate-400">
            <summary className="cursor-pointer font-medium text-slate-300 flex items-center gap-2">
              <span>🤖</span> Multi-Agent Pipeline Trace (Demo)
            </summary>
            <div className="mt-4 space-y-2 font-mono text-xs">
              {[
                ['Profile Agent', 'Validated user profile and normalised target allocation'],
                ['Portfolio Agent', `Health score: ${result.metrics.health_score.toFixed(0)}/100 · Drift: ${result.metrics.drift_score.toFixed(1)}% · Risk level: ${result.metrics.risk_level}/5`],
                ['Scenario Agent', result.scenario_impact ? `Applied "${result.scenario_impact.scenario_label}" → ${result.scenario_impact.portfolio_value_change_pct > 0 ? '+' : ''}${result.scenario_impact.portfolio_value_change_pct.toFixed(1)}% impact` : 'No scenario selected'],
                ['Rebalance Agent', `Action: ${result.recommendation.action_label} · Trades: ${result.recommendation.estimated_trades} · Tax: ${result.recommendation.estimated_tax_impact}`],
                ['Explanation Agent', 'Generated plain-English explanation and transparency panel'],
                ['Validator', 'Output validated ✓'],
              ].map(([agent, msg]) => (
                <div key={agent} className="flex gap-3">
                  <span className="text-emerald-400 shrink-0">[{agent}]</span>
                  <span>{msg}</span>
                </div>
              ))}
            </div>
          </details>
        </>
      )}
    </div>
  )
}
