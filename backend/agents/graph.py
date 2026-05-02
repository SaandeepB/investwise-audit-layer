"""LangGraph multi-agent pipeline for InvestWise."""
from __future__ import annotations
import os
from typing import TypedDict, Annotated
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage

from ..models.portfolio import (
    UserProfile, Portfolio, PortfolioMetrics, ScenarioInput,
    ScenarioImpact, Recommendation, AnalysisResponse,
)
from ..engine.scoring import compute_metrics
from ..engine.scenarios import simulate_scenario
from ..engine.rebalancing import generate_recommendation


class InvestmentState(TypedDict):
    user_profile: UserProfile
    portfolio: Portfolio
    scenario: ScenarioInput | None
    metrics: PortfolioMetrics | None
    scenario_impact: ScenarioImpact | None
    recommendation: Recommendation | None
    explanation: str
    plain_summary: str
    transparency: dict
    messages: Annotated[list[BaseMessage], add_messages]
    validation_passed: bool


# ─── Agent Nodes ─────────────────────────────────────────────────────────────

def profile_node(state: InvestmentState) -> dict:
    """Validate and enrich the user profile."""
    profile = state["user_profile"]
    # Ensure target allocation sums to ~100
    alloc = profile.target_allocation
    total = (alloc.us_equity + alloc.intl_equity + alloc.bond +
             alloc.cash + alloc.real_estate + alloc.commodity)
    # Normalise if needed
    if abs(total - 100) > 1:
        scale = 100 / total
        alloc.us_equity = round(alloc.us_equity * scale, 1)
        alloc.intl_equity = round(alloc.intl_equity * scale, 1)
        alloc.bond = round(alloc.bond * scale, 1)
        alloc.cash = round(alloc.cash * scale, 1)
        alloc.real_estate = round(alloc.real_estate * scale, 1)
        alloc.commodity = round(alloc.commodity * scale, 1)

    return {
        "user_profile": profile,
        "messages": [HumanMessage(content=f"Profile agent: validated profile for {profile.name}")],
    }


def portfolio_node(state: InvestmentState) -> dict:
    """Compute portfolio metrics."""
    metrics = compute_metrics(state["portfolio"], state["user_profile"])
    return {
        "metrics": metrics,
        "messages": [AIMessage(content=f"Portfolio agent: health={metrics.health_score}, drift={metrics.drift_score}%")],
    }


def scenario_node(state: InvestmentState) -> dict:
    """Apply scenario shock if provided."""
    if state["scenario"] is None:
        return {"scenario_impact": None}

    impact = simulate_scenario(
        state["scenario"],
        state["metrics"],
        state["user_profile"],
    )
    return {
        "scenario_impact": impact,
        "messages": [AIMessage(content=f"Scenario agent: {impact.scenario_label} → {impact.portfolio_value_change_pct:+.1f}%")],
    }


def rebalance_node(state: InvestmentState) -> dict:
    """Generate rebalancing recommendation."""
    rec = generate_recommendation(
        state["metrics"],
        state["user_profile"],
        state["portfolio"].total_value,
        state["scenario_impact"],
    )
    return {
        "recommendation": rec,
        "messages": [AIMessage(content=f"Rebalance agent: action={rec.action_label}, trades={rec.estimated_trades}")],
    }


def explanation_node(state: InvestmentState) -> dict:
    """Generate plain-English explanation. Falls back to templates if no API key."""
    profile = state["user_profile"]
    metrics = state["metrics"]
    rec = state["recommendation"]
    impact = state["scenario_impact"]

    # Try Claude if key is available
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if api_key:
        explanation, summary = _llm_explanation(state, api_key)
    else:
        explanation, summary = _template_explanation(profile, metrics, rec, impact)

    transparency = {
        "why_recommendation": _why_text(metrics, rec, impact),
        "what_changed": _what_changed_text(metrics),
        "cost_breakdown": {
            "estimated_trades": rec.estimated_trades,
            "trade_cost_usd": rec.estimated_cost_usd,
            "tax_impact": rec.estimated_tax_impact,
        },
        "tax_note": rec.tax_caution,
        "risk_reduction": f"{rec.risk_reduction_pct:.1f}% reduction in portfolio drift",
        "disclaimer": (
            "This is educational guidance only, not personalized financial advice. "
            "Consult a registered investment advisor before making investment decisions."
        ),
    }

    return {
        "explanation": explanation,
        "plain_summary": summary,
        "transparency": transparency,
        "validation_passed": True,
        "messages": [AIMessage(content="Explanation agent: generated transparency panel")],
    }


def _llm_explanation(state: InvestmentState, api_key: str) -> tuple[str, str]:
    try:
        from langchain_anthropic import ChatAnthropic
        llm = ChatAnthropic(model="claude-haiku-4-5-20251001", api_key=api_key, max_tokens=600)
        profile = state["user_profile"]
        metrics = state["metrics"]
        rec = state["recommendation"]
        impact = state["scenario_impact"]

        prompt = f"""You are a calm, beginner-friendly financial coach. Explain the following portfolio recommendation in 3-4 plain English sentences. Avoid jargon.

User goal: {profile.goal}, {profile.horizon_years}-year horizon, {profile.risk_profile} risk
Portfolio health: {metrics.health_score}/100
Drift from target: {metrics.drift_score:.1f}%
Recommendation: {rec.action_label}
Scenario: {impact.scenario_label if impact else 'No scenario'}
Tax impact: {rec.estimated_tax_impact}

Write a reassuring explanation then a 1-sentence plain summary starting with "Bottom line:"."""

        resp = llm.invoke(prompt)
        text = resp.content
        if "Bottom line:" in text:
            parts = text.split("Bottom line:")
            return parts[0].strip(), "Bottom line:" + parts[1].strip()
        return text, "Your portfolio needs attention based on your goals."
    except Exception:
        profile = state["user_profile"]
        metrics = state["metrics"]
        rec = state["recommendation"]
        impact = state["scenario_impact"]
        return _template_explanation(profile, metrics, rec, impact)


