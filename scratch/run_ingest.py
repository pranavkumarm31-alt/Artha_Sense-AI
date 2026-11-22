import sys
sys.path.insert(0, r"E:\POME\Artha_Sense-AI\python-service")
import os
os.environ["DATABASE_URL"] = "postgresql://arthasense:cdf2c42289c8b2f671ad028367f6716a4ae24e54f58c3c8f@127.0.0.1:55432/arthasense"

from app.state_data import ingest_official_state_data, list_available_states, get_state_observations

count = ingest_official_state_data()
print(f"Ingested {count} state observations.")

states = list_available_states()
for s in states:
    obs = get_state_observations(s["state_code"])
    print(f"{s['state_name']} ({s['state_code']}): {len(obs)} FYs ({obs[0]['financial_year']} to {obs[-1]['financial_year']}) - Latest Type: {obs[-1]['observation_type']} - Growth: {obs[-1]['gsdp_growth_rate']}%")
