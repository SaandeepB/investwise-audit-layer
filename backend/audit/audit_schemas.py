"""Schemas for the recommendation audit layer."""
from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

AuditStatus = Literal["Pass", "Fail", "Review Needed"]


class FlexibleAuditPayload(BaseModel):
    """Flexible request shape so missing nested fields can fail controls cleanly."""

    model_config = ConfigDict(extra="allow")

    user_profile: dict[str, Any] = Field(default_factory=dict)
    scenario: dict[str, Any] = Field(default_factory=dict)
    market_context: dict[str, Any] = Field(default_factory=dict)
    recommendation: dict[str, Any] = Field(default_factory=dict)
    transparency: dict[str, Any] = Field(default_factory=dict)
    ui_outputs: dict[str, Any] = Field(default_factory=dict)


class ControlResult(BaseModel):
    control_id: str
    control_name: str
    status: AuditStatus
    finding: str


class AuditLog(BaseModel):
    audit_id: str
    timestamp: str
    session_id: str
    user_id: Any = None
    investor_type: Any = None
    goal: Any = None
    time_horizon: Any = None
    risk_score: Any = None
    monthly_investment: Any = None
    selected_scenario: Any = None
    market_state: Any = None
    equity_signal: Any = None
    data_source: Any = None
    recommendation_id: Any = None
    rebalance_summary: Any = None
    explanation_shown: bool
    cost_shown: bool
    tax_note_shown: bool
    goal_alignment_shown: bool
    warning_triggered: bool
    advisor_referral_shown: bool
    control_status: AuditStatus
    logic_version: str = "audit_rules_v1"


class AuditEvaluationResponse(BaseModel):
    overall_status: AuditStatus
    control_results: list[ControlResult]
    audit_log: AuditLog

