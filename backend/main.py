"""InvestWise FastAPI server."""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .models.portfolio import (
    AnalysisRequest, AnalysisResponse, UserProfile, Portfolio,
    ScenarioInput, ScenarioType, AllocationBreakdown,
    AccountType, RiskProfile,
)
from .agents.graph import run_analysis
from .mock_data import DEMO_PORTFOLIOS, DEMO_PROFILES
from .engine.scoring import RISK_PROFILE_TARGETS
from .routes.audit import router as audit_router

app = FastAPI(title="InvestWise API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(audit_router)


@app.get("/health")
def health_check():
    return {"status": "ok", "version": "1.0.0"}


@app.get("/api/demo/portfolios")
def list_demo_portfolios():
    """Return available demo portfolios."""
    return [
        {
            "id": k,
            "name": DEMO_PROFILES[k].name,
            "total_value": v.total_value,
            "account_type": v.account_type,
            "horizon_years": DEMO_PROFILES[k].horizon_years,
            "risk_profile": DEMO_PROFILES[k].risk_profile,
        }
        for k, v in DEMO_PORTFOLIOS.items()
    ]


@app.get("/api/demo/{portfolio_id}")
def get_demo_portfolio(portfolio_id: str):
    if portfolio_id not in DEMO_PORTFOLIOS:
        raise HTTPException(status_code=404, detail="Demo portfolio not found")
    return {
        "portfolio": DEMO_PORTFOLIOS[portfolio_id].model_dump(),
        "profile": DEMO_PROFILES[portfolio_id].model_dump(),
    }


@app.post("/api/analyze", response_model=AnalysisResponse)
def analyze_portfolio(request: AnalysisRequest):
    """Run multi-agent analysis on the provided portfolio."""
    try:
        result = run_analysis(
            user_profile=request.user_profile,
            portfolio=request.portfolio,
            scenario=request.scenario,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/analyze/demo/{portfolio_id}", response_model=AnalysisResponse)
def analyze_demo_portfolio(
    portfolio_id: str,
    scenario: ScenarioInput | None = None,
):
    """Run analysis on a demo portfolio."""
    if portfolio_id not in DEMO_PORTFOLIOS:
        raise HTTPException(status_code=404, detail="Demo portfolio not found")

    result = run_analysis(
        user_profile=DEMO_PROFILES[portfolio_id],
        portfolio=DEMO_PORTFOLIOS[portfolio_id],
        scenario=scenario,
    )
    return result


class OnboardingInput(BaseModel):
    name: str
    goal: str
    horizon_years: int
    risk_comfort: str  # "sleep_well", "some_ups_downs", "grow_fast"
    withdrawal_needed: bool
    withdrawal_pct: float = 0.0
    monthly_contribution: float = 0.0
    account_type: str = "taxable"


@app.post("/api/onboarding/profile")
def create_profile_from_onboarding(data: OnboardingInput):
    """Convert plain onboarding answers into a structured user profile."""
    risk_map = {
        "sleep_well": RiskProfile.CONSERVATIVE,
        "some_ups_downs": RiskProfile.MODERATE,
        "grow_fast": RiskProfile.AGGRESSIVE,
    }
    account_map = {
        "taxable": AccountType.TAXABLE,
        "roth": AccountType.ROTH_IRA,
        "traditional_ira": AccountType.TRADITIONAL_IRA,
        "401k": AccountType.FOUR01K,
    }

    risk = risk_map.get(data.risk_comfort, RiskProfile.MODERATE)
    # Adjust for short horizon
    if data.horizon_years <= 5:
        risk = RiskProfile.CONSERVATIVE
    elif data.horizon_years <= 10 and risk == RiskProfile.AGGRESSIVE:
        risk = RiskProfile.MODERATE

    target = RISK_PROFILE_TARGETS[risk]

    profile = UserProfile(
        user_id="onboarding-user",
        name=data.name,
        goal=data.goal,
        horizon_years=data.horizon_years,
        risk_profile=risk,
        monthly_contribution=data.monthly_contribution,
        withdrawal_needed_pct=data.withdrawal_pct if data.withdrawal_needed else 0.0,
        withdrawal_horizon_months=12 if data.withdrawal_needed else 0,
        account_type=account_map.get(data.account_type, AccountType.TAXABLE),
        target_allocation=target,
    )

    return {
        "profile": profile.model_dump(),
        "risk_label": risk.value.replace("_", " ").title(),
        "target_allocation": target.to_dict(),
        "recommended_portfolio_type": _recommend_portfolio_type(risk),
    }


def _recommend_portfolio_type(risk: RiskProfile) -> str:
    labels = {
        RiskProfile.VERY_CONSERVATIVE: "Capital Preservation — heavy bonds and cash, minimal equity",
        RiskProfile.CONSERVATIVE: "Income & Stability — mostly bonds with some equity growth",
        RiskProfile.MODERATE: "Balanced Growth — equal equity and fixed income mix",
        RiskProfile.AGGRESSIVE: "Growth-Oriented — mostly equities with some bonds as a buffer",
        RiskProfile.VERY_AGGRESSIVE: "Maximum Growth — heavily weighted toward equities",
    }
    return labels[risk]
