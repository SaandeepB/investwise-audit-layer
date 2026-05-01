import type { AnalysisResponse, DemoPortfolioMeta, ScenarioType } from './types'

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

export async function fetchDemoPortfolios(): Promise<DemoPortfolioMeta[]> {
  const res = await fetch(`${BASE}/api/demo/portfolios`)
  if (!res.ok) throw new Error('Failed to load portfolios')
  return res.json()
}

export async function fetchDemoPortfolio(id: string) {
  const res = await fetch(`${BASE}/api/demo/${id}`)
  if (!res.ok) throw new Error('Failed to load portfolio')
  return res.json()
}

export async function analyzeDemo(
  portfolioId: string,
  scenario?: ScenarioType
): Promise<AnalysisResponse> {
  const body = scenario
    ? JSON.stringify({ scenario_type: scenario, parameters: {} })
    : null

  const res = await fetch(`${BASE}/api/analyze/demo/${portfolioId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })
  if (!res.ok) throw new Error('Analysis failed')
  return res.json()
}

export async function submitOnboarding(data: {
  name: string
  goal: string
  horizon_years: number
  risk_comfort: string
  withdrawal_needed: boolean
  withdrawal_pct: number
  monthly_contribution: number
  account_type: string
}) {
  const res = await fetch(`${BASE}/api/onboarding/profile`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Onboarding failed')
  return res.json()
}
