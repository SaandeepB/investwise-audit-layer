export type AuditStatus = 'Pass' | 'Fail' | 'Review Needed'

export interface ControlResult {
  control_id: string
  control_name: string
  status: AuditStatus
  finding: string
}

export interface AuditLog {
  audit_id: string
  timestamp: string
  session_id: string
  user_id: string | number | null
  investor_type: string | null
  goal: string | null
  time_horizon: string | null
  risk_score: number | string | null
  monthly_investment: number | string | null
  selected_scenario: string | null
  market_state: string | null
  equity_signal: string | null
  data_source: string | null
  recommendation_id: string | null
  rebalance_summary: string | null
  explanation_shown: boolean
  cost_shown: boolean
  tax_note_shown: boolean
  goal_alignment_shown: boolean
  warning_triggered: boolean
  advisor_referral_shown: boolean
  control_status: AuditStatus
  logic_version: string
}

export interface AuditLogWithCase extends AuditLog {
  case_id?: string
  label?: string
  expected_issue?: string
}

export interface AuditEvaluation {
  overall_status: AuditStatus
  control_results: ControlResult[]
  audit_log: AuditLog
}

export interface AuditDemoResult extends AuditEvaluation {
  case_id: string
  label: string
  expected_issue: string
  payload?: unknown
}

export interface AuditDashboardData {
  results: AuditDemoResult[]
  logs: AuditLogWithCase[]
  usingFallback: boolean
}

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000'

const passControls: ControlResult[] = [
  { control_id: 'C001', control_name: 'High-risk beginner warning', status: 'Pass', finding: 'Warning was correctly shown.' },
  { control_id: 'C002', control_name: 'Scenario explanation present', status: 'Pass', finding: 'Scenario explanation is present and meaningful.' },
  { control_id: 'C003', control_name: 'Cost disclosure present', status: 'Pass', finding: 'Estimated cost disclosure is present.' },
  { control_id: 'C004', control_name: 'Tax note present', status: 'Pass', finding: 'Tax note is present for a sell recommendation.' },
  { control_id: 'C005', control_name: 'Goal alignment present', status: 'Pass', finding: 'Goal alignment disclosure is present.' },
  { control_id: 'C006', control_name: 'Allocation mapping valid', status: 'Pass', finding: 'Suggested allocation sums to 100.0, within tolerance.' },
  { control_id: 'C007', control_name: 'Market context logged', status: 'Pass', finding: 'Required market context fields are logged.' },
  { control_id: 'C008', control_name: 'Audit evidence complete', status: 'Pass', finding: 'Required audit evidence fields are complete.' },
]

function cloneControls(overrides: Partial<ControlResult>[]): ControlResult[] {
  return passControls.map((control) => {
    const override = overrides.find((item) => item.control_id === control.control_id)
    return override ? { ...control, ...override } : { ...control }
  })
}

function makeLog(
  index: number,
  controlStatus: AuditStatus,
  overrides: Partial<AuditLogWithCase> = {}
): AuditLogWithCase {
  return {
    audit_id: `AUD-DEMO-${index}`,
    timestamp: `2026-05-01T16:${30 + index}:20Z`,
    session_id: `SESS-DEMO-${index}`,
    user_id: `U00${index}`,
    investor_type: 'First-time investor',
    goal: 'Build long-term wealth',
    time_horizon: '5+ years',
    risk_score: index === 4 ? 92 : 85,
    monthly_investment: 1000,
    selected_scenario: index === 4 ? 'Aggressive growth stress test' : 'Market drops 20%',
    market_state: 'Uncertain',
    equity_signal: 'Negative',
    data_source: 'Mock Market Feed',
    recommendation_id: `REC-00${index}`,
    rebalance_summary: 'Reduce stocks, increase mutual funds and bonds',
    explanation_shown: true,
    cost_shown: true,
    tax_note_shown: true,
    goal_alignment_shown: true,
    warning_triggered: true,
    advisor_referral_shown: true,
    control_status: controlStatus,
    logic_version: 'audit_rules_v1',
    ...overrides,
  }
}

function makeResult(
  caseId: string,
  label: string,
  expectedIssue: string,
  overallStatus: AuditStatus,
  controls: ControlResult[],
  log: AuditLogWithCase
): AuditDemoResult {
  return {
    case_id: caseId,
    label,
    expected_issue: expectedIssue,
    overall_status: overallStatus,
    control_results: controls,
    audit_log: log,
  }
}

