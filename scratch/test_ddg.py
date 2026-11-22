import re
import urllib.parse
import httpx

headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
url = "https://html.duckduckgo.com/html/?q=" + urllib.parse.quote("latest developments in artificial intelligence")
try:
    r = httpx.get(url, headers=headers, timeout=6.0)
    print("DDG status:", r.status_code)
    results = re.findall(r'<a class="result__url" href="([^"]+)">(.*?)</a>', r.text)
    print("Results:", len(results))
    if results:
        print("First:", results[0])
except Exception as e:
    print("DDG error:", e)
