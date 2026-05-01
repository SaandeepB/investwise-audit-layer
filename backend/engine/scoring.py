"""Portfolio scoring engine — deterministic, rules-based."""
from ..models.portfolio import (
    Portfolio, UserProfile, AllocationBreakdown, PortfolioMetrics,
    AssetClass, RiskProfile
)


RISK_PROFILE_TARGETS: dict[RiskProfile, AllocationBreakdown] = {
    RiskProfile.VERY_CONSERVATIVE: AllocationBreakdown(
        us_equity=20, intl_equity=5, bond=60, cash=15, real_estate=0, commodity=0
    ),
    RiskProfile.CONSERVATIVE: AllocationBreakdown(
        us_equity=35, intl_equity=10, bond=45, cash=10, real_estate=0, commodity=0
    ),
    RiskProfile.MODERATE: AllocationBreakdown(
        us_equity=45, intl_equity=15, bond=30, cash=5, real_estate=5, commodity=0
    ),
    RiskProfile.AGGRESSIVE: AllocationBreakdown(
        us_equity=55, intl_equity=20, bond=15, cash=3, real_estate=5, commodity=2
    ),
    RiskProfile.VERY_AGGRESSIVE: AllocationBreakdown(
        us_equity=65, intl_equity=20, bond=5, cash=2, real_estate=5, commodity=3
    ),
}

RISK_LABELS = {
    1: "Very Conservative",
    2: "Conservative",
    3: "Moderate",
    4: "Aggressive",
    5: "Very Aggressive",
}


def compute_allocation(portfolio: Portfolio) -> AllocationBreakdown:
    total = portfolio.total_value
    if total == 0:
        return AllocationBreakdown()

    buckets: dict[AssetClass, float] = {}
    for h in portfolio.holdings:
        buckets[h.asset_class] = buckets.get(h.asset_class, 0) + h.current_value

    return AllocationBreakdown(
        us_equity=round(buckets.get(AssetClass.US_EQUITY, 0) / total * 100, 2),
        intl_equity=round(buckets.get(AssetClass.INTL_EQUITY, 0) / total * 100, 2),
        bond=round(buckets.get(AssetClass.BOND, 0) / total * 100, 2),
        cash=round(buckets.get(AssetClass.CASH, 0) / total * 100, 2),
        real_estate=round(buckets.get(AssetClass.REAL_ESTATE, 0) / total * 100, 2),
        commodity=round(buckets.get(AssetClass.COMMODITY, 0) / total * 100, 2),
    )


def compute_drift_score(current: AllocationBreakdown, target: AllocationBreakdown) -> float:
    diffs = [
        abs(current.us_equity - target.us_equity),
        abs(current.intl_equity - target.intl_equity),
        abs(current.bond - target.bond),
        abs(current.cash - target.cash),
        abs(current.real_estate - target.real_estate),
        abs(current.commodity - target.commodity),
    ]
    return round(max(diffs), 2)


def compute_diversification_score(current: AllocationBreakdown) -> float:
    """Higher is better — reward spreading across asset classes."""
    non_zero = sum(1 for v in [
        current.us_equity, current.intl_equity, current.bond,
        current.cash, current.real_estate, current.commodity
    ] if v > 2)
    base = (non_zero / 6) * 60

    # Penalise over-concentration in any single class (>70%)
    max_alloc = max(
        current.us_equity, current.intl_equity, current.bond,
        current.cash, current.real_estate, current.commodity
    )
    concentration_penalty = max(0, (max_alloc - 70) / 30 * 20)
    return round(min(100, max(0, base + 40 - concentration_penalty)), 1)


def compute_goal_alignment(
    current: AllocationBreakdown, target: AllocationBreakdown
) -> float:
    """How well the current mix matches the user's stated goal allocation."""
    total_drift = sum([
        abs(current.us_equity - target.us_equity),
        abs(current.intl_equity - target.intl_equity),
        abs(current.bond - target.bond),
        abs(current.cash - target.cash),
        abs(current.real_estate - target.real_estate),
        abs(current.commodity - target.commodity),
    ])
    return round(max(0, 100 - total_drift * 1.5), 1)


def compute_liquidity_score(current: AllocationBreakdown, withdrawal_pct: float) -> float:
    """Reward enough cash/bond buffer relative to near-term withdrawal need."""
    liquid = current.cash + current.bond * 0.6
    if withdrawal_pct == 0:
        return min(100.0, liquid * 1.5)
    ratio = liquid / max(withdrawal_pct, 1)
    return round(min(100, ratio * 50), 1)


def compute_concentration_penalty(portfolio: Portfolio) -> float:
    """0 = no penalty (well spread), up to 40 penalty for a single large holding."""
    total = portfolio.total_value
    if total == 0:
        return 0.0
    top_weight = max(h.current_value / total * 100 for h in portfolio.holdings)
    if top_weight < 20:
        return 0.0
    elif top_weight < 35:
        return (top_weight - 20) / 15 * 20
    else:
        return min(40.0, 20 + (top_weight - 35) / 20 * 20)


def infer_risk_level(current: AllocationBreakdown) -> int:
    equity = current.us_equity + current.intl_equity
    if equity < 25:
        return 1
    elif equity < 40:
        return 2
    elif equity < 55:
        return 3
    elif equity < 70:
        return 4
    else:
        return 5


def compute_metrics(portfolio: Portfolio, profile: UserProfile) -> PortfolioMetrics:
    current = compute_allocation(portfolio)
    target = profile.target_allocation
    drift = compute_drift_score(current, target)

    div_score = compute_diversification_score(current)
    goal_score = compute_goal_alignment(current, target)
    liq_score = compute_liquidity_score(current, profile.withdrawal_needed_pct)
    conc_penalty = compute_concentration_penalty(portfolio)

    # Weighted composite health score
    raw = (
        div_score * 0.25
        + goal_score * 0.35
        + liq_score * 0.25
        + (100 - conc_penalty) * 0.15
    )
    health = round(max(0, min(100, raw)), 1)

    risk_level = infer_risk_level(current)
    total = portfolio.total_value
    total_cost = sum(h.cost_basis * h.quantity for h in portfolio.holdings if h.cost_basis)
    unrealized_gain_pct = round((total - total_cost) / total_cost * 100, 1) if total_cost else 0.0
    top_holding_weight = round(
        max(h.current_value / total * 100 for h in portfolio.holdings) if portfolio.holdings else 0,
        1
    )

    return PortfolioMetrics(
        current_allocation=current,
        target_allocation=target,
        health_score=health,
        risk_level=risk_level,
        risk_label=RISK_LABELS[risk_level],
        drift_score=drift,
        diversification_score=div_score,
        goal_alignment_score=goal_score,
        liquidity_score=liq_score,
        concentration_penalty=conc_penalty,
        unrealized_gain_pct=unrealized_gain_pct,
        top_holding_weight=top_holding_weight,
        health_breakdown={
            "Diversification": div_score,
            "Goal Alignment": goal_score,
            "Liquidity": liq_score,
            "Concentration Risk": round(100 - conc_penalty, 1),
        },
    )
