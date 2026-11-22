import urllib.parse
import xml.etree.ElementTree as ET
import httpx

topics = [
    "artificial intelligence",
    "cricket match India",
    "stock market Sensex Nifty",
    "USD INR exchange rate",
    "weather Bengaluru",
]

for topic in topics:
    url = f"https://news.google.com/rss/search?q={urllib.parse.quote(topic)}&hl=en-IN&gl=IN&ceid=IN:en"
    try:
        r = httpx.get(url, timeout=5.0)
        root = ET.fromstring(r.text)
        items = root.find("channel").findall("item")
        print(f"Topic: {topic} -> Found {len(items)} items")
        if items:
            item = items[0]
            print(f"  Title: {item.find('title').text}")
            print(f"  PubDate: {item.find('pubDate').text}")
    except Exception as e:
        print(f"Topic: {topic} -> Error: {e}")
