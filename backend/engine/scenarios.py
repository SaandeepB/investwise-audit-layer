"""Scenario simulation engine — applies what-if shocks to the portfolio."""
from ..models.portfolio import (
    AllocationBreakdown, ScenarioInput, ScenarioImpact, ScenarioType,
    PortfolioMetrics, UserProfile
)
from .scoring import infer_risk_level, compute_goal_alignment


SCENARIO_LABELS = {
    ScenarioType.MARKET_CRASH: "Market Drops 20%",
    ScenarioType.HIGH_INFLATION: "Inflation Stays High",
    ScenarioType.CASH_WITHDRAWAL: "Need 20% Cash Next Year",
    ScenarioType.RISK_CHANGE: "I'm More Cautious Now",
}


def _apply_market_crash(current: AllocationBreakdown, drop_pct: float = 20) -> tuple[AllocationBreakdown, float]:
    """Equities lose `drop_pct`%, bonds gain slightly as safe haven."""
    factor = (100 - drop_pct) / 100
    eq_loss_us = current.us_equity * (1 - factor)
    eq_loss_intl = current.intl_equity * (1 - factor)
    bond_gain = (eq_loss_us + eq_loss_intl) * 0.3

    new_total_relative = (
        current.us_equity * factor
        + current.intl_equity * factor
        + current.bond + bond_gain * 0.5
        + current.cash
        + current.real_estate * 0.88
        + current.commodity * 0.85
    )
    scale = 100 / new_total_relative if new_total_relative > 0 else 1

    shocked = AllocationBreakdown(
        us_equity=round(current.us_equity * factor * scale, 1),
        intl_equity=round(current.intl_equity * factor * scale, 1),
        bond=round((current.bond + bond_gain * 0.5) * scale, 1),
        cash=round(current.cash * scale, 1),
        real_estate=round(current.real_estate * 0.88 * scale, 1),
        commodity=round(current.commodity * 0.85 * scale, 1),
    )

    portfolio_change = -(
        (current.us_equity + current.intl_equity) * drop_pct / 100
        + current.real_estate * 0.12
        + current.commodity * 0.15
    ) / 100 * 100
    return shocked, round(portfolio_change, 1)


def _apply_high_inflation(current: AllocationBreakdown) -> tuple[AllocationBreakdown, float]:
    """Inflation erodes bonds/cash purchasing power, commodities outperform."""
    shocked = AllocationBreakdown(
        us_equity=round(current.us_equity * 0.97, 1),
        intl_equity=round(current.intl_equity * 0.95, 1),
        bond=round(current.bond * 0.88, 1),
        cash=round(current.cash * 0.92, 1),
        real_estate=round(current.real_estate * 1.05, 1),
        commodity=round(current.commodity * 1.12, 1),
    )
    # Normalise
    total = sum([shocked.us_equity, shocked.intl_equity, shocked.bond,
                 shocked.cash, shocked.real_estate, shocked.commodity])
    scale = 100 / total if total > 0 else 1
    shocked = AllocationBreakdown(
        us_equity=round(shocked.us_equity * scale, 1),
        intl_equity=round(shocked.intl_equity * scale, 1),
        bond=round(shocked.bond * scale, 1),
        cash=round(shocked.cash * scale, 1),
        real_estate=round(shocked.real_estate * scale, 1),
        commodity=round(shocked.commodity * scale, 1),
    )
    portfolio_change = round(-(current.bond + current.cash) * 0.05, 1)
    return shocked, portfolio_change


def _apply_cash_withdrawal(current: AllocationBreakdown, withdrawal_pct: float = 20) -> tuple[AllocationBreakdown, float]:
    """Shows effective allocation AFTER a forced cash withdrawal."""
    available_liquid = current.cash + current.bond * 0.5
    gap = max(0, withdrawal_pct - available_liquid)

    new_cash = max(0, current.cash - min(current.cash, withdrawal_pct))
    new_bond = max(0, current.bond - min(current.bond, max(0, withdrawal_pct - current.cash)))
    sell_equity = gap * 0.5

    shocked = AllocationBreakdown(
        us_equity=round(max(0, current.us_equity - sell_equity * 0.7), 1),
        intl_equity=round(max(0, current.intl_equity - sell_equity * 0.3), 1),
        bond=round(new_bond, 1),
        cash=round(new_cash, 1),
        real_estate=round(current.real_estate, 1),
        commodity=round(current.commodity, 1),
    )
    total = sum([shocked.us_equity, shocked.intl_equity, shocked.bond,
                 shocked.cash, shocked.real_estate, shocked.commodity])
    scale = 100 / total if total > 0 else 1
    shocked = AllocationBreakdown(
        us_equity=round(shocked.us_equity * scale, 1),
        intl_equity=round(shocked.intl_equity * scale, 1),
        bond=round(shocked.bond * scale, 1),
        cash=round(shocked.cash * scale, 1),
        real_estate=round(shocked.real_estate * scale, 1),
        commodity=round(shocked.commodity * scale, 1),
    )
    return shocked, round(-withdrawal_pct, 1)


