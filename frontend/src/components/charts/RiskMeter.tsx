'use client'

const RISK_COLORS = ['#22c55e', '#84cc16', '#f59e0b', '#f97316', '#ef4444']
const RISK_LABELS = ['Very\nConservative', 'Conservative', 'Moderate', 'Aggressive', 'Very\nAggressive']
const RISK_DESCS = [
  'Prioritizes capital safety over growth',
  'Stable with modest growth potential',
  'Balanced growth and stability',
  'Growth-focused with higher volatility',
  'Maximum growth, highest volatility',
]

interface Props {
  level: number  // 1–5
  label: string
  targetLevel?: number
}

export function RiskMeter({ level, label, targetLevel }: Props) {
  const idx = level - 1
  const color = RISK_COLORS[idx] ?? '#94a3b8'

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">Risk Level</div>
      <div className="flex gap-1.5">
        {RISK_COLORS.map((c, i) => (
          <div key={i} className="flex-1 relative">
            <div
              className={`h-3 rounded-sm transition-all ${i === idx ? 'scale-y-150' : 'opacity-40'}`}
              style={{ backgroundColor: c }}
            />
            {targetLevel && i === targetLevel - 1 && i !== idx && (
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-slate-400" />
            )}
          </div>
        ))}
      </div>
      <div className="flex justify-between text-xs text-slate-400">
        <span>Safe</span>
        <span>Aggressive</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
        <span className="font-semibold text-slate-800">{label}</span>
      </div>
      <p className="text-xs text-slate-500">{RISK_DESCS[idx]}</p>
    </div>
  )
}
