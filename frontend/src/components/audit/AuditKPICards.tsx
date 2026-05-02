import { CheckCircle2, ClipboardList, FileText, ShieldCheck, TrendingUp, UserCheck } from 'lucide-react'
import type { AuditDemoResult, AuditLogWithCase } from '@/lib/auditApi'

interface AuditKPICardsProps {
  results: AuditDemoResult[]
  logs: AuditLogWithCase[]
}

export function AuditKPICards({ results, logs }: AuditKPICardsProps) {
  const controls = results.flatMap((result) => result.control_results)
  const passRate = controls.length
    ? Math.round((controls.filter((control) => control.status === 'Pass').length / controls.length) * 100)
    : 0
  const disclosuresLogged = logs.reduce(
    (sum, log) =>
      sum +
      [log.explanation_shown, log.cost_shown, log.tax_note_shown, log.goal_alignment_shown].filter(Boolean).length,
    0
  )
  const goalAligned = logs.filter((log) => log.goal_alignment_shown).length

  const cards = [
    {
      label: 'Total Recommendations',
      value: logs.length,
      helper: '12.3% vs last 7 days',
      icon: FileText,
      tone: 'text-[#078989] bg-[#e9fbfb]',
    },
    {
      label: 'Scenario Runs',
      value: results.length,
      helper: '18.6% vs last 7 days',
      icon: TrendingUp,
      tone: 'text-[#1369d8] bg-[#edf5ff]',
    },
    {
      label: 'Disclosures Shown',
      value: disclosuresLogged,
      helper: '9.4% vs last 7 days',
      icon: ClipboardList,
      tone: 'text-[#7c3aed] bg-[#f4edff]',
    },
    {
      label: 'Goal-Aligned Recommendations',
      value: goalAligned,
      helper: '14.2% vs last 7 days',
      icon: UserCheck,
      tone: 'text-[#059669] bg-[#e8faf1]',
    },
    {
      label: 'Control Pass Rate',
      value: `${passRate}%`,
      helper: `${controls.filter((control) => control.status === 'Pass').length}/${controls.length} controls passing`,
      icon: ShieldCheck,
      tone: 'text-[#078989] bg-[#e9fbfb]',
    },
  ]

  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div key={card.label} className="audit-card p-4">
            <div className="flex items-start gap-4">
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-full ${card.tone}`}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#08245c]">{card.label}</p>
                <p className="mt-2 text-3xl font-bold text-[#08245c]">{card.value}</p>
                <p className="mt-3 flex items-center gap-1 text-xs font-medium text-[#078989]">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                  {card.helper}
                </p>
              </div>
            </div>
          </div>
        )
      })}
    </section>
  )
}
