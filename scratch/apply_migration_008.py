import sys
sys.path.insert(0, r"E:\POME\Artha_Sense-AI\python-service")
import os
os.environ["DATABASE_URL"] = "postgresql://arthasense:cdf2c42289c8b2f671ad028367f6716a4ae24e54f58c3c8f@127.0.0.1:55432/arthasense"

from app.database import migrate, connect

applied = migrate()
print("Applied migrations:", applied)

with connect() as conn:
    with conn.cursor() as cur:
        cur.execute("SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'state_economic_observations';")
        cols = [r['column_name'] for r in cur.fetchall()]
        print("state_economic_observations columns:", cols)
        assert 'observation_type' in cols, "observation_type column missing"
print("Migration 008 successfully applied!")
