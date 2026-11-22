import urllib.request
import http.cookiejar
import json

cookie_jar = http.cookiejar.CookieJar()
opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cookie_jar))

def test_query(prompt, conv_id=None):
    payload = {"question": prompt}
    if conv_id:
        payload["conversation_id"] = conv_id
    req = urllib.request.Request(
        "http://localhost:3000/api/research/chat",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"}
    )
    with opener.open(req) as resp:
        return json.loads(resp.read().decode())

tests = [
    ("Dashboard Guide", "Explain all 10 ArthaSense AI modules and their methodology"),
    ("Science/Physics", "What is quantum entanglement in simple terms?"),
    ("Programming", "Explain binary search algorithm with Python code"),
    ("Live News", "What are today major news headlines?"),
    ("Live FX Rate", "What is the current USD to INR exchange rate?"),
    ("Live Weather", "What is the current weather in Bengaluru?"),
    ("Indian GDP Growth", "What is India latest GDP growth rate?"),
]

gdp_conv_id = None

for category, q in tests:
    try:
        res = test_query(q)
        if category == "Indian GDP Growth":
            gdp_conv_id = res.get("conversation_id")
        ans = res.get("answer", "")
        cits = res.get("citations", [])
        print(f"\n[{category}] Q: {q}")
        print(f"Answer: {ans[:220]}...")
        print(f"Citations ({len(cits)}):")
        for c in cits[:2]:
            cid = c.get("metadata", {}).get("citation_id", "S")
            print(f"  - [{cid}] {c.get('title')} ({c.get('source_name')})")
    except Exception as e:
        print(f"FAILED {category}: {e}")

# Test Contextual Follow-Up: Compare India's GDP with China
try:
    followup_q = "Compare it with China"
    res = test_query(followup_q, gdp_conv_id)
    print(f"\n[Context Follow-up] Q: {followup_q}")
    print(f"Answer: {res.get('answer', '')[:250]}...")
    print(f"Citations ({len(res.get('citations', []))}):")
    for c in res.get("citations", [])[:2]:
        cid = c.get("metadata", {}).get("citation_id", "S")
        print(f"  - [{cid}] {c.get('title')} ({c.get('source_name')})")
except Exception as e:
    print(f"FAILED Context Follow-up: {e}")
