import sys
sys.path.insert(0, 'python-service')
from app.database import connect

with connect() as conn:
    for code in ['iip_growth', 'iip_mining_index', 'iip_manufacturing_index', 'iip_electricity_index', 'gva_industry_growth']:
        count = conn.execute(
            'SELECT COUNT(*) as c FROM economic_observations o JOIN economic_indicators i ON i.id = o.indicator_id WHERE i.metric_code = %s',
            (code,)
        ).fetchone()['c']
        latest = conn.execute(
            'SELECT o.observation_period, o.value, i.unit FROM economic_observations o JOIN economic_indicators i ON i.id = o.indicator_id WHERE i.metric_code = %s ORDER BY o.observation_start DESC LIMIT 2',
            (code,)
        ).fetchall()
        lat_str = ', '.join([f"{row['observation_period']}: {row['value']} {row['unit']}" for row in latest])
        print(f'{code}: {count} rows | Latest: {lat_str}')
