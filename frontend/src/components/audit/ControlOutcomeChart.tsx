import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AuditDemoResult, AuditStatus } from '@/lib/auditApi'

interface ControlOutcomeChartProps {
  results: AuditDemoResult[]
  variant?: 'outcome' | 'scenario'
}

const STATUS_COLORS: Record<AuditStatus, string> = {
  Pass: '#078989',
  'Review Needed': '#f59e0b',
  Fail: '#dc2626',
}

function shortScenario(value: string | null | undefined) {
  if (!value) return 'Unspecified'
  if (value.toLowerCase().includes('drop')) return 'Market Drop 20%'
  if (value.toLowerCase().includes('inflation')) return 'High Inflation'
  if (value.toLowerCase().includes('withdraw')) return 'Need 20% Withdrawal'
  return value.length > 22 ? `${value.slice(0, 21)}...` : value
}

export function ControlOutcomeChart({ results, variant = 'outcome' }: ControlOutcomeChartProps) {
  const controls = results.flatMap((result) => result.control_results)
  const outcomeData = (['Pass', 'Review Needed', 'Fail'] as AuditStatus[]).map((status) => ({
    status,
    count: controls.filter((control) => control.status === status).length,
  }))
  const totalControls = controls.length

  if (variant === 'scenario') {
    const scenarioCounts = results.reduce<Record<string, number>>((counts, result) => {
      const label = shortScenario(result.audit_log?.selected_scenario)
      counts[label] = (counts[label] ?? 0) + 1
      return counts
    }, {})
    const scenarioData = Object.entries(scenarioCounts).map(([scenario, count]) => ({ scenario, count }))

    return (
      <section className="audit-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="audit-section-title">Scenario Usage by Type</h2>
          <span className="audit-info-dot">i</span>
        </div>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scenarioData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
              <CartesianGrid stroke="#dfe9f5" vertical={false} />
              <XAxis
                dataKey="scenario"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#53688f', fontSize: 11 }}
                interval={0}
              />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: '#53688f', fontSize: 11 }} />
              <Tooltip cursor={{ fill: '#eef7fb' }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} fill="#079c9c" barSize={42} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-xs text-[#53688f]">Last 7 days</p>
      </section>
    )
  }

  return (
    <section className="audit-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="audit-section-title">Control Outcome</h2>
        <span className="audit-info-dot">i</span>
      </div>
      <div className="grid min-h-56 items-center gap-3 sm:grid-cols-[1fr_0.9fr]">
        <div className="relative h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={outcomeData}
                dataKey="count"
                nameKey="status"
                innerRadius="64%"
                outerRadius="92%"
                paddingAngle={1}
                stroke="none"
              >
                {outcomeData.map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="text-2xl font-bold text-[#08245c]">{totalControls}</div>
              <div className="text-sm text-[#53688f]">Total</div>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {outcomeData.map((item) => {
            const pct = totalControls ? ((item.count / totalControls) * 100).toFixed(1) : '0.0'
            const label = item.status === 'Review Needed' ? 'Warning' : item.status === 'Fail' ? 'Failed' : 'Pass'
            return (
              <div key={item.status} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-3 font-medium text-[#08245c]">
                  <span className="h-3 w-3 rounded-full" style={{ background: STATUS_COLORS[item.status] }} />
                  {label}
                </span>
                <span className="text-[#53688f]">{item.count} ({pct}%)</span>
              </div>
            )
          })}
        </div>
      </div>
      <p className="mt-2 text-xs text-[#53688f]">Last 7 days</p>
    </section>
  )
}
