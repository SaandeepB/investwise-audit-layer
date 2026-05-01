export type RiskProfile =
  | 'very_conservative'
  | 'conservative'
  | 'moderate'
  | 'aggressive'
  | 'very_aggressive'

export type AccountType = 'taxable' | 'roth_ira' | 'traditional_ira' | '401k'
export type AssetClass = 'us_equity' | 'intl_equity' | 'bond' | 'cash' | 'real_estate' | 'commodity'
export type ScenarioType = 'market_crash' | 'high_inflation' | 'cash_withdrawal' | 'risk_change'
export type RebalanceAction = 'hold' | 'rebalance_contributions' | 'rebalance_partial' | 'rebalance_full'

export interface AllocationBreakdown {
  us_equity: number
  intl_equity: number
  bond: number
  cash: number
  real_estate: number
  commodity: number
}

export interface PortfolioMetrics {
  current_allocation: AllocationBreakdown
  target_allocation: AllocationBreakdown
  health_score: number
  risk_level: number
  risk_label: string
  drift_score: number
  diversification_score: number
  goal_alignment_score: number
  liquidity_score: number
  concentration_penalty: number
  unrealized_gain_pct: number
  top_holding_weight: number
  health_breakdown: Record<string, number>
}

export interface ScenarioImpact {
  scenario_type: ScenarioType
  scenario_label: string
  shocked_allocation: AllocationBreakdown
  portfolio_value_change_pct: number
  new_health_score: number
  new_risk_level: number
  key_risks: string[]
  stress_description: string
}

export interface AllocationChange {
  asset_class: string
  from_pct: number
  to_pct: number
  change_pct: number
  action: 'increase' | 'decrease' | 'hold'
}

export interface Recommendation {
  action: RebalanceAction
  action_label: string
  urgency: 'low' | 'medium' | 'high'
  allocation_changes: AllocationChange[]
  estimated_trades: number
  estimated_tax_impact: 'none' | 'low' | 'medium' | 'high'
  estimated_cost_usd: number
  tax_caution: string
  risk_reduction_pct: number
  goal_improvement: string
  confidence: 'high' | 'medium' | 'low'
}

export interface AnalysisResponse {
  metrics: PortfolioMetrics
  scenario_impact: ScenarioImpact | null
  recommendation: Recommendation
  explanation: string
  plain_summary: string
  transparency: {
    why_recommendation: string
    what_changed: string
    cost_breakdown: {
      estimated_trades: number
      trade_cost_usd: number
      tax_impact: string
    }
    tax_note: string
    risk_reduction: string
    disclaimer: string
  }
}

export interface DemoPortfolioMeta {
  id: string
  name: string
  total_value: number
  account_type: AccountType
  horizon_years: number
  risk_profile: RiskProfile
}
