"""Guardrail orchestration for recommendation audit evaluation."""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from .audit_evidence_agent import build_audit_log
from .audit_rules import evaluate_controls, overall_status
from .audit_schemas import AuditEvaluationResponse


def normalize_payload(payload: Any) -> dict[str, Any]:
    if isinstance(payload, Mapping):
        return dict(payload)
    return {}


def evaluate_recommendation(payload: Any) -> AuditEvaluationResponse:
    normalized = normalize_payload(payload)
    control_results = evaluate_controls(normalized)
    status = overall_status(control_results)
    audit_log = build_audit_log(normalized, status)
    return AuditEvaluationResponse(
        overall_status=status,
        control_results=control_results,
        audit_log=audit_log,
    )

