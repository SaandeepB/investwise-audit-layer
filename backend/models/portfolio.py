from pydantic import BaseModel, Field
from typing import Optional
from enum import Enum


class AssetClass(str, Enum):
    US_EQUITY = "us_equity"
    INTL_EQUITY = "intl_equity"
    BOND = "bond"
    CASH = "cash"
    REAL_ESTATE = "real_estate"
    COMMODITY = "commodity"


class AccountType(str, Enum):
    TAXABLE = "taxable"
    ROTH_IRA = "roth_ira"
    TRADITIONAL_IRA = "traditional_ira"
    FOUR01K = "401k"


class AssetType(str, Enum):
    STOCK = "stock"
    MUTUAL_FUND = "mutual_fund"
    ETF = "etf"
    CASH = "cash"


class Holding(BaseModel):
    symbol: str
    name: str
    asset_type: AssetType
    asset_class: AssetClass
    current_value: float
    cost_basis: float
    quantity: float
    expense_ratio: Optional[float] = 0.0  # annual %, for funds


class Portfolio(BaseModel):
    user_id: str
    account_type: AccountType
    total_value: float
    holdings: list[Holding]
    created_at: Optional[str] = None


class AllocationBreakdown(BaseModel):
    us_equity: float = 0.0
    intl_equity: float = 0.0
    bond: float = 0.0
    cash: float = 0.0
    real_estate: float = 0.0
    commodity: float = 0.0

    def to_dict(self) -> dict:
        return {
            "US Stocks": round(self.us_equity, 1),
            "Intl Stocks": round(self.intl_equity, 1),
            "Bonds": round(self.bond, 1),
            "Cash": round(self.cash, 1),
            "Real Estate": round(self.real_estate, 1),
            "Commodities": round(self.commodity, 1),
        }


class PortfolioMetrics(BaseModel):
    current_allocation: AllocationBreakdown
    target_allocation: AllocationBreakdown
    health_score: float = Field(ge=0, le=100)
    risk_level: int = Field(ge=1, le=5)  # 1=very conservative, 5=very aggressive
    risk_label: str
    drift_score: float  # max absolute drift from target
    diversification_score: float = Field(ge=0, le=100)
    goal_alignment_score: float = Field(ge=0, le=100)
    liquidity_score: float = Field(ge=0, le=100)
    concentration_penalty: float = Field(ge=0, le=100)
    unrealized_gain_pct: float
    top_holding_weight: float
    health_breakdown: dict


class RiskProfile(str, Enum):
    VERY_CONSERVATIVE = "very_conservative"
    CONSERVATIVE = "conservative"
    MODERATE = "moderate"
    AGGRESSIVE = "aggressive"
    VERY_AGGRESSIVE = "very_aggressive"


class UserProfile(BaseModel):
    user_id: str
    name: str
    goal: str  # "retirement", "house", "education", "wealth"
    horizon_years: int
    risk_profile: RiskProfile
    monthly_contribution: float = 0.0
    withdrawal_needed_pct: float = 0.0  # % of portfolio needed within 12 months
    withdrawal_horizon_months: int = 0
    account_type: AccountType
    target_allocation: AllocationBreakdown


class ScenarioType(str, Enum):
    MARKET_CRASH = "market_crash"
    HIGH_INFLATION = "high_inflation"
    CASH_WITHDRAWAL = "cash_withdrawal"
    RISK_CHANGE = "risk_change"


class ScenarioInput(BaseModel):
    scenario_type: ScenarioType
    parameters: dict = {}


class ScenarioImpact(BaseModel):
    scenario_type: ScenarioType
    scenario_label: str
    shocked_allocation: AllocationBreakdown
    portfolio_value_change_pct: float
    new_health_score: float
    new_risk_level: int
    key_risks: list[str]
    stress_description: str


class RebalanceAction(str, Enum):
    HOLD = "hold"
    REBALANCE_CONTRIBUTIONS = "rebalance_contributions"
    REBALANCE_PARTIAL = "rebalance_partial"
    REBALANCE_FULL = "rebalance_full"


class AllocationChange(BaseModel):
    asset_class: str
    from_pct: float
    to_pct: float
    change_pct: float
    action: str  # "increase", "decrease", "hold"


class Recommendation(BaseModel):
    action: RebalanceAction
    action_label: str
    urgency: str  # "low", "medium", "high"
    allocation_changes: list[AllocationChange]
    estimated_trades: int
    estimated_tax_impact: str  # "none", "low", "medium", "high"
    estimated_cost_usd: float
    tax_caution: str
    risk_reduction_pct: float
    goal_improvement: str
    confidence: str  # "high", "medium", "low"


class AnalysisRequest(BaseModel):
    user_profile: UserProfile
    portfolio: Portfolio
    scenario: Optional[ScenarioInput] = None


class AnalysisResponse(BaseModel):
    metrics: PortfolioMetrics
    scenario_impact: Optional[ScenarioImpact] = None
    recommendation: Recommendation
    explanation: str
    plain_summary: str
    transparency: dict
