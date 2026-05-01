'use client'
import { useState } from 'react'
import type { AnalysisResponse } from '@/lib/types'

interface Props {
  data: AnalysisResponse
}

export function TransparencyPanel({ data }: Props) {
  const [open, setOpen] = useState(false)
  const t = data.transparency

  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <span>🔍</span>
          <span className="font-semibold text-slate-800">Why this recommendation?</span>
          <span className="badge bg-slate-100 text-slate-600">Radical Transparency</span>
        </div>
        <span className="text-slate-400 text-lg">{open ? '−' : '+'}</span>
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-4 border-t border-slate-100">
          <div className="space-y-3 pt-4">
            <Section title="Why this action?" icon="💡">
              {t.why_recommendation}
            </Section>

            <Section title="What changed in your portfolio?" icon="📊">
              {t.what_changed}
            </Section>

            <Section title="Cost breakdown" icon="💰">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Estimated trades</span>
                  <span className="font-medium">{t.cost_breakdown.estimated_trades}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Trade cost</span>
                  <span className="font-medium">
                    {t.cost_breakdown.trade_cost_usd === 0 ? 'Free' : `$${t.cost_breakdown.trade_cost_usd}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tax impact category</span>
                  <span className="font-medium capitalize">{t.cost_breakdown.tax_impact}</span>
                </div>
              </div>
            </Section>

            <Section title="Tax guidance" icon="📋">
              {t.tax_note}
            </Section>

            <Section title="Risk reduction" icon="🛡️">
              {t.risk_reduction}
            </Section>

            <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-500 leading-relaxed">
              <strong>Disclaimer:</strong> {t.disclaimer}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
        <span>{icon}</span>
        <span>{title}</span>
      </div>
      <div className="text-sm text-slate-600 leading-relaxed pl-6">{children}</div>
    </div>
  )
}
