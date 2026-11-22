import os
import sys
import json
from datetime import datetime

# Set up path to import app modules
sys.path.insert(0, r"E:\POME\Artha_Sense-AI\python-service")

os.environ["DATABASE_URL"] = "postgresql://arthasense:cdf2c42289c8b2f671ad028367f6716a4ae24e54f58c3c8f@127.0.0.1:55432/arthasense"
os.environ["INTELLIGENCE_API_TOKEN"] = "PkeLaXb5pGszFh-nTKyDoEcyqQSl2_6nHdnnRRxsLI0"

from app.database import connect
from app.state_forecasting import generate_state_forecast
from app.decision_support import state_comparison
from app.state_data import list_available_states, get_state_observations

def test_state_intelligence():
    print("=== 1. VERIFYING INGESTED STATE OBSERVATIONS IN DATABASE ===")
    with connect() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT state_code, state_name, COUNT(*) as fy_count,
                       MIN(financial_year) as min_fy, MAX(financial_year) as max_fy,
                       AVG(gsdp_growth_rate) as avg_growth,
                       MAX(gsdp_constant_crore) as latest_constant_crore,
                       MAX(gsdp_current_crore) as latest_current_crore
                FROM state_economic_observations
                GROUP BY state_code, state_name
                ORDER BY state_code;
            """)
            rows = cur.fetchall()
            for r in rows:
                print(f"State: {r['state_name']} ({r['state_code']}): {r['fy_count']} FYs ({r['min_fy']} to {r['max_fy']}) | Avg Growth: {r['avg_growth']:.2f}% | Latest Constant GSDP: Rs {r['latest_constant_crore']:,.0f} Cr | Latest Current GSDP: Rs {r['latest_current_crore']:,.0f} Cr")
            
            assert len(rows) == 5, f"Expected 5 states, got {len(rows)}"

    print("\n=== 2. TESTING STATE FORECASTING ENGINE FOR ALL 5 STATES ===")
    states = ["MH", "TN", "UP", "KA", "GJ"]
    indicators = ["gsdp_growth", "gsdp_constant", "gsdp_current"]
    
    for st in states:
        for ind in indicators:
            res = generate_state_forecast(st, indicator=ind, horizon=3, model_name="auto")
            print(f"[{st}] {ind:15} | Model: {res['model_name']:<30} | Horizon: {res['forecast_horizon_years']} FYs | MAPE: {res['validation_mape']:.2f}% | Latest Actual: {res['latest_actual_period']} ({res['latest_actual_value']:.2f})")
            for fp in res["forecast_series"]:
                print(f"    -> FY {fp['financial_year']}: Forecast = {fp['forecast_value']:.2f} | 95% CI = [{fp['lower_bound']:.2f}, {fp['upper_bound']:.2f}]")
            assert len(res["forecast_series"]) == 3, f"Expected 3 forecast points for {st} {ind}"
            assert res["forecast_series"][0]["financial_year"] == "2024-25"
            assert res["forecast_series"][1]["financial_year"] == "2025-26"
            assert res["forecast_series"][2]["financial_year"] == "2026-27"

    print("\n=== 3. TESTING STATE COMPARISON ENGINE ===")
    comp_gsdp = state_comparison(["Maharashtra", "Tamil Nadu", "Uttar Pradesh", "Karnataka", "Gujarat"], "gsdp_growth")
    print(f"Comparison (gsdp_growth) Status: {comp_gsdp['status']}")
    assert comp_gsdp["status"] == "available"
    assert comp_gsdp["ranked_states"] is not None
    assert len(comp_gsdp["ranked_states"]) == 5
    for ranked in comp_gsdp["ranked_states"]:
        print(f"  Ranked: {ranked['state_name']} ({ranked['state_code']}) - Real Growth: {ranked['growth_rate']:.2f}% | GSDP: Rs {ranked['constant_crore']:,.0f} Cr | Share of GDP: {ranked['share_of_gdp_pct']:.1f}%")

    # Honest handling for non-disaggregated series
    comp_cpi = state_comparison(["Maharashtra", "Gujarat"], "cpi_inflation")
    print(f"\nComparison (cpi_inflation) Status: {comp_cpi['status']}")
    assert comp_cpi["status"] == "state_data_unavailable"
    print(f"Message: {comp_cpi['message'][:120]}...")

    print("\n=== ALL STATE INTELLIGENCE & FORECASTING VERIFICATION PASSED SUCCESSFULLY ===")

if __name__ == "__main__":
    test_state_intelligence()
