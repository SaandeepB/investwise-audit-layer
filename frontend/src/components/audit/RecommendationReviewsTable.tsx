import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react'
import type { AuditLogWithCase, AuditStatus } from '@/lib/auditApi'

interface RecommendationReviewsTableProps {
  logs: AuditLogWithCase[]
  selectedAuditId: string | null
  onSelect: (log: AuditLogWithCase) => void
}

const STATUS_CLASSES: Record<AuditStatus, string> = {
  Pass: 'bg-[#dff8e8] text-[#087a55]',
  'Review Needed': 'bg-[#fff0d9] text-[#b56b00]',
  Fail: 'bg-[#ffe2e2] text-[#d12f2f]',
}

function statusBadge(status: AuditStatus) {
  return (
    <span className={`inline-flex rounded-md px-2.5 py-1 text-xs font-bold ${STATUS_CLASSES[status]}`}>
      {status === 'Fail' ? 'Failed' : status}
    </span>
  )
}

function yesNo(value: boolean) {
  const Icon = value ? CheckCircle2 : XCircle
  return (
    <span className={`inline-flex items-center gap-1 rounded-full text-xs font-bold ${value ? 'text-[#078989]' : 'text-[#dc2626]'}`}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{value ? 'Yes' : 'No'}</span>
    </span>
  )
}

function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function RecommendationReviewsTable({ logs, selectedAuditId, onSelect }: RecommendationReviewsTableProps) {
  return (
    <section className="audit-card overflow-hidden">
      <div className="flex items-center gap-2 border-b border-[#e5eef8] px-4 py-3">
        <h2 className="audit-section-title">Recent Recommendation Reviews</h2>
        <span className="audit-info-dot">i</span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-[#e5eef8] text-xs">
          <thead className="bg-[#f8fbff]">
            <tr className="text-left font-bold text-[#173a7a]">
              <th className="px-4 py-3">User ID</th>
              <th className="px-4 py-3">Investor Type</th>
              <th className="px-4 py-3">Scenario</th>
              <th className="px-4 py-3">Goal</th>
              <th className="px-4 py-3">Risk</th>
              <th className="px-4 py-3">Rebalance Summary</th>
              <th className="px-4 py-3">Cost Shown</th>
              <th className="px-4 py-3">Tax Note</th>
              <th className="px-4 py-3">Goal Align.</th>
              <th className="px-4 py-3">Control Status</th>
              <th className="px-4 py-3">Reviewed At</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf3fa] bg-white">
            {logs.map((log) => {
              const selected = selectedAuditId === log.audit_id
              return (
                <tr
                  key={log.audit_id}
                  role="button"
                  tabIndex={0}
                  onClick={() => onSelect(log)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') onSelect(log)
                  }}
                  className={`cursor-pointer transition-colors hover:bg-[#eefafa] ${selected ? 'bg-[#eefafa]' : ''}`}
                >
                  <td className="whitespace-nowrap px-4 py-3 font-bold text-[#173a7a]">{log.user_id ?? '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[#173a7a]">{log.investor_type ?? '-'}</td>
                  <td className="min-w-36 px-4 py-3 text-[#0575e6]">{log.selected_scenario ?? '-'}</td>
                  <td className="min-w-28 px-4 py-3 text-[#173a7a]">{log.goal ?? '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#173a7a]">{log.risk_score ?? '-'}</td>
                  <td className="min-w-56 px-4 py-3 text-[#173a7a]">{log.rebalance_summary ?? '-'}</td>
                  <td className="whitespace-nowrap px-4 py-3">{yesNo(log.cost_shown)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{yesNo(log.tax_note_shown)}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={log.goal_alignment_shown ? 'text-[#087a55]' : 'text-[#b56b00]'}>
                      {log.goal_alignment_shown ? 'Aligned' : 'Mismatch'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">{statusBadge(log.control_status)}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[#53688f]">{formatDate(log.timestamp)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-[#e5eef8] px-4 py-3 text-xs text-[#53688f]">
        <span>Showing 1-{logs.length} of {logs.length}</span>
        <button className="flex items-center gap-2 font-bold text-[#0575e6]">
          View all reviews
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
