"""News Ingestion Agent — fetches from RSS, GNews, and GDELT."""
import logging
import hashlib
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from tenacity import retry, stop_after_attempt, wait_exponential

import feedparser
import httpx

from app.config import settings
from app.utils.dedup import url_to_hash

logger = logging.getLogger(__name__)

GDELT_API = "https://api.gdeltproject.org/api/v2/doc/doc"
GNEWS_API = "https://gnews.io/api/v4"
NEWSDATA_API = "https://newsdata.io/api/1/news"


class IngestionAgent:
    """Fetches news from multiple sources and returns raw article dicts."""

    def __init__(self):
        self.http = httpx.AsyncClient(timeout=30.0, follow_redirects=True)

    async def fetch_from_rss(self, rss_url: str, source_name: str, language: str = "en", region: str = "national") -> List[Dict]:
        """Fetch articles from an RSS feed."""
        articles = []
        try:
            resp = await self.http.get(rss_url)
            feed = feedparser.parse(resp.text)
            for entry in feed.entries[:20]:
                url = getattr(entry, "link", "") or getattr(entry, "url", "")
                if not url:
                    continue
                title = getattr(entry, "title", "").strip()
                if not title:
                    continue
                # Parse date
                pub_date = None
                if hasattr(entry, "published_parsed") and entry.published_parsed:
                    pub_date = datetime(*entry.published_parsed[:6], tzinfo=timezone.utc)
                elif hasattr(entry, "updated_parsed") and entry.updated_parsed:
                    pub_date = datetime(*entry.updated_parsed[:6], tzinfo=timezone.utc)

                description = ""
                if hasattr(entry, "summary"):
                    description = entry.summary[:500]
                elif hasattr(entry, "description"):
                    description = entry.description[:500]

                # Strip HTML from description
                description = _strip_html(description)

                articles.append({
                    "external_id": url_to_hash(url),
                    "title": title,
                    "content": description,
                    "url": url,
                    "source_name": source_name,
                    "source_domain": _extract_domain(url),
                    "language": language,
                    "region": region,
                    "published_at": pub_date,
                    "api_source": "rss",
                })
        except Exception as e:
            logger.warning(f"RSS fetch error [{rss_url}]: {e}")
        return articles

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(min=1, max=10))
    async def fetch_from_gnews(self, language: str = "en", category: str = "general", country: str = "in") -> List[Dict]:
        """Fetch from GNews API (supports Tamil, Hindi, etc.)."""
        if not settings.GNEWS_API_KEY:
            return []
        articles = []
        try:
            params = {
                "token": settings.GNEWS_API_KEY,
                "lang": language,
                "country": country,
                "max": 10,
                "nullable": "image",
            }
            if category != "general":
                params["topic"] = category
            resp = await self.http.get(f"{GNEWS_API}/top-headlines", params=params)
            data = resp.json()
            for item in data.get("articles", []):
                url = item.get("url", "")
                title = item.get("title", "").strip()
                if not url or not title:
                    continue
                pub_str = item.get("publishedAt", "")
                pub_date = None
                if pub_str:
                    try:
                        pub_date = datetime.fromisoformat(pub_str.replace("Z", "+00:00"))
                    except Exception:
                        pass
                articles.append({
                    "external_id": url_to_hash(url),
                    "title": title,
                    "content": item.get("description", "") or item.get("content", ""),
                    "url": url,
                    "image_url": item.get("image"),
                    "source_name": item.get("source", {}).get("name", "GNews"),
                    "source_domain": _extract_domain(url),
                    "language": language,
                    "region": "national" if country == "in" else "global",
                    "published_at": pub_date,
                    "api_source": "gnews",
                })
        except Exception as e:
            logger.warning(f"GNews fetch error: {e}")
        return articles

    async def fetch_from_gdelt(self, query: str = "India news", language: str = "eng", max_records: int = 10) -> List[Dict]:
        """Fetch from GDELT DOC API (free, no limits)."""
        articles = []
        try:
            params = {
                "query": query,
                "lang": language.upper()[:3],
                "mode": "artlist",
                "maxrecords": max_records,
                "format": "json",
                "sort": "datedesc",
            }
            resp = await self.http.get(GDELT_API, params=params)
            data = resp.json()
            for item in data.get("articles", []):
                url = item.get("url", "")
                title = item.get("title", "").strip()
                if not url or not title:
                    continue
                pub_str = item.get("seendate", "")
                pub_date = None
                if pub_str:
                    try:
                        pub_date = datetime.strptime(pub_str, "%Y%m%dT%H%M%SZ").replace(tzinfo=timezone.utc)
                    except Exception:
                        pass
                articles.append({
                    "external_id": url_to_hash(url),
                    "title": title,
                    "content": item.get("seendescription", ""),
                    "url": url,
                    "source_name": item.get("domain", "GDELT"),
                    "source_domain": item.get("domain", ""),
                    "language": _gdelt_lang_to_iso(language),
                    "region": "national",
                    "published_at": pub_date,
                    "api_source": "gdelt",
                })
        except Exception as e:
            logger.warning(f"GDELT fetch error: {e}")
        return articles

    async def close(self):
        await self.http.aclose()


# ─── Helpers ────────────────────────────────────────────────────────────────

def _strip_html(text: str) -> str:
    """Remove HTML tags from text."""
    import re
    return re.sub(r"<[^>]+>", "", text).strip()


def _extract_domain(url: str) -> str:
    try:
        from urllib.parse import urlparse
        return urlparse(url).netloc.lstrip("www.")
    except Exception:
        return ""


def _gdelt_lang_to_iso(gdelt_lang: str) -> str:
    mapping = {"ENG": "en", "HIN": "hi", "TAM": "ta", "TEL": "te", "MAL": "ml", "BEN": "bn"}
    return mapping.get(gdelt_lang.upper(), "en")
