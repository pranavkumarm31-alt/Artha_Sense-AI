import json
import os
import sys

sys.path.insert(0, r"E:\POME\Artha_Sense-AI\python-service")
os.environ["DATABASE_URL"] = "postgresql://arthasense:cdf2c42289c8b2f671ad028367f6716a4ae24e54f58c3c8f@127.0.0.1:55432/arthasense"

from app.decision_support import get_predictive_intelligence

res = get_predictive_intelligence()
print("Predictive intelligence count:", len(res["forecasts"]))
for f in res["forecasts"]:
    print(f"\n--- {f['indicator_code']} ({f['indicator_name']}) ---")
    print(f"Model: {f['model_name']}, Obs used: {f['observations_used']}, Metrics: {f['metrics']}")
    for pt in f["forecast_points"]:
        print(f"  {pt['observation_period']} ({pt['observation_start']}): val={pt['value']}, CI=[{pt['lower_bound']}, {pt['upper_bound']}]")
