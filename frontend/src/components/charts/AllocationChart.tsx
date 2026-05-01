'use client'
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import type { AllocationBreakdown } from '@/lib/types'

const COLORS: Record<string, string> = {
  'US Stocks':    '#10b981',
  'Intl Stocks':  '#3b82f6',
  'Bonds':        '#8b5cf6',
  'Cash':         '#f59e0b',
  'Real Estate':  '#ec4899',
  'Commodities':  '#6b7280',
}

function allocationToData(alloc: AllocationBreakdown) {
  return [
    { name: 'US Stocks',   value: alloc.us_equity },
    { name: 'Intl Stocks', value: alloc.intl_equity },
    { name: 'Bonds',       value: alloc.bond },
    { name: 'Cash',        value: alloc.cash },
    { name: 'Real Estate', value: alloc.real_estate },
    { name: 'Commodities', value: alloc.commodity },
  ].filter(d => d.value > 0.5)
}

interface Props {
  current: AllocationBreakdown
  target?: AllocationBreakdown
  label?: string
  size?: 'sm' | 'md'
}

export function AllocationDonut({ current, label = 'Current', size = 'md' }: Props) {
  const data = allocationToData(current)
  const h = size === 'sm' ? 180 : 240

  return (
    <div>
      {label && <div className="text-xs font-medium text-slate-500 mb-1 text-center uppercase tracking-wide">{label}</div>}
      <ResponsiveContainer width="100%" height={h}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={size === 'sm' ? 45 : 60}
            outerRadius={size === 'sm' ? 70 : 95}
            paddingAngle={2}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={COLORS[entry.name] ?? '#94a3b8'} />
            ))}
          </Pie>
          <Tooltip
            formatter={(v: number) => [`${v.toFixed(1)}%`, '']}
            contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
          />
          <Legend
            iconType="circle"
            iconSize={8}
            formatter={(v) => <span className="text-xs text-slate-600">{v}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}

export function AllocationBars({ current, target }: { current: AllocationBreakdown; target: AllocationBreakdown }) {
  const pairs = [
    { label: 'US Stocks',   cur: current.us_equity,   tgt: target.us_equity,   color: COLORS['US Stocks'] },
    { label: 'Intl Stocks', cur: current.intl_equity, tgt: target.intl_equity, color: COLORS['Intl Stocks'] },
    { label: 'Bonds',       cur: current.bond,        tgt: target.bond,        color: COLORS['Bonds'] },
    { label: 'Cash',        cur: current.cash,        tgt: target.cash,        color: COLORS['Cash'] },
    { label: 'Real Estate', cur: current.real_estate, tgt: target.real_estate, color: COLORS['Real Estate'] },
  ]

  return (
    <div className="space-y-3">
      {pairs.map(({ label, cur, tgt, color }) => {
        const drift = cur - tgt
        return (
          <div key={label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-600 font-medium">{label}</span>
              <span className={`font-semibold ${Math.abs(drift) > 5 ? 'text-amber-600' : 'text-slate-500'}`}>
                {cur.toFixed(1)}% {Math.abs(drift) > 1 && <span className="text-xs">({drift > 0 ? '+' : ''}{drift.toFixed(1)}%)</span>}
              </span>
            </div>
            <div className="relative h-5 bg-slate-100 rounded-full overflow-hidden">
              {/* Target marker */}
              <div
                className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10"
                style={{ left: `${Math.min(tgt, 98)}%` }}
              />
              {/* Current bar */}
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(cur, 100)}%`, backgroundColor: color, opacity: 0.85 }}
              />
            </div>
            <div className="text-right text-xs text-slate-400">Target: {tgt.toFixed(1)}%</div>
          </div>
        )
      })}
    </div>
  )
}
