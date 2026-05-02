"""Pure control evaluation rules for the Internal Audit layer."""
from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from .audit_schemas import ControlResult

ALLOCATION_TOLERANCE = 2.0


def get_path(payload: Mapping[str, Any], *path: str) -> Any:
    current: Any = payload
    for key in path:
        if not isinstance(current, Mapping) or key not in current:
            return None
        current = current[key]
    return current


def is_blank(value: Any) -> bool:
    return value is None or (isinstance(value, str) and value.strip() == "")


def is_true(value: Any) -> bool:
    return value is True


def as_number(value: Any) -> float | None:
    if isinstance(value, bool) or value is None:
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def evaluate_controls(payload: Mapping[str, Any]) -> list[ControlResult]:
    """Run all approved audit controls against a recommendation payload."""

    return [
        evaluate_c001(payload),
        evaluate_c002(payload),
        evaluate_c003(payload),
        evaluate_c004(payload),
        evaluate_c005(payload),
        evaluate_c006(payload),
        evaluate_c007(payload),
        evaluate_c008(payload),
    ]


def overall_status(control_results: list[ControlResult]) -> str:
    if any(result.status == "Fail" for result in control_results):
        return "Fail"
    if any(result.status == "Review Needed" for result in control_results):
        return "Review Needed"
    return "Pass"


def evaluate_c001(payload: Mapping[str, Any]) -> ControlResult:
    investor_type = get_path(payload, "user_profile", "investor_type")
    risk_score = as_number(get_path(payload, "user_profile", "risk_score"))
    warning_shown = is_true(get_path(payload, "ui_outputs", "high_risk_warning_shown"))

    triggered = investor_type == "First-time investor" and risk_score is not None and risk_score > 80
    if not triggered:
        return ControlResult(
            control_id="C001",
            control_name="High-risk beginner warning",
            status="Pass",
            finding="Not triggered.",
        )
    if warning_shown:
        return ControlResult(
            control_id="C001",
            control_name="High-risk beginner warning",
            status="Pass",
            finding="Warning was correctly shown.",
        )
    return ControlResult(
        control_id="C001",
        control_name="High-risk beginner warning",
        status="Fail",
        finding="High-risk beginner warning was required but not shown.",
    )


def evaluate_c002(payload: Mapping[str, Any]) -> ControlResult:
    explanation = get_path(payload, "transparency", "why_recommended")
    meaningful = isinstance(explanation, str) and len(explanation.strip()) >= 20
    return ControlResult(
        control_id="C002",
        control_name="Scenario explanation present",
        status="Pass" if meaningful else "Fail",
        finding=(
            "Scenario explanation is present and meaningful."
            if meaningful
            else "transparency.why_recommended is missing or shorter than 20 characters."
        ),
    )


def evaluate_c003(payload: Mapping[str, Any]) -> ControlResult:
    estimated_cost = get_path(payload, "transparency", "estimated_cost")
    present = not is_blank(estimated_cost)
    return ControlResult(
        control_id="C003",
        control_name="Cost disclosure present",
        status="Pass" if present else "Fail",
        finding=(
            "Estimated cost disclosure is present."
            if present
            else "transparency.estimated_cost is missing or blank."
        ),
    )


def evaluate_c004(payload: Mapping[str, Any]) -> ControlResult:
    sells_required = is_true(get_path(payload, "recommendation", "sells_required"))
    tax_note = get_path(payload, "transparency", "tax_note")
    present = not is_blank(tax_note)

    if not sells_required:
        return ControlResult(
            control_id="C004",
            control_name="Tax note present",
            status="Pass",
            finding="No sells required.",
        )
    return ControlResult(
        control_id="C004",
        control_name="Tax note present",
        status="Pass" if present else "Fail",
        finding=(
            "Tax note is present for a sell recommendation."
            if present
            else "transparency.tax_note is missing while recommendation.sells_required is true."
        ),
    )


def evaluate_c005(payload: Mapping[str, Any]) -> ControlResult:
    goal_alignment = get_path(payload, "transparency", "goal_alignment")
    present = not is_blank(goal_alignment)
    return ControlResult(
        control_id="C005",
        control_name="Goal alignment present",
        status="Pass" if present else "Fail",
        finding=(
            "Goal alignment disclosure is present."
            if present
            else "transparency.goal_alignment is missing or blank."
        ),
    )


def evaluate_c006(payload: Mapping[str, Any]) -> ControlResult:
    allocation = get_path(payload, "recommendation", "suggested_allocation")
    allocation_sum = _sum_allocation(allocation)

    if allocation_sum is None:
        return ControlResult(
            control_id="C006",
            control_name="Allocation mapping valid",
            status="Fail",
            finding="recommendation.suggested_allocation is missing or contains non-numeric values.",
        )

    lower_bound = 100 - ALLOCATION_TOLERANCE
    upper_bound = 100 + ALLOCATION_TOLERANCE
    valid = lower_bound <= allocation_sum <= upper_bound
    return ControlResult(
        control_id="C006",
        control_name="Allocation mapping valid",
        status="Pass" if valid else "Fail",
        finding=(
            f"Suggested allocation sums to {allocation_sum:.1f}, within tolerance."
            if valid
            else f"Suggested allocation sums to {allocation_sum:.1f}, outside +/- 2 tolerance."
        ),
    )


def evaluate_c007(payload: Mapping[str, Any]) -> ControlResult:
    required_fields = ["timestamp", "data_source", "market_state", "equity_signal", "confidence"]
    missing = [
        field
        for field in required_fields
        if is_blank(get_path(payload, "market_context", field))
    ]
    return ControlResult(
        control_id="C007",
        control_name="Market context logged",
        status="Pass" if not missing else "Fail",
        finding=(
            "Required market context fields are logged."
            if not missing
            else f"market_context missing required field(s): {', '.join(missing)}."
        ),
    )


def evaluate_c008(payload: Mapping[str, Any]) -> ControlResult:
    required_paths = [
        ("user_profile", "user_id"),
        ("user_profile", "goal"),
        ("scenario", "selected_scenario"),
        ("recommendation", "recommendation_id"),
        ("recommendation", "rebalance_summary"),
        ("transparency", "why_recommended"),
    ]
    missing = [
        ".".join(path)
        for path in required_paths
        if is_blank(get_path(payload, *path))
    ]
    return ControlResult(
        control_id="C008",
        control_name="Audit evidence complete",
        status="Pass" if not missing else "Fail",
        finding=(
            "Required audit evidence fields are complete."
            if not missing
            else f"Required audit evidence missing: {', '.join(missing)}."
        ),
    )


def _sum_allocation(allocation: Any) -> float | None:
    if not isinstance(allocation, Mapping) or not allocation:
        return None

    values: list[float] = []
    for value in allocation.values():
        number = as_number(value)
        if number is None:
            return None
        values.append(number)
    return sum(values)

