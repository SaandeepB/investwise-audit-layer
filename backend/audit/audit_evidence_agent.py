"""Build reviewable Internal Audit evidence logs."""
from __future__ import annotations

from collections.abc import Mapping
from datetime import datetime, timezone
from typing import Any
from uuid import uuid4

from .audit_rules import as_number, get_path, is_blank
from .audit_schemas import AuditLog


def build_audit_log(payload: Mapping[str, Any], control_status: str) -> AuditLog:
    """Create the audit evidence record from source inputs and UI outputs."""

    investor_type = get_path(payload, "user_profile", "investor_type")
    risk_score = as_number(get_path(payload, "user_profile", "risk_score"))
    warning_triggered = (
        investor_type == "First-time investor"
        and risk_score is not None
        and risk_score > 80
    )

    timestamp = datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")
    session_id = get_path(payload, "session_id") or f"SESS-{uuid4().hex[:10].upper()}"

    return AuditLog(
        audit_id=f"AUD-{uuid4().hex[:10].upper()}",
        timestamp=timestamp,
        session_id=session_id,
        user_id=get_path(payload, "user_profile", "user_id"),
        investor_type=investor_type,
        goal=get_path(payload, "user_profile", "goal"),
        time_horizon=get_path(payload, "user_profile", "time_horizon"),
        risk_score=get_path(payload, "user_profile", "risk_score"),
        monthly_investment=get_path(payload, "user_profile", "monthly_investment"),
        selected_scenario=get_path(payload, "scenario", "selected_scenario"),
        market_state=get_path(payload, "market_context", "market_state"),
        equity_signal=get_path(payload, "market_context", "equity_signal"),
        data_source=get_path(payload, "market_context", "data_source"),
        recommendation_id=get_path(payload, "recommendation", "recommendation_id"),
        rebalance_summary=get_path(payload, "recommendation", "rebalance_summary"),
        explanation_shown=not is_blank(get_path(payload, "transparency", "why_recommended")),
        cost_shown=not is_blank(get_path(payload, "transparency", "estimated_cost")),
        tax_note_shown=not is_blank(get_path(payload, "transparency", "tax_note")),
        goal_alignment_shown=not is_blank(get_path(payload, "transparency", "goal_alignment")),
        warning_triggered=warning_triggered,
        advisor_referral_shown=get_path(payload, "ui_outputs", "advisor_referral_shown") is True,
        control_status=control_status,
    )

