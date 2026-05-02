'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Bell,
  BookOpenCheck,
  ChevronDown,
  ClipboardList,
  FileCheck2,
  FileText,
  HelpCircle,
  LayoutDashboard,
  Menu,
  Settings,
  Shield,
  ShieldCheck,
  User,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { AuditEvidencePanel } from '@/components/audit/AuditEvidencePanel'
import { AuditKPICards } from '@/components/audit/AuditKPICards'
import { ControlOutcomeChart } from '@/components/audit/ControlOutcomeChart'
import { RecommendationReviewsTable } from '@/components/audit/RecommendationReviewsTable'
import { TriggeredGuardrails } from '@/components/audit/TriggeredGuardrails'
import { fetchAuditDashboardData, fallbackAuditLogs, fallbackAuditResults } from '@/lib/auditApi'
import type { AuditDashboardData, AuditLogWithCase } from '@/lib/auditApi'

type NavigationItem = {
  label: string
  icon: LucideIcon
  href: string
  active?: boolean
}

const TOP_NAV_ITEMS: NavigationItem[] = [
  { label: 'My Plan', icon: LayoutDashboard, href: '#' },
  { label: 'Portfolio Snapshot', icon: ClipboardList, href: '#' },
  { label: 'Scenario Rebalance', icon: FileCheck2, href: '#' },
  { label: 'Internal Audit', icon: ShieldCheck, href: '/audit' },
  { label: 'Audit View', icon: FileText, href: '/audit', active: true },
]

const SIDEBAR_ITEMS: NavigationItem[] = [
  { label: 'Audit Overview', icon: ShieldCheck, href: '#', active: true },
  { label: 'Recommendations', icon: ClipboardList, href: '#' },
  { label: 'Controls & Rules', icon: BookOpenCheck, href: '#' },
  { label: 'Guardrails Monitor', icon: Shield, href: '#' },
  { label: 'Advisor Referrals', icon: Users, href: '#' },
  { label: 'Audit Evidence', icon: FileCheck2, href: '#' },
  { label: 'Reports', icon: FileText, href: '#' },
  { label: 'Alerts', icon: Bell, href: '#' },
  { label: 'Users & Access', icon: User, href: '#' },
  { label: 'Settings', icon: Settings, href: '#' },
]

export default function AuditView() {
  const [data, setData] = useState<AuditDashboardData>({
    results: fallbackAuditResults,
    logs: fallbackAuditLogs,
    usingFallback: true,
  })
  const [selectedAuditId, setSelectedAuditId] = useState<string | null>(fallbackAuditLogs[0]?.audit_id ?? null)

  useEffect(() => {
    let active = true

    fetchAuditDashboardData().then((nextData) => {
      if (!active) return
      setData(nextData)
      setSelectedAuditId(nextData.logs[0]?.audit_id ?? null)
    })

    return () => {
      active = false
    }
  }, [])

  const selectedLog = useMemo(
    () => data.logs.find((log) => log.audit_id === selectedAuditId) ?? data.logs[0] ?? null,
    [data.logs, selectedAuditId]
  )

  const handleSelect = (log: AuditLogWithCase) => {
    setSelectedAuditId(log.audit_id)
  }

  return (
    <div className="audit-shell min-h-screen bg-[#f7fbff] text-[#08245c]">
      <header className="audit-topbar">
        <div className="flex min-w-0 items-center gap-5">
          <button className="audit-icon-button" aria-label="Open navigation">
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-3">
            <div className="audit-logo-mark">
              <ShieldCheck className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="text-2xl font-bold tracking-tight">
              <span>Wealth</span><span className="text-[#0575e6]">Clarity</span>
            </div>
          </div>
          <div className="hidden h-8 w-px bg-slate-200 lg:block" />
          <p className="hidden text-sm text-[#53688f] lg:block">Simple investing, with built-in guardrails.</p>
        </div>

        <nav className="hidden items-stretch gap-1 xl:flex" aria-label="Primary">
          {TOP_NAV_ITEMS.map(({ label, icon: Icon, href, active }) => (
            <a
              key={label}
              href={href}
              className={`audit-nav-tab ${active ? 'audit-nav-tab-active' : ''}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <button className="audit-icon-button relative" aria-label="Alerts">
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-[#079c9c] text-[10px] font-bold text-white">3</span>
          </button>
          <button className="audit-icon-button" aria-label="Help">
            <HelpCircle className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#0575e6] text-sm font-bold text-white">JS</div>
            <span className="hidden text-sm font-medium text-[#20345f] sm:inline">Jane Smith</span>
            <ChevronDown className="hidden h-4 w-4 text-[#53688f] sm:block" aria-hidden="true" />
          </div>
        </div>
      </header>

      <div className="audit-layout">
        <aside className="audit-sidebar">
          <nav className="space-y-2" aria-label="Audit sections">
            {SIDEBAR_ITEMS.map(({ label, icon: Icon, href, active }) => (
              <a key={label} href={href} className={`audit-sidebar-item ${active ? 'audit-sidebar-item-active' : ''}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{label}</span>
              </a>
            ))}
          </nav>

          <div className="audit-help-card">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#059c9c] text-white">
              <ShieldCheck className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-bold text-[#08245c]">Need audit assistance?</p>
            <p className="mt-2 text-xs leading-5 text-[#53688f]">Reach out to the Internal Audit team.</p>
            <button className="mt-4 w-full rounded-md border border-[#069c9c] px-3 py-2 text-sm font-semibold text-[#078989]">
              Contact Audit Team
            </button>
          </div>
        </aside>

        <main className="audit-content">
          <section className="audit-hero">
            <div>
              <h1>Recommendation Controls Dashboard</h1>
              <p>Monitor whether portfolio recommendations are suitable, transparent, scenario-aware, and properly logged.</p>
            </div>
            <div className="audit-mountain" aria-hidden="true">
              <div className="audit-mountain-sun" />
              <div className="audit-mountain-back" />
              <div className="audit-mountain-front" />
              <div className="audit-flag" />
            </div>
          </section>

          {data.usingFallback && (
            <div className="mb-4 flex items-start gap-3 rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Using demo audit data</span>
            </div>
          )}

          <AuditKPICards results={data.results} logs={data.logs} />

          <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_1.05fr_1fr]">
            <ControlOutcomeChart results={data.results} variant="scenario" />
            <ControlOutcomeChart results={data.results} />
            <TriggeredGuardrails results={data.results} logs={data.logs} />
          </div>

          <div className="mt-4 grid gap-4 xl:grid-cols-[1.8fr_0.9fr]">
            <RecommendationReviewsTable
              logs={data.logs}
              selectedAuditId={selectedLog?.audit_id ?? null}
              onSelect={handleSelect}
            />
            <AuditEvidencePanel log={selectedLog} mode="activity" />
          </div>

          <div className="mt-4">
            <AuditEvidencePanel log={selectedLog} mode="evidence" />
          </div>

          <p className="mt-5 flex items-center gap-2 text-xs text-[#53688f]">
            <ShieldCheck className="h-4 w-4 text-[#1d7fbd]" aria-hidden="true" />
            All data is UTC-timestamped and immutable. Audit logs are retained for 7 years.
          </p>
        </main>
      </div>
    </div>
  )
}