def _template_explanation(
    profile: UserProfile,
    metrics: PortfolioMetrics,
    rec: Recommendation,
    impact: ScenarioImpact | None,
) -> tuple[str, str]:
    scenario_text = ""
    if impact:
        scenario_text = (
            f"Under the '{impact.scenario_label}' scenario, your portfolio value could shift by "
            f"{impact.portfolio_value_change_pct:+.1f}% and your risk level would change. "
        )

    drift_text = ""
    if metrics.drift_score > 10:
        drift_text = f"Your portfolio has drifted {metrics.drift_score:.0f}% from your target, which means it carries more risk than you planned. "
    elif metrics.drift_score > 5:
        drift_text = f"Your portfolio is {metrics.drift_score:.0f}% off your target allocation — a moderate drift worth addressing. "
    else:
        drift_text = "Your portfolio is close to your target allocation. "

    action_text = {
        "hold": "The best move right now is to stay the course. Avoid reacting to short-term market noise.",
        "rebalance_contributions": "The safest next step is to direct your future contributions toward underweight areas, avoiding the need to sell anything.",
        "rebalance_partial": "We recommend a targeted rebalance — shifting a portion of overweight assets back toward your target mix.",
        "rebalance_full": "A full rebalance is recommended to bring your portfolio back in line with your goals and risk comfort.",
    }.get(rec.action.value, "Review your portfolio allocation.")

    explanation = f"{drift_text}{scenario_text}{action_text}"
    if rec.estimated_tax_impact in ("medium", "high"):
        explanation += f" Important: {rec.tax_caution}"

    summary = (
        f"Bottom line: {rec.action_label} — "
        f"your portfolio health is {metrics.health_score:.0f}/100 and "
        f"{'no immediate action needed' if rec.action.value == 'hold' else 'a rebalance will improve your goal alignment'}."
    )
    return explanation, summary


def _why_text(metrics: PortfolioMetrics, rec: Recommendation, impact: ScenarioImpact | None) -> str:
    reasons = []
    if metrics.drift_score > 5:
        reasons.append(f"Portfolio has drifted {metrics.drift_score:.1f}% from target allocation")
    if metrics.goal_alignment_score < 70:
        reasons.append("Current mix is not well-aligned with your stated goal")
    if metrics.liquidity_score < 50:
        reasons.append("Insufficient liquid assets relative to potential withdrawal needs")
    if metrics.concentration_penalty > 20:
        reasons.append("Single position carries too much weight in the portfolio")
    if impact:
        reasons.append(f"Under the selected scenario: {impact.scenario_label}")
    return " | ".join(reasons) if reasons else "Portfolio looks healthy — recommendation is precautionary."


def _what_changed_text(metrics: PortfolioMetrics) -> str:
    current = metrics.current_allocation
    target = metrics.target_allocation
    biggest = max([
        ("US Stocks", abs(current.us_equity - target.us_equity)),
        ("Intl Stocks", abs(current.intl_equity - target.intl_equity)),
        ("Bonds", abs(current.bond - target.bond)),
        ("Cash", abs(current.cash - target.cash)),
    ], key=lambda x: x[1])
    if biggest[1] < 1:
        return "Allocation is very close to target — minimal drift detected."
    return f"{biggest[0]} has the largest drift ({biggest[1]:.1f}% off target)."


def validator_node(state: InvestmentState) -> dict:
    """Quality-check the output."""
    passed = (
        state.get("explanation") is not None
        and state.get("recommendation") is not None
        and state.get("metrics") is not None
    )
    return {"validation_passed": passed}


# ─── Build the Graph ─────────────────────────────────────────────────────────

def build_graph() -> StateGraph:
    g = StateGraph(InvestmentState)

    # LangGraph reserves state keys; keep node ids distinct from state fields.
    g.add_node("profile_agent", profile_node)
    g.add_node("portfolio_agent", portfolio_node)
    g.add_node("scenario_agent", scenario_node)
    g.add_node("rebalance_agent", rebalance_node)
    g.add_node("explanation_agent", explanation_node)
    g.add_node("validator_agent", validator_node)

    g.set_entry_point("profile_agent")
    g.add_edge("profile_agent", "portfolio_agent")
    g.add_edge("portfolio_agent", "scenario_agent")
    g.add_edge("scenario_agent", "rebalance_agent")
    g.add_edge("rebalance_agent", "explanation_agent")
    g.add_edge("explanation_agent", "validator_agent")
    g.add_edge("validator_agent", END)

    return g.compile()


GRAPH = build_graph()


def run_analysis(
    user_profile: UserProfile,
    portfolio: Portfolio,
    scenario: ScenarioInput | None = None,
) -> AnalysisResponse:
    initial_state: InvestmentState = {
        "user_profile": user_profile,
        "portfolio": portfolio,
        "scenario": scenario,
        "metrics": None,
        "scenario_impact": None,
        "recommendation": None,
        "explanation": "",
        "plain_summary": "",
        "transparency": {},
        "messages": [],
        "validation_passed": False,
    }
    result = GRAPH.invoke(initial_state)

    return AnalysisResponse(
        metrics=result["metrics"],
        scenario_impact=result.get("scenario_impact"),
        recommendation=result["recommendation"],
        explanation=result["explanation"],
        plain_summary=result["plain_summary"],
        transparency=result["transparency"],
    )
