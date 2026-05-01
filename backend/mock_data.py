"""Demo portfolios and user profiles for hackathon demo."""
from .models.portfolio import (
    Portfolio, Holding, UserProfile, AllocationBreakdown,
    AssetClass, AssetType, AccountType, RiskProfile, ScenarioType,
)

DEMO_PORTFOLIOS = {
    "aggressive_tech": Portfolio(
        user_id="demo-1",
        account_type=AccountType.TAXABLE,
        total_value=125_000,
        holdings=[
            Holding(symbol="AAPL", name="Apple Inc.", asset_type=AssetType.STOCK, asset_class=AssetClass.US_EQUITY, current_value=28_000, cost_basis=18.0, quantity=145),
            Holding(symbol="MSFT", name="Microsoft Corp.", asset_type=AssetType.STOCK, asset_class=AssetClass.US_EQUITY, current_value=22_000, cost_basis=180.0, quantity=65),
            Holding(symbol="AMZN", name="Amazon.com Inc.", asset_type=AssetType.STOCK, asset_class=AssetClass.US_EQUITY, current_value=18_500, cost_basis=95.0, quantity=105),
            Holding(symbol="NVDA", name="NVIDIA Corp.", asset_type=AssetType.STOCK, asset_class=AssetClass.US_EQUITY, current_value=15_000, cost_basis=50.0, quantity=150),
            Holding(symbol="VXUS", name="Vanguard Total Intl Stock ETF", asset_type=AssetType.ETF, asset_class=AssetClass.INTL_EQUITY, current_value=9_000, cost_basis=54.0, quantity=166),
            Holding(symbol="BND", name="Vanguard Total Bond Market ETF", asset_type=AssetType.ETF, asset_class=AssetClass.BOND, current_value=8_500, cost_basis=76.0, quantity=112),
            Holding(symbol="SPAXX", name="Fidelity Money Market", asset_type=AssetType.CASH, asset_class=AssetClass.CASH, current_value=5_000, cost_basis=1.0, quantity=5000),
            Holding(symbol="VNQ", name="Vanguard Real Estate ETF", asset_type=AssetType.ETF, asset_class=AssetClass.REAL_ESTATE, current_value=7_000, cost_basis=82.0, quantity=74),
            Holding(symbol="GSG", name="iShares Commodity ETF", asset_type=AssetType.ETF, asset_class=AssetClass.COMMODITY, current_value=12_000, cost_basis=16.0, quantity=640),
        ],
    ),
    "balanced_retirement": Portfolio(
        user_id="demo-2",
        account_type=AccountType.TRADITIONAL_IRA,
        total_value=89_000,
        holdings=[
            Holding(symbol="FXAIX", name="Fidelity 500 Index Fund", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.US_EQUITY, current_value=31_000, cost_basis=120.0, quantity=207, expense_ratio=0.015),
            Holding(symbol="FZILX", name="Fidelity Intl Index Fund", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.INTL_EQUITY, current_value=12_500, cost_basis=12.0, quantity=917, expense_ratio=0.0),
            Holding(symbol="FXNAX", name="Fidelity US Bond Index Fund", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.BOND, current_value=28_000, cost_basis=11.0, quantity=2200, expense_ratio=0.025),
            Holding(symbol="SPAXX", name="Fidelity Money Market", asset_type=AssetType.CASH, asset_class=AssetClass.CASH, current_value=10_000, cost_basis=1.0, quantity=10000),
            Holding(symbol="FSRNX", name="Fidelity Real Estate Index Fund", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.REAL_ESTATE, current_value=7_500, cost_basis=13.0, quantity=500, expense_ratio=0.07),
        ],
    ),
    "conservative_near_retirement": Portfolio(
        user_id="demo-3",
        account_type=AccountType.ROTH_IRA,
        total_value=245_000,
        holdings=[
            Holding(symbol="VTSAX", name="Vanguard Total Stock Market", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.US_EQUITY, current_value=49_000, cost_basis=55.0, quantity=762, expense_ratio=0.04),
            Holding(symbol="VTIAX", name="Vanguard Total Intl Stock", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.INTL_EQUITY, current_value=18_000, cost_basis=26.0, quantity=600, expense_ratio=0.11),
            Holding(symbol="VBTLX", name="Vanguard Total Bond Market", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.BOND, current_value=98_000, cost_basis=10.5, quantity=8380, expense_ratio=0.05),
            Holding(symbol="VMFXX", name="Vanguard Federal Money Market", asset_type=AssetType.CASH, asset_class=AssetClass.CASH, current_value=65_000, cost_basis=1.0, quantity=65000),
            Holding(symbol="VGSLX", name="Vanguard Real Estate Index", asset_type=AssetType.MUTUAL_FUND, asset_class=AssetClass.REAL_ESTATE, current_value=15_000, cost_basis=120.0, quantity=107, expense_ratio=0.12),
        ],
    ),
}

DEMO_PROFILES = {
    "demo-1": UserProfile(
        user_id="demo-1",
        name="Alex (Young Professional)",
        goal="retirement",
        horizon_years=30,
        risk_profile=RiskProfile.AGGRESSIVE,
        monthly_contribution=1_500,
        withdrawal_needed_pct=0.0,
        withdrawal_horizon_months=0,
        account_type=AccountType.TAXABLE,
        target_allocation=AllocationBreakdown(
            us_equity=55, intl_equity=20, bond=15, cash=3, real_estate=5, commodity=2
        ),
    ),
    "demo-2": UserProfile(
        user_id="demo-2",
        name="Jamie (Mid-career Saver)",
        goal="retirement",
        horizon_years=18,
        risk_profile=RiskProfile.MODERATE,
        monthly_contribution=800,
        withdrawal_needed_pct=0.0,
        withdrawal_horizon_months=0,
        account_type=AccountType.TRADITIONAL_IRA,
        target_allocation=AllocationBreakdown(
            us_equity=45, intl_equity=15, bond=30, cash=5, real_estate=5, commodity=0
        ),
    ),
    "demo-3": UserProfile(
        user_id="demo-3",
        name="Morgan (Near Retirement)",
        goal="retirement",
        horizon_years=4,
        risk_profile=RiskProfile.CONSERVATIVE,
        monthly_contribution=500,
        withdrawal_needed_pct=20.0,
        withdrawal_horizon_months=12,
        account_type=AccountType.ROTH_IRA,
        target_allocation=AllocationBreakdown(
            us_equity=35, intl_equity=10, bond=45, cash=10, real_estate=0, commodity=0
        ),
    ),
}
