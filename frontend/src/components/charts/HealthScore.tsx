'use client'

interface Props {
  score: number
  breakdown: Record<string, number>
  compact?: boolean
}

function scoreColor(score: number) {
  if (score >= 75) return { ring: 'text-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700', label: 'Healthy' }
  if (score >= 50) return { ring: 'text-amber-500', bg: 'bg-amber-50', text: 'text-amber-700', label: 'Fair' }
  return { ring: 'text-red-500', bg: 'bg-red-50', text: 'text-red-700', label: 'Needs Attention' }
}

export function HealthScore({ score, breakdown, compact = false }: Props) {
  const { ring, bg, text, label } = scoreColor(score)
  const circumference = 2 * Math.PI * 45
  const strokeDash = (score / 100) * circumference

  return (
    <div className={`${bg} rounded-2xl p-5 space-y-4`}>
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wide">Portfolio Health</div>
          <div className={`text-xs font-semibold mt-0.5 ${text}`}>{label}</div>
        </div>
        <div className="relative w-20 h-20">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r="45" fill="none" stroke="#e2e8f0" strokeWidth="8" />
            <circle
              cx="50" cy="50" r="45"
              fill="none"
              stroke="currentColor"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${strokeDash} ${circumference}`}
              className={ring}
              style={{ transition: 'stroke-dasharray 1s ease' }}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className={`text-xl font-bold ${ring}`}>{Math.round(score)}</span>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="space-y-2">
          {Object.entries(breakdown).map(([key, val]) => (
            <div key={key} className="space-y-0.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">{key}</span>
                <span className="font-medium text-slate-700">{val.toFixed(0)}</span>
              </div>
              <div className="h-1.5 bg-white rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all duration-700"
                  style={{ width: `${val}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
