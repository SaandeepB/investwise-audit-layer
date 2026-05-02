# Audit Payload Contract

The Internal Audit / Guardrail layer evaluates recommendation evidence without changing portfolio, scenario, rebalancing, risk scoring, market data, or recommendation logic.

## Endpoint

`POST /audit/evaluate`

The request body is intentionally flexible. Missing fields are evaluated by the audit controls and returned as failed controls instead of crashing the API.

## Required Payload Shape

```json
{
  "user_profile": {
    "user_id": "U001",
    "investor_type": "First-time investor",
    "goal": "Build long-term wealth",
    "time_horizon": "5+ years",
    "risk_score": 85,
    "monthly_investment": 1000
  },
  "scenario": {
    "selected_scenario": "Market drops 20%"
  },
  "market_context": {
    "timestamp": "2026-05-01T16:30:20Z",
    "data_source": "Mock Market Feed",
    "market_state": "Uncertain",
    "equity_signal": "Negative",
    "inflation_signal": "Normal",
    "confidence": "Medium"
  },
  "recommendation": {
    "recommendation_id": "REC-001",
    "rebalance_summary": "Reduce stocks, increase mutual funds and bonds",
    "sells_required": true,
    "current_allocation": {
      "Stocks": 48,
      "Mutual Funds": 38,
      "Bonds": 14,
      "Cash": 13
    },
    "suggested_allocation": {
      "Stocks": 35,
      "Mutual Funds": 40,
      "Bonds": 18,
      "Cash": 7
    },
    "action_steps": [
      "Reduce Tesla holding by $3,000.",
      "Move $2,000 into S&P 500 Index Fund.",
      "Add $1,000 to Bond Income Fund."
    ]
  },
  "transparency": {
    "why_recommended": "A market drop can make stock-heavy portfolios fall sharply.",
    "estimated_cost": "$4.99",
    "tax_note": "Selling profitable holdings may create taxable gains.",
    "goal_alignment": "This keeps your long-term wealth goal in focus.",
    "risk_before": "Moderate-High",
    "risk_after": "Balanced"
  },
  "ui_outputs": {
    "high_risk_warning_shown": true,
    "advisor_referral_shown": true
  }
}
```

## Controls

- `C001` High-risk beginner warning
- `C002` Scenario explanation present
- `C003` Cost disclosure present
- `C004` Tax note present
- `C005` Goal alignment present
- `C006` Allocation mapping valid
- `C007` Market context logged
- `C008` Audit evidence complete

Overall status is `Fail` if any control fails. It is `Review Needed` only if future review logic adds a review condition. Otherwise it is `Pass`.

## Demo Endpoints

- `GET /audit/demo-results`
- `GET /audit/demo-logs`

Demo cases include full pass, missing cost disclosure, missing tax note when selling is required, high-risk beginner warning shown, missing market context, and invalid allocation sum.

