import urllib.request
import json

indicators = ['gdp_real_growth', 'cpi_inflation', 'wpi_inflation', 'iip_growth']

for ind in indicators:
    horizon = 2 if ind == 'gdp_real_growth' else 3
    # 1. Test history
    h_url = f'http://localhost:3000/api/forecasts?indicator={ind}&view=history&model=naive'
    req = urllib.request.Request(h_url)
    try:
        with urllib.request.urlopen(req) as resp:
            h_data = json.loads(resp.read().decode())
            print(f'{ind} [history]: status={resp.status}, hist_pts={len(h_data.get("historical", []))}, fc_pts={len(h_data.get("forecasts", []))}')
    except Exception as e:
        print(f'{ind} [history] FAIL:', e)

    # 2. Test compare
    c_url = f'http://localhost:3000/api/forecasts?indicator={ind}&view=compare'
    req = urllib.request.Request(c_url)
    try:
        with urllib.request.urlopen(req) as resp:
            c_data = json.loads(resp.read().decode())
            print(f'{ind} [compare]: status={resp.status}, models={len(c_data.get("models", []))}')
    except Exception as e:
        print(f'{ind} [compare] FAIL:', e)

    # 3. Test generate
    g_body = json.dumps({'indicator_code': ind, 'model': 'naive', 'horizon': horizon, 'persist': False}).encode()
    req = urllib.request.Request('http://localhost:3000/api/forecasts', data=g_body, headers={'Content-Type': 'application/json'}, method='POST')
    try:
        with urllib.request.urlopen(req) as resp:
            g_data = json.loads(resp.read().decode())
            print(f'{ind} [generate]: status={resp.status}, forecasts={len(g_data.get("forecasts", []))}')
    except Exception as e:
        print(f'{ind} [generate] FAIL:', e)
