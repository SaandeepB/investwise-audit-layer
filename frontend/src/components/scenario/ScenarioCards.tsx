'use client'
import type { ScenarioType } from '@/lib/types'

const SCENARIOS = [
  {
    id: 'market_crash' as ScenarioType,
    icon: '📉',
    title: 'Market Drops 20%',
    desc: 'A broad market correction hits equity positions. What happens to my portfolio?',
    tag: 'Market Risk',
    tagColor: 'bg-red-100 text-red-700',
  },
  {
    id: 'high_inflation' as ScenarioType,
    icon: '🔥',
    title: 'Inflation Stays High',
    desc: 'Persistent inflation erodes bonds and cash returns. Am I protected?',
    tag: 'Economic',
    tagColor: 'bg-orange-100 text-orange-700',
  },
  {
    id: 'cash_withdrawal' as ScenarioType,
    icon: '💸',
    title: 'Need 20% Cash Next Year',
    desc: 'I may need to withdraw a fifth of my portfolio within 12 months.',
    tag: 'Life Event',
    tagColor: 'bg-blue-100 text-blue-700',
  },
  {
    id: 'risk_change' as ScenarioType,
    icon: '😰',
    title: "I'm More Cautious Now",
    desc: "My risk comfort has changed. Show me a safer allocation path.",
    tag: 'Preference',
    tagColor: 'bg-purple-100 text-purple-700',
  },
]

interface Props {
  active: ScenarioType | null
  onSelect: (s: ScenarioType | null) => void
}

export function ScenarioCards({ active, onSelect }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-slate-800">What-If Scenarios</h3>
        <p className="text-sm text-slate-500 mt-0.5">Pick a situation and see how your portfolio responds — with a clear action plan.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(active === s.id ? null : s.id)}
            className={`p-4 rounded-xl border-2 text-left transition-all group ${
              active === s.id
                ? 'border-emerald-500 bg-emerald-50 shadow-sm'
                : 'border-slate-200 hover:border-slate-300 bg-white'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-2xl">{s.icon}</span>
              <span className={`badge ${s.tagColor} shrink-0`}>{s.tag}</span>
            </div>
            <div className="mt-2 font-semibold text-slate-800 text-sm">{s.title}</div>
            <div className="mt-1 text-xs text-slate-500 leading-relaxed">{s.desc}</div>
            {active === s.id && (
              <div className="mt-2 text-xs text-emerald-600 font-medium">Selected — see impact below</div>
            )}
          </button>
        ))}
      </div>
      {active && (
        <button
          onClick={() => onSelect(null)}
          className="text-sm text-slate-500 hover:text-slate-700 underline"
        >
          Clear scenario
        </button>
      )}
    </div>
  )
}
