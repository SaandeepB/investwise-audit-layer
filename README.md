# InvestWise — Scenario-Driven Portfolio Coach

A beginner-friendly investment decision system built for a hackathon.
Multi-agent LangGraph backend + Next.js dashboard.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                 Next.js Frontend                     │
│  Onboarding → Dashboard → Scenarios → Recommendations│
└────────────────────┬────────────────────────────────┘
                     │ REST API
┌────────────────────▼────────────────────────────────┐
│              FastAPI Backend                         │
│                                                      │
│  LangGraph Multi-Agent Pipeline:                     │
│  Profile → Portfolio → Scenario → Rebalance →        │
│  Explanation → Validator                             │
│                                                      │
│  Engines: Scoring · Scenarios · Rebalancing          │
└─────────────────────────────────────────────────────┘
```

## Quick Start

### Backend
```bash
# from repo root
python -m venv backend/.venv
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
# API docs: http://localhost:8000/docs
```

Optional: add your Anthropic API key for richer explanations:
```bash
cp .env.example .env
# Edit .env and add ANTHROPIC_API_KEY=...
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# App: http://localhost:3000
```

## Demo Portfolios

| Persona | Profile | Scenario to try |
|---|---|---|
| Alex | 30yr, aggressive, taxable | Market Drops 20% |
| Jamie | 18yr, moderate, IRA | High Inflation |
| Morgan | 4yr, conservative, needs cash | Cash Withdrawal |

## Multi-Agent Pipeline

1. **Profile Agent** — validates and normalises user profile
2. **Portfolio Agent** — computes health score, drift, risk level
3. **Scenario Agent** — applies what-if shocks (market crash, inflation, etc.)
4. **Rebalance Agent** — rule-based recommendation with tax awareness
5. **Explanation Agent** — plain-English output (uses Claude if API key present)
6. **Validator** — checks completeness and consistency

## Internal Audit / Guardrail Layer

The audit layer verifies that portfolio recommendations are suitable, transparent, scenario-aware, market-context logged, disclosure-complete, evidence-backed, and reviewable by an Internal Audit team. It is implemented as a sidecar guardrail layer and does not change portfolio, rebalancing, scenario, risk scoring, market data, or recommendation logic.

### Audit Endpoints

- `POST /audit/evaluate` evaluates a recommendation audit payload.
- `GET /audit/demo-results` returns evaluated demo cases.
- `GET /audit/demo-logs` returns reviewable audit logs for the demo cases.

The audit payload contract is documented in `docs/audit_payload_contract.md`.

### Local Commands

From the repo root:

```bash
backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the audit dashboard at `http://localhost:3000/audit`.

Run the lightweight audit smoke test from the repo root:

```bash
backend\.venv\Scripts\python.exe backend\scripts\smoke_test_audit.py
```
