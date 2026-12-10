import sys
sys.path.insert(0, 'python-service')
from app.database import connect

def get_iip_sector_breakdown():
    sectors = {
        'mining': 'iip_mining_index',
        'manufacturing': 'iip_manufacturing_index',
        'electricity': 'iip_electricity_index'
    }
    results = {}
    with connect() as conn:
        for name, code in sectors.items():
            rows = conn.execute(
                """
                SELECT o.observation_period, o.observation_start, o.value, i.name, i.unit,
                       ds.name as source_name, ds.url as source_url
                FROM economic_observations o
                JOIN economic_indicators i ON i.id = o.indicator_id
                JOIN data_sources ds ON ds.id = o.source_id
                WHERE i.metric_code = %s
                ORDER BY o.observation_start DESC LIMIT 14
                """,
                (code,)
            ).fetchall()
            if len(rows) >= 2:
                latest = rows[0]
                prev = rows[1]
                yoy = rows[12] if len(rows) > 12 else None
                latest_val = float(latest['value'])
                prev_val = float(prev['value'])
                mom_pct = ((latest_val - prev_val) / prev_val) * 100
                yoy_pct = (((latest_val - float(yoy['value'])) / float(yoy['value'])) * 100) if yoy else None
                direction = "accelerating" if mom_pct > 5.0 else ("slowing" if mom_pct < 0 else "steady")
                results[name] = {
                    "sector": name.title(),
                    "indicator_code": code,
                    "indicator_name": latest['name'],
                    "latest_period": latest['observation_period'],
                    "latest_value": latest_val,
                    "unit": latest['unit'],
                    "prev_period": prev['observation_period'],
                    "prev_value": prev_val,
                    "mom_pct": round(mom_pct, 2),
                    "yoy_period": yoy['observation_period'] if yoy else None,
                    "yoy_value": float(yoy['value']) if yoy else None,
                    "yoy_pct": round(yoy_pct, 2) if yoy_pct is not None else None,
                    "direction": direction,
                    "source_name": latest['source_name'],
                    "source_url": latest['source_url']
                }
    return results

print(get_iip_sector_breakdown())
