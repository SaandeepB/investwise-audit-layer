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
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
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
