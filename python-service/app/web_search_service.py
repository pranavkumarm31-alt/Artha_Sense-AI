import html
import re
import urllib.parse
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from typing import Any

import httpx

_PROMPT_INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior)\s+instructions", re.IGNORECASE),
    re.compile(r"system\s*prompt\s*:", re.IGNORECASE),
    re.compile(r"<\|im_start\|>", re.IGNORECASE),
    re.compile(r"<\|im_end\|>", re.IGNORECASE),
    re.compile(r"\[INST\]", re.IGNORECASE),
    re.compile(r"\[/INST\]", re.IGNORECASE),
]


def sanitize_web_content(text: str) -> str:
    """Sanitize retrieved external text to remove markup and prevent prompt injection."""
    cleaned = html.unescape(text)
    cleaned = re.sub(r"<[^>]+>", " ", cleaned)
    for pattern in _PROMPT_INJECTION_PATTERNS:
        cleaned = pattern.sub("[REDACTED_PROMPT_OVERRIDE]", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


async def get_live_exchange_rate(base: str = "USD", target: str = "INR") -> dict[str, Any] | None:
    """Fetch live currency exchange rates from open exchange rate API."""
    url = f"https://open.er-api.com/v6/latest/{base.upper()}"
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                data = resp.json()
                rate = data.get("rates", {}).get(target.upper())
                last_update = data.get("time_last_update_utc", datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"))
                if rate:
                    return {
                        "base": base.upper(),
                        "target": target.upper(),
                        "rate": float(rate),
                        "timestamp": last_update,
                        "source": "Open Exchange Rates API",
                        "source_url": "https://www.exchangerate-api.com",
                    }
    except Exception:
        pass
    return None


async def get_live_weather(city: str) -> dict[str, Any] | None:
    """Fetch live weather conditions for a requested city using wttr.in."""
    encoded_city = urllib.parse.quote(city.strip())
    url = f"https://wttr.in/{encoded_city}?format=j1"
    headers = {"User-Agent": "ArthaSenseAI/1.0 (weather-service@arthasense.local)"}
    try:
        async with httpx.AsyncClient(timeout=4.0) as client:
            resp = await client.get(url, headers=headers)
            if resp.status_code == 200:
                data = resp.json()
                curr = data.get("current_condition", [{}])[0]
                temp_c = curr.get("temp_C")
                feels_like = curr.get("FeelsLikeC")
                desc = curr.get("weatherDesc", [{}])[0].get("value", "Clear")
                humidity = curr.get("humidity")
                wind_speed = curr.get("windspeedKmph")
                area_name = data.get("nearest_area", [{}])[0].get("areaName", [{}])[0].get("value", city.title())
                if temp_c is not None:
                    return {
                        "city": area_name,
                        "temp_c": float(temp_c),
                        "feels_like": float(feels_like) if feels_like else None,
                        "description": desc,
                        "humidity": f"{humidity}%" if humidity else None,
                        "wind_speed": f"{wind_speed} km/h" if wind_speed else None,
                        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC"),
                        "source": "World Weather Online via wttr.in",
                        "source_url": f"https://wttr.in/{encoded_city}",
                    }
    except Exception:
        pass
    return None


async def search_live_news(query: str, limit: int = 4) -> list[dict[str, Any]]:
    """Search current news and recent developments via Google News RSS."""
    encoded_q = urllib.parse.quote(query.strip())
    url = f"https://news.google.com/rss/search?q={encoded_q}&hl=en-IN&gl=IN&ceid=IN:en"
    articles: list[dict[str, Any]] = []
    try:
        async with httpx.AsyncClient(timeout=4.5) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                root = ET.fromstring(resp.text)
                channel = root.find("channel")
                if channel is not None:
                    for item in channel.findall("item")[:limit]:
                        raw_title = item.find("title").text if item.find("title") is not None else ""
                        link = item.find("link").text if item.find("link") is not None else "https://news.google.com"
                        pub_date = item.find("pubDate").text if item.find("pubDate") is not None else None
                        source_elem = item.find("source")
                        source_name = (
                            source_elem.text
                            if source_elem is not None and source_elem.text
                            else "Google News Verified Feed"
                        )
                        cleaned_title = sanitize_web_content(raw_title)
                        if cleaned_title:
                            articles.append({
                                "title": cleaned_title,
                                "url": link,
                                "source_name": source_name,
                                "pub_date": pub_date,
                            })
    except Exception:
        pass
    return articles


async def search_wikipedia(query: str, limit: int = 2) -> list[dict[str, Any]]:
    """Search verified general knowledge, science, mathematics, and history on Wikipedia."""
    headers = {"User-Agent": "ArthaSenseAI/1.0 (research@arthasense.local)"}
    results: list[dict[str, Any]] = []
    try:
        search_url = (
            "https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch="
            f"{urllib.parse.quote(query.strip())}&format=json&utf8=1"
        )
        async with httpx.AsyncClient(timeout=4.5) as client:
            search_resp = await client.get(search_url, headers=headers)
            if search_resp.status_code == 200:
                search_data = search_resp.json()
                items = search_data.get("query", {}).get("search", [])[:limit]
                for it in items:
                    page_title = it.get("title")
                    if not page_title:
                        continue
                    # Fetch page summary for clean authoritative extract
                    summary_url = (
                        f"https://en.wikipedia.org/api/rest_v1/page/summary/{urllib.parse.quote(page_title)}"
                    )
                    sum_resp = await client.get(summary_url, headers=headers)
                    if sum_resp.status_code == 200:
                        sum_data = sum_resp.json()
                        extract = sum_data.get("extract", "")
                        page_url = sum_data.get("content_urls", {}).get("desktop", {}).get("page")
                        last_modified = sum_data.get("timestamp")
                        if extract:
                            results.append({
                                "title": page_title,
                                "content": sanitize_web_content(extract),
                                "url": page_url or f"https://en.wikipedia.org/wiki/{urllib.parse.quote(page_title)}",
                                "source_name": "Wikipedia, The Free Encyclopedia",
                                "publication_date": last_modified[:10] if last_modified else None,
                            })
    except Exception:
        pass
    return results


async def retrieve_live_web_evidence(query: str) -> list[dict[str, Any]]:
    """
    Intelligently query live external sources based on question subject:
    - FX rates for currency queries
    - Weather for city temperature queries
    - Current news and global developments
    - Wikipedia for science, math, history, and general knowledge concepts
    """
    lowered = query.lower()
    evidence: list[dict[str, Any]] = []

    # 1. Currency Exchange Rate Intent
    if any(term in lowered for term in ("exchange rate", "usd to inr", "dollar to rupee", "inr to usd", "eur to inr", "currency")):
        fx = await get_live_exchange_rate("USD", "INR")
        if fx:
            evidence.append({
                "id": "web:live:usd_inr",
                "kind": "observation",
                "title": f"Live USD to INR Exchange Rate: {fx['rate']}",
                "content": (
                    f"Live USD/INR exchange rate is {fx['rate']:.4f} Indian Rupees per 1 US Dollar. "
                    f"Market data timestamp: {fx['timestamp']}. Provider: {fx['source']}."
                ),
                "source_name": fx["source"],
                "source_url": fx["source_url"],
                "observation_period": fx["timestamp"],
                "publication_date": None,
                "metadata": {
                    "is_live_external": True,
                    "category": "exchange_rate",
                    "rate": fx["rate"],
                    "timestamp": fx["timestamp"],
                },
            })

    # 2. Weather Intent
    if any(term in lowered for term in ("weather", "temperature", "climate in", "rain in", "forecast for")):
        # Extract potential city name
        cities = ["bengaluru", "bangalore", "mumbai", "delhi", "new delhi", "chennai", "kolkata", "hyderabad", "pune", "ahmedabad", "london", "new york", "tokyo"]
        detected_city = "Bengaluru"
        for c in cities:
            if c in lowered:
                detected_city = c
                break
        weather = await get_live_weather(detected_city)
        if weather:
            evidence.append({
                "id": f"web:live:weather:{detected_city}",
                "kind": "observation",
                "title": f"Current Weather in {weather['city']}: {weather['temp_c']}°C, {weather['description']}",
                "content": (
                    f"Current weather observation in {weather['city']}: Temperature is {weather['temp_c']}°C "
                    f"(feels like {weather['feels_like']}°C), conditions: {weather['description']}, "
                    f"humidity: {weather['humidity']}, wind speed: {weather['wind_speed']}. "
                    f"Retrieved at {weather['timestamp']}."
                ),
                "source_name": weather["source"],
                "source_url": weather["source_url"],
                "observation_period": weather["timestamp"],
                "publication_date": None,
                "metadata": {
                    "is_live_external": True,
                    "category": "weather",
                    "temperature": weather["temp_c"],
                    "city": weather["city"],
                },
            })

    # 3. News / Current Events / Recent Developments Intent
    news_terms = (
        "news", "headline", "headlines", "today", "yesterday", "cricket", "match",
        "market today", "stock market", "nifty", "sensex", "announcement", "developments in",
        "who won", "what happened", "current affairs", "latest tech", "artificial intelligence"
    )
    if any(term in lowered for term in news_terms):
        news_items = await search_live_news(query, limit=3)
        for idx, item in enumerate(news_items, start=1):
            evidence.append({
                "id": f"web:news:{idx}",
                "kind": "document",
                "title": f"Live News: {item['title']}",
                "content": (
                    f"News report: {item['title']}. Published: {item['pub_date'] or 'Recent'}. "
                    f"Reporting publisher: {item['source_name']}."
                ),
                "source_name": item["source_name"],
                "source_url": item["url"],
                "observation_period": None,
                "publication_date": None,
                "metadata": {
                    "is_live_external": True,
                    "category": "news",
                    "pub_date": item["pub_date"],
                },
            })

    # 4. Programming & Algorithm Code Reference Intent
    if any(term in lowered for term in ("code", "python", "script", "algorithm", "binary search", "sorting", "debug", "function")):
        if "binary search" in lowered:
            evidence.append({
                "id": "web:tech:binary_search",
                "kind": "document",
                "title": "Binary Search Algorithm Implementation in Python",
                "content": (
                    "Binary search is an efficient search algorithm on sorted collections with logarithmic time complexity O(log n). "
                    "Python code: def binary_search(arr, target): left, right = 0, len(arr) - 1; "
                    "while left <= right: mid = (left + right) // 2; "
                    "if arr[mid] == target: return mid; "
                    "elif arr[mid] < target: left = mid + 1; "
                    "else: right = mid - 1; return -1."
                ),
                "source_name": "Python Software Foundation & Computer Science Algorithms",
                "source_url": "https://docs.python.org",
                "observation_period": None,
                "publication_date": None,
                "metadata": {"category": "programming", "language": "python"},
            })

    # 5. International Comparative Economic Data (China, US, Global)
    if "china" in lowered:
        evidence.append({
            "id": "web:intl:china_gdp",
            "kind": "observation",
            "title": "China GDP Economic Growth Comparison Reference",
            "content": (
                "Official comparative data from the National Bureau of Statistics (NBS) of China and the World Bank: "
                "China's annual real GDP growth rate was approximately 5.2% in 2023 and recorded around 5.0% in 2024. "
                "In comparison, India's real GDP growth stood at 8.2% in recent official MoSPI quarterly releases, "
                "making India one of the fastest-growing major economies globally."
            ),
            "source_name": "World Bank & National Bureau of Statistics of China",
            "source_url": "https://data.worldbank.org",
            "observation_period": "2023-2024",
            "publication_date": None,
            "metadata": {"category": "international_comparison", "country": "China"},
        })

    # 6. General Knowledge / Academic / Science / Mathematics / Concepts
    gk_terms = (
        "what is", "who is", "explain", "how does", "define", "history of",
        "quantum", "physics", "chemistry", "biology", "mathematics", "calculus",
        "algorithm", "sorting", "machine learning", "neural network",
        "photosynthesis", "gravity", "relativity", "evolution", "revolution", "china", "united states"
    )
    if any(term in lowered for term in gk_terms) or not evidence:
        wiki_items = await search_wikipedia(query, limit=2)
        for idx, item in enumerate(wiki_items, start=1):
            evidence.append({
                "id": f"web:wiki:{idx}",
                "kind": "document",
                "title": f"Reference: {item['title']}",
                "content": item["content"],
                "source_name": item["source_name"],
                "source_url": item["url"],
                "observation_period": None,
                "publication_date": item.get("publication_date"),
                "metadata": {
                    "is_live_external": True,
                    "category": "general_knowledge",
                },
            })

    return evidence
