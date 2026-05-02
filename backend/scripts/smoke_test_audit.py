"""Smoke test for the audit guardrail layer."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.audit.guardrail_agent import evaluate_recommendation
from backend.audit.mock_audit_payloads import DEMO_AUDIT_PAYLOADS


def main() -> int:
    statuses: list[str] = []

    for demo in DEMO_AUDIT_PAYLOADS:
        payload = demo["payload"]
        result = evaluate_recommendation(payload)
        statuses.append(result.overall_status)

        print(
            " | ".join(
                [
                    f"user_id={payload.get('user_profile', {}).get('user_id')}",
                    f"scenario={payload.get('scenario', {}).get('selected_scenario')}",
                    f"expected_issue={demo['expected_issue']}",
                    f"overall_status={result.overall_status}",
                ]
            )
        )

    has_pass = any(status == "Pass" for status in statuses)
    has_fail = any(status == "Fail" for status in statuses)

    if not has_pass or not has_fail:
        print("Smoke test failed: expected at least one Pass and at least one Fail case.")
        return 1

    print("Smoke test passed: audit demos include Pass and Fail outcomes.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

