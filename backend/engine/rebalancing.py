"""Rebalancing recommendation engine — rule-based, tax-aware."""
from ..models.portfolio import (
    AllocationBreakdown, AllocationChange, Recommendation,
    RebalanceAction, AccountType, UserProfile, PortfolioMetrics,
    ScenarioImpact, ScenarioType
)

DRIFT_THRESHOLD_SOFT = 5.0   # suggest contribution rebalancing
DRIFT_THRESHOLD_HARD = 10.0  # suggest selling


def _allocation_changes(
    current: AllocationBreakdown,
    target: AllocationBreakdown,
    scenario_impact: ScenarioImpact | None,
) -> list[AllocationChange]:
    effective_target = target
    if scenario_impact and scenario_impact.scenario_type == ScenarioType.RISK_CHANGE:
        effective_target = scenario_impact.shocked_allocation  # shift target

    pairs = [
        ("US Stocks", current.us_equity, effective_target.us_equity),
        ("Intl Stocks", current.intl_equity, effective_target.intl_equity),
        ("Bonds", current.bond, effective_target.bond),
        ("Cash", current.cash, effective_target.cash),
        ("Real Estate", current.real_estate, effective_target.real_estate),
        ("Commodities", current.commodity, effective_target.commodity),
    ]

    changes = []
    for label, cur, tgt in pairs:
        diff = tgt - cur
        if abs(diff) < 0.5:
            action = "hold"
        elif diff > 0:
            action = "increase"
        else:
            action = "decrease"
        changes.append(AllocationChange(
            asset_class=label,
            from_pct=round(cur, 1),
            to_pct=round(tgt, 1),
            change_pct=round(diff, 1),
            action=action,
        ))
    return [c for c in changes if c.action != "hold"]


def _tax_impact(account_type: AccountType, unrealized_gain_pct: float) -> tuple[str, str]:
    if account_type in (AccountType.ROTH_IRA, AccountType.TRADITIONAL_IRA, AccountType.FOUR01K):
        return "none", "Tax-advantaged account — no capital gains tax on rebalancing trades."
    if unrealized_gain_pct < 5:
        return "low", "Small unrealized gains — tax impact from selling should be minimal."
    elif unrealized_gain_pct < 20:
        return "medium", "Moderate unrealized gains. Consider using new contributions to rebalance before selling appreciated positions."
    else:
        return "high", "Significant unrealized gains. Selling to rebalance will likely trigger capital gains taxes. Strongly prefer contributions and dividends first."


def _estimate_cost(trades: int, portfolio_value: float) -> float:
    """Rough estimate: $5–$10 per trade for most brokerages."""
    return round(trades * 7.5, 2)


def _choose_action(
    drift: float,
    scenario_impact: ScenarioImpact | None,
    profile: UserProfile,
    metrics: PortfolioMetrics,
) -> RebalanceAction:
    has_monthly_contributions = profile.monthly_contribution > 0
    urgent_withdrawal = (
        scenario_impact is not None
        and scenario_impact.scenario_type == ScenarioType.CASH_WITHDRAWAL
    )
    market_crash = (
        scenario_impact is not None
        and scenario_impact.scenario_type == ScenarioType.MARKET_CRASH
    )

    if urgent_withdrawal:
        liquid = metrics.current_allocation.cash + metrics.current_allocation.bond * 0.5
        if liquid < profile.withdrawal_needed_pct:
            return RebalanceAction.REBALANCE_PARTIAL

    if market_crash and profile.horizon_years > 5:
        # Long horizon — avoid panic, hold or use contributions
        return RebalanceAction.HOLD if drift < DRIFT_THRESHOLD_HARD else RebalanceAction.REBALANCE_CONTRIBUTIONS

    if drift < DRIFT_THRESHOLD_SOFT:
        return RebalanceAction.HOLD
    elif drift < DRIFT_THRESHOLD_HARD and has_monthly_contributions:
        return RebalanceAction.REBALANCE_CONTRIBUTIONS
    elif drift < DRIFT_THRESHOLD_HARD:
        return RebalanceAction.REBALANCE_PARTIAL
    else:
        return RebalanceAction.REBALANCE_FULL


ACTION_LABELS = {
    RebalanceAction.HOLD: "Stay the Course",
    RebalanceAction.REBALANCE_CONTRIBUTIONS: "Redirect Future Contributions",
    RebalanceAction.REBALANCE_PARTIAL: "Partial Rebalance",
    RebalanceAction.REBALANCE_FULL: "Full Rebalance Now",
}

ACTION_URGENCY = {
    RebalanceAction.HOLD: "low",
    RebalanceAction.REBALANCE_CONTRIBUTIONS: "low",
    RebalanceAction.REBALANCE_PARTIAL: "medium",
    RebalanceAction.REBALANCE_FULL: "high",
}


def generate_recommendation(
    metrics: PortfolioMetrics,
    profile: UserProfile,
    portfolio_value: float,
    scenario_impact: ScenarioImpact | None,
) -> Recommendation:
    action = _choose_action(metrics.drift_score, scenario_impact, profile, metrics)
    changes = _allocation_changes(metrics.current_allocation, metrics.target_allocation, scenario_impact)

    trades = 0
    if action == RebalanceAction.HOLD:
        trades = 0
    elif action == RebalanceAction.REBALANCE_CONTRIBUTIONS:
        trades = 0  # no selling needed
    elif action == RebalanceAction.REBALANCE_PARTIAL:
        trades = len([c for c in changes if abs(c.change_pct) > 3])
    else:
        trades = len([c for c in changes if abs(c.change_pct) > 0.5])

    tax_impact, tax_caution = _tax_impact(profile.account_type, metrics.unrealized_gain_pct)
    cost = _estimate_cost(trades, portfolio_value)

    risk_reduction = round(
        (metrics.drift_score / 20) * 15
        + (5 if action != RebalanceAction.HOLD else 0),
        1
    )

    goal_map = {
        RebalanceAction.HOLD: "Your portfolio is well-aligned. Stay invested for long-term growth.",
        RebalanceAction.REBALANCE_CONTRIBUTIONS: "Directing new money toward underweight areas gradually closes the gap.",
        RebalanceAction.REBALANCE_PARTIAL: "A targeted shift restores goal alignment without unnecessary trading.",
        RebalanceAction.REBALANCE_FULL: "A full rebalance is needed to bring risk back in line with your goals.",
    }

    confidence_map = {
        RebalanceAction.HOLD: "high",
        RebalanceAction.REBALANCE_CONTRIBUTIONS: "high",
        RebalanceAction.REBALANCE_PARTIAL: "medium",
        RebalanceAction.REBALANCE_FULL: "medium",
    }

    return Recommendation(
        action=action,
        action_label=ACTION_LABELS[action],
        urgency=ACTION_URGENCY[action],
        allocation_changes=changes,
        estimated_trades=trades,
        estimated_tax_impact=tax_impact,
        estimated_cost_usd=cost,
        tax_caution=tax_caution,
        risk_reduction_pct=risk_reduction,
        goal_improvement=goal_map[action],
        confidence=confidence_map[action],
    )
