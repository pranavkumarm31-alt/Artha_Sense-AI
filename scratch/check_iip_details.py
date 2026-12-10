import sys
sys.path.insert(0, 'python-service')
from app.database import connect

with connect() as conn:
    for code in ['iip_mining_index', 'iip_manufacturing_index', 'iip_electricity_index']:
        rows = conn.execute(
            'SELECT o.observation_period, o.observation_start, o.value FROM economic_observations o JOIN economic_indicators i ON i.id = o.indicator_id WHERE i.metric_code = %s ORDER BY o.observation_start DESC LIMIT 14',
            (code,)
        ).fetchall()
        print(f"=== {code} ===")
        for r in rows[:6]:
            print(f"  {r['observation_period']} ({r['observation_start']}): {r['value']}")
        # Compare Mar 2026 with Mar 2025 (12 months ago)
        latest = rows[0]
        prev_month = rows[1]
        yoy = rows[12] if len(rows) > 12 else None
        mom_growth = ((float(latest['value']) - float(prev_month['value'])) / float(prev_month['value'])) * 100
        print(f"  MoM: {mom_growth:+.2f}%")
        if yoy:
            yoy_growth = ((float(latest['value']) - float(yoy['value'])) / float(yoy['value'])) * 100
            print(f"  YoY ({yoy['observation_period']}): {yoy_growth:+.2f}%")
