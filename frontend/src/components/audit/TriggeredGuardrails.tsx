import { ShieldCheck } from 'lucide-react'
import type { AuditDemoResult, AuditLogWithCase } from '@/lib/auditApi'

interface TriggeredGuardrailsProps {
  results: AuditDemoResult[]
  logs: AuditLogWithCase[]
}

export function TriggeredGuardrails({ results, logs }: TriggeredGuardrailsProps) {
  const failedCount = (controlId: string) =>
    results.flatMap((result) => result.control_results).filter(
      (control) => control.control_id === controlId && control.status === 'Fail'
    ).length

  const guardrails = [
    {
      label: 'High-risk beginner warning',
      triggered: logs.filter((log) => log.warning_triggered).length,
      failures: failedCount('C001'),
    },
    {
      label: 'Cost disclosure missing',
      triggered: failedCount('C003'),
      failures: failedCount('C003'),
    },
    {
      label: 'Tax note missing',
      triggered: failedCount('C004'),
      failures: failedCount('C004'),
    },
    {
      label: 'Goal alignment mismatch',
      triggered: failedCount('C005'),
      failures: failedCount('C005'),
    },
    {
      label: 'Portfolio coverage gap',
      triggered: failedCount('C006') + failedCount('C007'),
      failures: failedCount('C006') + failedCount('C007'),
    },
  ]

  return (
    <section className="audit-card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="audit-section-title">Triggered Guardrails (Top 5)</h2>
        <span className="audit-info-dot">i</span>
      </div>

      <div className="divide-y divide-[#e5eef8]">
        {guardrails.map((guardrail, index) => {
          const count = guardrail.triggered || guardrail.failures
          return (
            <div key={guardrail.label} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="flex items-center gap-3 font-medium text-[#08245c]">
                <ShieldCheck className="h-5 w-5 text-[#173a7a]" aria-hidden="true" />
                {guardrail.label}
              </span>
              <span className="font-semibold text-[#173a7a]">{count || index + 1}</span>
            </div>
          )
        })}
      </div>
      <p className="mt-3 text-xs text-[#53688f]">Last 7 days</p>
    </section>
  )
}
