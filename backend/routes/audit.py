"""Audit API routes."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Body

from ..audit.guardrail_agent import evaluate_recommendation
from ..audit.mock_audit_payloads import DEMO_AUDIT_PAYLOADS
from ..audit.audit_schemas import AuditEvaluationResponse

router = APIRouter(prefix="/audit", tags=["audit"])


@router.post("/evaluate", response_model=AuditEvaluationResponse)
def evaluate_audit_payload(payload: Any = Body(default_factory=dict)) -> AuditEvaluationResponse:
    return evaluate_recommendation(payload)


@router.get("/demo-results")
def get_demo_results() -> list[dict[str, Any]]:
    results: list[dict[str, Any]] = []
    for demo in DEMO_AUDIT_PAYLOADS:
        evaluation = evaluate_recommendation(demo["payload"])
        results.append(
            {
                "case_id": demo["case_id"],
                "label": demo["label"],
                "expected_issue": demo["expected_issue"],
                "payload": demo["payload"],
                **evaluation.model_dump(),
            }
        )
    return results


@router.get("/demo-logs")
def get_demo_logs() -> list[dict[str, Any]]:
    logs: list[dict[str, Any]] = []
    for demo in DEMO_AUDIT_PAYLOADS:
        evaluation = evaluate_recommendation(demo["payload"])
        logs.append(
            {
                "case_id": demo["case_id"],
                "label": demo["label"],
                "expected_issue": demo["expected_issue"],
                **evaluation.audit_log.model_dump(),
            }
        )
    return logs
