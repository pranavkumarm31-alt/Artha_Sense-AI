import sys
sys.path.insert(0, r"E:\POME\Artha_Sense-AI\python-service")
import os
os.environ["DATABASE_URL"] = "postgresql://arthasense:cdf2c42289c8b2f671ad028367f6716a4ae24e54f58c3c8f@127.0.0.1:55432/arthasense"

from app.state_forecasting import generate_state_forecast

for st in ["MH", "TN", "UP", "KA", "GJ"]:
    res = generate_state_forecast(st, "gsdp_growth", 3, "auto")
    print(f"\n=== {res['state_name']} ({st}) ===")
    print(f"Model: {res['model_name']} | MAE: {res['validation_mae']}% | RMSE: {res['validation_rmse']}% | Sample: {res['sample_size']}")
    print(f"Latest Observation: {res['latest_actual_period']} = {res['latest_actual_value']}% ({res['latest_observation_type']})")
    for pt in res["forecast_series"]:
        print(f"  {pt['financial_year']}: {pt['forecast_value']}% | 95% CI: [{pt['lower_bound']}%, {pt['upper_bound']}%] | Pred Int: [{pt['prediction_lower_bound']}%, {pt['prediction_upper_bound']}%] | Type: {pt['observation_type']}")
