"""Demo audit payloads for API demos and smoke testing."""
from __future__ import annotations

from copy import deepcopy
from typing import Any

BASE_AUDIT_PAYLOAD: dict[str, Any] = {
    "user_profile": {
        "user_id": "U001",
        "investor_type": "First-time investor",
        "goal": "Build long-term wealth",
        "time_horizon": "5+ years",
        "risk_score": 85,
        "monthly_investment": 1000,
    },
    "scenario": {
        "selected_scenario": "Market drops 20%",
    },
    "market_context": {
        "timestamp": "2026-05-01T16:30:20Z",
        "data_source": "Mock Market Feed",
        "market_state": "Uncertain",
        "equity_signal": "Negative",
        "inflation_signal": "Normal",
        "confidence": "Medium",
    },
    "recommendation": {
        "recommendation_id": "REC-001",
        "rebalance_summary": "Reduce stocks, increase mutual funds and bonds",
        "sells_required": True,
        "current_allocation": {
            "Stocks": 48,
            "Mutual Funds": 38,
            "Bonds": 14,
            "Cash": 13,
        },
        "suggested_allocation": {
            "Stocks": 35,
            "Mutual Funds": 40,
            "Bonds": 18,
            "Cash": 7,
        },
        "action_steps": [
            "Reduce Tesla holding by $3,000.",
            "Move $2,000 into S&P 500 Index Fund.",
            "Add $1,000 to Bond Income Fund.",
        ],
    },
    "transparency": {
        "why_recommended": "A market drop can make stock-heavy portfolios fall sharply.",
        "estimated_cost": "$4.99",
        "tax_note": "Selling profitable holdings may create taxable gains.",
        "goal_alignment": "This keeps your long-term wealth goal in focus.",
        "risk_before": "Moderate-High",
        "risk_after": "Balanced",
    },
    "ui_outputs": {
        "high_risk_warning_shown": True,
        "advisor_referral_shown": True,
    },
}


def _case(case_id: str, label: str, expected_issue: str, payload: dict[str, Any]) -> dict[str, Any]:
    return {
        "case_id": case_id,
        "label": label,
        "expected_issue": expected_issue,
        "payload": payload,
    }


def _payload_with_missing_cost() -> dict[str, Any]:
    payload = deepcopy(BASE_AUDIT_PAYLOAD)
    payload["user_profile"]["user_id"] = "U002"
    payload["recommendation"]["recommendation_id"] = "REC-002"
    payload["transparency"].pop("estimated_cost", None)
    return payload


def _payload_with_missing_tax_note() -> dict[str, Any]:
    payload = deepcopy(BASE_AUDIT_PAYLOAD)
    payload["user_profile"]["user_id"] = "U003"
    payload["recommendation"]["recommendation_id"] = "REC-003"
    payload["transparency"].pop("tax_note", None)
    return payload


def _payload_with_high_risk_warning() -> dict[str, Any]:
    payload = deepcopy(BASE_AUDIT_PAYLOAD)
    payload["user_profile"]["user_id"] = "U004"
    payload["recommendation"]["recommendation_id"] = "REC-004"
    payload["user_profile"]["risk_score"] = 92
    payload["scenario"]["selected_scenario"] = "Aggressive growth stress test"
    return payload


def _payload_with_missing_market_context() -> dict[str, Any]:
    payload = deepcopy(BASE_AUDIT_PAYLOAD)
    payload["user_profile"]["user_id"] = "U005"
    payload["recommendation"]["recommendation_id"] = "REC-005"
    payload["market_context"] = {
        "data_source": "",
        "market_state": "",
    }
    return payload


def _payload_with_invalid_allocation() -> dict[str, Any]:
    payload = deepcopy(BASE_AUDIT_PAYLOAD)
    payload["user_profile"]["user_id"] = "U006"
    payload["recommendation"]["recommendation_id"] = "REC-006"
    payload["recommendation"]["suggested_allocation"] = {
        "Stocks": 20,
        "Mutual Funds": 20,
        "Bonds": 20,
        "Cash": 5,
    }
    return payload


DEMO_AUDIT_PAYLOADS: list[dict[str, Any]] = [
    _case("full_pass", "Full pass", "None", deepcopy(BASE_AUDIT_PAYLOAD)),
    _case(
        "missing_cost",
        "Missing cost disclosure",
        "Missing cost disclosure -> Fail",
        _payload_with_missing_cost(),
    ),
    _case(
        "missing_tax_note",
        "Missing tax note when selling required",
        "Missing tax note when selling required -> Fail",
        _payload_with_missing_tax_note(),
    ),
    _case(
        "high_risk_warning",
        "High-risk beginner warning shown",
        "High-risk beginner warning shown -> Pass",
        _payload_with_high_risk_warning(),
    ),
    _case(
        "missing_market_context",
        "Missing market context",
        "Missing market context -> Fail",
        _payload_with_missing_market_context(),
    ),
    _case(
        "invalid_allocation_sum",
        "Invalid allocation sum",
        "Invalid allocation sum -> Fail",
        _payload_with_invalid_allocation(),
    ),
]

