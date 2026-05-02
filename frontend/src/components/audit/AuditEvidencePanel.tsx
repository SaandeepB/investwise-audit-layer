import { AlertTriangle, ArrowRight, CheckCircle2, Eye, Info, XCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import type { AuditLogWithCase } from '@/lib/auditApi'

interface AuditEvidencePanelProps {
  log: AuditLogWithCase | null
  mode?: 'detail' | 'activity' | 'evidence'
}

function FieldRow({ label, value }: { label: string; value: ReactNode }) {
  const displayValue = value === null || value === undefined || value === '' ? '-' : value

  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 py-2 last:border-b-0">
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="max-w-[60%] text-right text-sm font-medium text-slate-800">{displayValue}</dd>
    </div>
  )
}

function BooleanEvidence({
  label,
  value,
  trueLabel = 'Logged',
  falseLabel = 'Missing',
}: {
  label: string
  value: boolean
  trueLabel?: string
  falseLabel?: string
}) {
  const Icon = value ? CheckCircle2 : XCircle
  return (
    <div className={`flex items-center justify-between rounded-md px-3 py-2 ${value ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
      <span className="text-sm font-medium">{label}</span>
      <span className="flex items-center gap-1 text-xs font-semibold">
        <Icon className="h-4 w-4" aria-hidden="true" />
        {value ? trueLabel : falseLabel}
      </span>
    </div>
  )
}

function formatDate(value: string | null | undefined) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

function marketContextLogged(log: AuditLogWithCase) {
  return Boolean(log.market_state && log.equity_signal && log.data_source)
}

function disclosureCount(log: AuditLogWithCase) {
  return [log.explanation_shown, log.cost_shown, log.tax_note_shown, log.goal_alignment_shown].filter(Boolean).length
}

export function AuditEvidencePanel({ log, mode = 'detail' }: AuditEvidencePanelProps) {
  if (!log) {
    return (
      <section className="audit-card p-5">
        <h2 className="audit-section-title">Audit Evidence</h2>
        <p className="mt-2 text-sm text-[#53688f]">Select a recommendation review to inspect its evidence.</p>
      </section>
    )
  }

  if (mode === 'activity') {
    const activities = [
      {
        icon: CheckCircle2,
        tone: 'bg-[#078989] text-white',
        title: `Scenario explanation shown for ${log.user_id ?? 'user'}`,
        detail: log.selected_scenario ?? 'Selected scenario logged',
        time: '10:21 AM',
      },
      {
        icon: log.cost_shown ? CheckCircle2 : AlertTriangle,
        tone: log.cost_shown ? 'bg-[#078989] text-white' : 'bg-[#f59e0b] text-white',
        title: log.cost_shown ? `Cost disclosure logged for ${log.user_id ?? 'user'}` : `Cost disclosure missing for ${log.user_id ?? 'user'}`,
        detail: log.cost_shown ? 'Estimated fee and trading cost shown' : 'Advisory fee and trading cost not shown',
        time: '10:15 AM',
      },
      {
        icon: log.tax_note_shown ? CheckCircle2 : AlertTriangle,
        tone: log.tax_note_shown ? 'bg-[#078989] text-white' : 'bg-[#f59e0b] text-white',
        title: log.tax_note_shown ? `Tax note logged for ${log.user_id ?? 'user'}` : `Tax note missing for ${log.user_id ?? 'user'}`,
        detail: log.tax_note_shown ? 'Tax impact note included' : 'Tax impact note not included',
        time: '10:12 AM',
      },
      {
        icon: Info,
        tone: 'bg-[#0575e6] text-white',
        title: `Disclosure displayed for ${log.user_id ?? 'user'}`,
        detail: `${disclosureCount(log)} required disclosures shown`,
        time: '9:58 AM',
      },
    ]

    return (
      <section className="audit-card p-4">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="audit-section-title">Recent Audit Activity</h2>
          <span className="audit-info-dot">i</span>
        </div>
        <div className="divide-y divide-[#e5eef8]">
          {activities.map((activity) => {
            const Icon = activity.icon
            return (
              <div key={activity.title} className="flex items-start gap-3 py-3">
                <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full ${activity.tone}`}>
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#173a7a]">{activity.title}</p>
                  <p className="mt-0.5 text-xs text-[#53688f]">{activity.detail}</p>
                </div>
                <span className="whitespace-nowrap text-xs text-[#53688f]">{activity.time}</span>
              </div>
            )
          })}
        </div>
        <button className="mt-3 flex w-full items-center justify-end gap-2 text-sm font-bold text-[#0575e6]">
          View all activity
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </section>
    )
  }

  if (mode === 'evidence') {
    return (
      <section className="audit-card overflow-hidden">
        <div className="flex items-center gap-2 border-b border-[#e5eef8] px-4 py-3">
          <h2 className="audit-section-title">Audit Evidence</h2>
          <span className="text-xs font-semibold text-[#173a7a]">(Data is logged for every recommendation event)</span>
          <span className="audit-info-dot">i</span>
        </div>
        <div className="overflow-x-auto p-2">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="text-left font-bold text-[#173a7a]">
                <th className="px-4 py-3">Timestamp (ET)</th>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Selected Scenario</th>
                <th className="px-4 py-3">Goal</th>
                <th className="px-4 py-3">Recommendation ID</th>
                <th className="px-4 py-3">Warnings Logged</th>
                <th className="px-4 py-3">Disclosures Logged</th>
                <th className="px-4 py-3">Inputs Logged</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-[#e5eef8] text-[#173a7a]">
                <td className="whitespace-nowrap px-4 py-4">{formatDate(log.timestamp)}</td>
                <td className="whitespace-nowrap px-4 py-4">{log.session_id}</td>
                <td className="whitespace-nowrap px-4 py-4">{log.user_id ?? '-'}</td>
                <td className="whitespace-nowrap px-4 py-4">{log.selected_scenario ?? '-'}</td>
                <td className="whitespace-nowrap px-4 py-4">{log.goal ?? '-'}</td>
                <td className="whitespace-nowrap px-4 py-4">{log.recommendation_id ?? '-'}</td>
                <td className="whitespace-nowrap px-4 py-4 text-center">{log.warning_triggered ? 1 : 0}</td>
                <td className="whitespace-nowrap px-4 py-4 text-center">{disclosureCount(log)}</td>
                <td className="whitespace-nowrap px-4 py-4">{marketContextLogged(log) ? 'Yes' : 'Partial'}</td>
                <td className="whitespace-nowrap px-4 py-4">
                  <button className="inline-flex items-center gap-2 rounded-md border border-[#069c9c] px-3 py-2 font-bold text-[#078989]">
                    <Eye className="h-4 w-4" aria-hidden="true" />
                    View Evidence
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    )
  }

  return (
    <section className="audit-card p-5">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Audit Evidence Panel</h2>
          <p className="mt-1 text-sm text-slate-500">{log.label ?? 'Selected recommendation review'}</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          {log.control_status}
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Identifiers</h3>
          <dl className="mt-2 rounded-lg border border-slate-200 px-4">
            <FieldRow label="Audit ID" value={log.audit_id} />
            <FieldRow label="Session ID" value={log.session_id} />
            <FieldRow label="Recommendation ID" value={log.recommendation_id} />
            <FieldRow label="Logic Version" value={log.logic_version} />
          </dl>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-slate-900">Inputs Logged</h3>
          <dl className="mt-2 rounded-lg border border-slate-200 px-4">
            <FieldRow label="User ID" value={log.user_id} />
            <FieldRow label="Investor Type" value={log.investor_type} />
            <FieldRow label="Goal" value={log.goal} />
            <FieldRow label="Risk Score" value={log.risk_score} />
            <FieldRow label="Monthly Investment" value={log.monthly_investment} />
          </dl>
        </div>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Scenario Selected</h3>
          <div className="mt-2 rounded-lg border border-slate-200 p-4 text-sm font-medium text-slate-800">
            {log.selected_scenario ?? '-'}
          </div>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Market Context Logged</h3>
          <dl className="mt-2 rounded-lg border border-slate-200 px-4">
            <FieldRow label="Market State" value={log.market_state} />
            <FieldRow label="Equity Signal" value={log.equity_signal} />
            <FieldRow label="Data Source" value={log.data_source} />
          </dl>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Disclosures Logged</h3>
          <div className="mt-2 space-y-2">
            <BooleanEvidence label="Explanation" value={log.explanation_shown} />
            <BooleanEvidence label="Cost" value={log.cost_shown} />
            <BooleanEvidence label="Tax Note" value={log.tax_note_shown} />
            <BooleanEvidence label="Goal Alignment" value={log.goal_alignment_shown} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <BooleanEvidence label="Market Context" value={marketContextLogged(log)} />
        <BooleanEvidence label="Warning Triggered" value={log.warning_triggered} trueLabel="Yes" falseLabel="No" />
        <BooleanEvidence label="Advisor Referral Shown" value={log.advisor_referral_shown} trueLabel="Yes" falseLabel="No" />
      </div>
    </section>
  )
}