const fallbackLogs: AuditLogWithCase[] = [
  makeLog(1, 'Pass', { case_id: 'full_pass', label: 'Full pass', expected_issue: 'None' }),
  makeLog(2, 'Fail', { case_id: 'missing_cost', label: 'Missing cost disclosure', expected_issue: 'Missing cost disclosure -> Fail', cost_shown: false }),
  makeLog(3, 'Fail', { case_id: 'missing_tax_note', label: 'Missing tax note when selling required', expected_issue: 'Missing tax note when selling required -> Fail', tax_note_shown: false }),
  makeLog(4, 'Pass', { case_id: 'high_risk_warning', label: 'High-risk beginner warning shown', expected_issue: 'High-risk beginner warning shown -> Pass' }),
  makeLog(5, 'Fail', { case_id: 'missing_market_context', label: 'Missing market context', expected_issue: 'Missing market context -> Fail', market_state: '', equity_signal: null, data_source: '' }),
  makeLog(6, 'Fail', { case_id: 'invalid_allocation_sum', label: 'Invalid allocation sum', expected_issue: 'Invalid allocation sum -> Fail' }),
]

export const fallbackAuditResults: AuditDemoResult[] = [
  makeResult('full_pass', 'Full pass', 'None', 'Pass', cloneControls([]), fallbackLogs[0]),
  makeResult(
    'missing_cost',
    'Missing cost disclosure',
    'Missing cost disclosure -> Fail',
    'Fail',
    cloneControls([{ control_id: 'C003', status: 'Fail', finding: 'transparency.estimated_cost is missing or blank.' }]),
    fallbackLogs[1]
  ),
  makeResult(
    'missing_tax_note',
    'Missing tax note when selling required',
    'Missing tax note when selling required -> Fail',
    'Fail',
    cloneControls([{ control_id: 'C004', status: 'Fail', finding: 'transparency.tax_note is missing while recommendation.sells_required is true.' }]),
    fallbackLogs[2]
  ),
  makeResult('high_risk_warning', 'High-risk beginner warning shown', 'High-risk beginner warning shown -> Pass', 'Pass', cloneControls([]), fallbackLogs[3]),
  makeResult(
    'missing_market_context',
    'Missing market context',
    'Missing market context -> Fail',
    'Fail',
    cloneControls([{ control_id: 'C007', status: 'Fail', finding: 'market_context missing required field(s): timestamp, data_source, market_state, equity_signal, confidence.' }]),
    fallbackLogs[4]
  ),
  makeResult(
    'invalid_allocation_sum',
    'Invalid allocation sum',
    'Invalid allocation sum -> Fail',
    'Fail',
    cloneControls([{ control_id: 'C006', status: 'Fail', finding: 'Suggested allocation sums to 65.0, outside +/- 2 tolerance.' }]),
    fallbackLogs[5]
  ),
]

export const fallbackAuditLogs: AuditLogWithCase[] = fallbackLogs

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: 'no-store' })
  if (!res.ok) {
    throw new Error(`Audit API request failed: ${path}`)
  }
  return res.json()
}

export async function fetchAuditDemoResults(): Promise<AuditDemoResult[]> {
  return fetchJson<AuditDemoResult[]>('/audit/demo-results')
}

export async function fetchAuditDemoLogs(): Promise<AuditLogWithCase[]> {
  return fetchJson<AuditLogWithCase[]>('/audit/demo-logs')
}

export async function evaluateAuditPayload(payload: unknown): Promise<AuditEvaluation> {
  const res = await fetch(`${BASE}/audit/evaluate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    throw new Error('Audit evaluation failed')
  }
  return res.json()
}

export async function fetchAuditDashboardData(): Promise<AuditDashboardData> {
  try {
    const [results, logs] = await Promise.all([
      fetchAuditDemoResults(),
      fetchAuditDemoLogs(),
    ])

    if (!Array.isArray(results) || !Array.isArray(logs)) {
      throw new Error('Unexpected audit API response')
    }

    return { results, logs, usingFallback: false }
  } catch {
    return {
      results: fallbackAuditResults,
      logs: fallbackAuditLogs,
      usingFallback: true,
    }
  }
}

