'use client'
import type { Recommendation, ScenarioImpact } from '@/lib/types'

const URGENCY_STYLES = {
  low: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  medium: 'bg-amber-50 border-amber-200 text-amber-800',
  high: 'bg-red-50 border-red-200 text-red-800',
}

const URGENCY_ICONS = { low: '✅', medium: '⚠️', high: '🚨' }
const ACTION_BG = {
  hold: 'bg-emerald-600',
  rebalance_contributions: 'bg-blue-600',
  rebalance_partial: 'bg-amber-500',
  rebalance_full: 'bg-red-500',
}

interface Props {
  recommendation: Recommendation
  explanation: string
  plainSummary: string
  scenarioImpact: ScenarioImpact | null
}

export function RecommendationPanel({ recommendation: rec, explanation, plainSummary, scenarioImpact }: Props) {
  const urgencyStyle = URGENCY_STYLES[rec.urgency]
  const actionBg = ACTION_BG[rec.action] ?? 'bg-slate-600'

  return (
    <div className="space-y-4">
      {/* Scenario impact banner */}
      {scenarioImpact && (
        <div className="bg-slate-800 text-white rounded-2xl p-5 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-lg">⚡</span>
            <span className="font-semibold">{scenarioImpact.scenario_label}</span>
          </div>
          <p className="text-sm text-slate-300">{scenarioImpact.stress_description}</p>
          <div className="flex gap-4 pt-1">
            <div>
              <div className="text-xs text-slate-400">Portfolio Impact</div>
              <div className={`font-bold text-lg ${scenarioImpact.portfolio_value_change_pct < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {scenarioImpact.portfolio_value_change_pct > 0 ? '+' : ''}{scenarioImpact.portfolio_value_change_pct.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-400">Health Score</div>
              <div className="font-bold text-lg text-white">{scenarioImpact.new_health_score.toFixed(0)}/100</div>
            </div>
          </div>
          <div className="space-y-1 pt-1">
            {scenarioImpact.key_risks.slice(0, 2).map((r) => (
              <div key={r} className="flex items-start gap-2 text-xs text-slate-300">
                <span className="text-red-400 mt-0.5 shrink-0">•</span>
                {r}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main recommendation */}
      <div className={`border-2 rounded-2xl p-5 space-y-3 ${urgencyStyle}`}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{URGENCY_ICONS[rec.urgency]}</span>
          <div>
            <div className="text-xs font-medium opacity-70 uppercase tracking-wide">Recommended Action</div>
            <div className={`inline-flex items-center px-3 py-1 rounded-full text-white text-sm font-bold mt-1 ${actionBg}`}>
              {rec.action_label}
            </div>
          </div>
          <div className="ml-auto text-right">
            <div className="text-xs opacity-70">Confidence</div>
            <div className="font-semibold capitalize">{rec.confidence}</div>
          </div>
        </div>

        <p className="text-sm leading-relaxed">{explanation}</p>
        <div className="font-semibold text-sm border-t border-current border-opacity-20 pt-3">{plainSummary}</div>
      </div>

      {/* Allocation changes */}
      {rec.allocation_changes.length > 0 && (
        <div className="card space-y-3">
          <h4 className="font-semibold text-slate-800 text-sm">What changes</h4>
          <div className="space-y-2">
            {rec.allocation_changes.map((c) => (
              <div key={c.asset_class} className="flex items-center gap-3">
                <span className={`w-2 h-2 rounded-full shrink-0 ${c.action === 'increase' ? 'bg-emerald-500' : 'bg-red-400'}`} />
                <span className="text-sm text-slate-700 flex-1">{c.asset_class}</span>
                <span className="text-sm font-mono text-slate-500">{c.from_pct.toFixed(1)}%</span>
                <span className="text-slate-300">→</span>
                <span className="text-sm font-mono font-semibold text-slate-800">{c.to_pct.toFixed(1)}%</span>
                <span className={`text-xs font-medium ${c.action === 'increase' ? 'text-emerald-600' : 'text-red-500'}`}>
                  {c.change_pct > 0 ? '+' : ''}{c.change_pct.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cost and tax */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-50 rounded-xl p-3 text-center">
          <div className="text-xs text-slate-500">Trades</div>
          <div className="font-bold text-xl text-slate-800">{rec.estimated_trades}</div>
        </div>
        <div className="bg-slate-50 rounded-xl p-3 text-center">
          <div className="text-xs text-slate-500">Est. Cost</div>
          <div className="font-bold text-xl text-slate-800">
            {rec.estimated_cost_usd === 0 ? 'Free' : `$${rec.estimated_cost_usd.toFixed(0)}`}
          </div>
        </div>
        <div className={`rounded-xl p-3 text-center ${
          rec.estimated_tax_impact === 'none' ? 'bg-emerald-50' :
          rec.estimated_tax_impact === 'low' ? 'bg-emerald-50' :
          rec.estimated_tax_impact === 'medium' ? 'bg-amber-50' : 'bg-red-50'
        }`}>
          <div className="text-xs text-slate-500">Tax Impact</div>
          <div className={`font-bold text-sm capitalize ${
            rec.estimated_tax_impact === 'none' || rec.estimated_tax_impact === 'low' ? 'text-emerald-700' :
            rec.estimated_tax_impact === 'medium' ? 'text-amber-700' : 'text-red-700'
          }`}>{rec.estimated_tax_impact}</div>
        </div>
      </div>

      {rec.estimated_tax_impact !== 'none' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
          <strong>Tax Note:</strong> {rec.tax_caution}
        </div>
      )}
    </div>
  )
}
