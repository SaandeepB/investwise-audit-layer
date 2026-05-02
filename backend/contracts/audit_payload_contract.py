"""Audit payload contract constants."""
from __future__ import annotations

from backend.audit.mock_audit_payloads import BASE_AUDIT_PAYLOAD

MARKET_CONTEXT_REQUIRED_FIELDS = [
    "timestamp",
    "data_source",
    "market_state",
    "equity_signal",
    "confidence",
]

AUDIT_EVIDENCE_REQUIRED_FIELDS = [
    "user_profile.user_id",
    "user_profile.goal",
    "scenario.selected_scenario",
    "recommendation.recommendation_id",
    "recommendation.rebalance_summary",
    "transparency.why_recommended",
]

AUDIT_PAYLOAD_EXAMPLE = BASE_AUDIT_PAYLOAD