def _apply_risk_change(current: AllocationBreakdown) -> tuple[AllocationBreakdown, float]:
    """User becomes more cautious — shift toward conservative allocation."""
    shocked = AllocationBreakdown(
        us_equity=round(current.us_equity * 0.75, 1),
        intl_equity=round(current.intl_equity * 0.70, 1),
        bond=round(min(60, current.bond + 15), 1),
        cash=round(min(20, current.cash + 5), 1),
        real_estate=round(current.real_estate * 0.8, 1),
        commodity=round(current.commodity * 0.5, 1),
    )
    total = sum([shocked.us_equity, shocked.intl_equity, shocked.bond,
                 shocked.cash, shocked.real_estate, shocked.commodity])
    scale = 100 / total if total > 0 else 1
    shocked = AllocationBreakdown(
        us_equity=round(shocked.us_equity * scale, 1),
        intl_equity=round(shocked.intl_equity * scale, 1),
        bond=round(shocked.bond * scale, 1),
        cash=round(shocked.cash * scale, 1),
        real_estate=round(shocked.real_estate * scale, 1),
        commodity=round(shocked.commodity * scale, 1),
    )
    return shocked, 0.0


SCENARIO_RISKS = {
    ScenarioType.MARKET_CRASH: [
        "Heavy equity exposure amplifies losses",
        "Concentrated positions hit hardest",
        "Emotional pressure to panic-sell is highest in this scenario",
        "Recovery timeline depends on your investment horizon",
    ],
    ScenarioType.HIGH_INFLATION: [
        "Cash and bonds lose purchasing power over time",
        "Fixed income returns may not keep pace with inflation",
        "Commodities and real assets tend to outperform",
        "Consider inflation-protected securities",
    ],
    ScenarioType.CASH_WITHDRAWAL: [
        "Selling equities in a down market locks in losses",
        "Insufficient liquid assets may force selling at a bad time",
        "Tax impact from selling appreciated assets in taxable accounts",
        "Emergency fund should remain separate from investment portfolio",
    ],
    ScenarioType.RISK_CHANGE: [
        "Current allocation is more aggressive than your new comfort level",
        "Rebalancing creates a tax event in taxable accounts",
        "Moving too conservative may hurt long-term growth",
        "Consider gradual transition using new contributions",
    ],
}

SCENARIO_DESCRIPTIONS = {
    ScenarioType.MARKET_CRASH: "A broad market correction of 20% affects equity positions. This shows how your portfolio value and allocation shift, and what action keeps you aligned with your long-term goal.",
    ScenarioType.HIGH_INFLATION: "Sustained high inflation erodes bond and cash returns. This shows the real purchasing-power impact and whether your portfolio stays growth-oriented enough.",
    ScenarioType.CASH_WITHDRAWAL: "You need to withdraw 20% of your portfolio within 12 months. This shows whether your liquid assets cover the need or whether you would be forced to sell equities.",
    ScenarioType.RISK_CHANGE: "Your comfort with losses has decreased. This shows the gap between your current portfolio and a safer target allocation, and the safest path to close it.",
}


def simulate_scenario(
    scenario: ScenarioInput,
    metrics: PortfolioMetrics,
    profile: UserProfile,
) -> ScenarioImpact:
    current = metrics.current_allocation

    if scenario.scenario_type == ScenarioType.MARKET_CRASH:
        drop = scenario.parameters.get("drop_pct", 20)
        shocked, change = _apply_market_crash(current, drop)
    elif scenario.scenario_type == ScenarioType.HIGH_INFLATION:
        shocked, change = _apply_high_inflation(current)
    elif scenario.scenario_type == ScenarioType.CASH_WITHDRAWAL:
        pct = scenario.parameters.get("withdrawal_pct", 20)
        shocked, change = _apply_cash_withdrawal(current, pct)
    else:
        shocked, change = _apply_risk_change(current)

    new_risk = infer_risk_level(shocked)
    new_health = round(
        metrics.health_score + change * 0.3 - abs(
            compute_goal_alignment(shocked, profile.target_allocation) - metrics.goal_alignment_score
        ) * 0.2,
        1
    )
    new_health = max(0, min(100, new_health))

    return ScenarioImpact(
        scenario_type=scenario.scenario_type,
        scenario_label=SCENARIO_LABELS[scenario.scenario_type],
        shocked_allocation=shocked,
        portfolio_value_change_pct=change,
        new_health_score=new_health,
        new_risk_level=new_risk,
        key_risks=SCENARIO_RISKS[scenario.scenario_type],
        stress_description=SCENARIO_DESCRIPTIONS[scenario.scenario_type],
    )
