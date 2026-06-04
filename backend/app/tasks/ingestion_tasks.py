"""Celery tasks for scheduled news ingestion."""
import asyncio
import logging
from app.tasks.celery_app import celery_app

logger = logging.getLogger(__name__)

# RSS sources configuration
RSS_SOURCES_ENGLISH = [
    {"url": "https://www.thehindu.com/feeder/default.rss", "name": "The Hindu", "lang": "en", "region": "national"},
    {"url": "https://timesofindia.indiatimes.com/rssfeedstopstories.cms", "name": "Times of India", "lang": "en", "region": "national"},
    {"url": "https://feeds.feedburner.com/ndtvnews-top-stories", "name": "NDTV", "lang": "en", "region": "national"},
    {"url": "http://feeds.bbci.co.uk/news/world/asia/india/rss.xml", "name": "BBC India", "lang": "en", "region": "national"},
]

RSS_SOURCES_TAMIL = [
    {"url": "http://feeds.bbci.co.uk/tamil/rss.xml", "name": "BBC Tamil", "lang": "ta", "region": "tamil_nadu"},
    {"url": "https://www.dinamalar.com/rss/news.xml", "name": "Dinamalar", "lang": "ta", "region": "tamil_nadu"},
]

RSS_SOURCES_HINDI = [
    {"url": "https://www.amarujala.com/rss/breaking-news.xml", "name": "Amar Ujala", "lang": "hi", "region": "national"},
    {"url": "https://navbharattimes.indiatimes.com/rssfeedsdefault.cms", "name": "NavBharat Times", "lang": "hi", "region": "national"},
    {"url": "https://www.livehindustan.com/rss/feed/3127", "name": "Live Hindustan", "lang": "hi", "region": "national"},
]


def _run_async(coro):
    """Run async function in sync celery task context."""
    loop = asyncio.new_event_loop()
    try:
        return loop.run_until_complete(coro)
    finally:
        loop.close()


@celery_app.task(name="app.tasks.ingestion_tasks.ingest_english_news", bind=True, max_retries=3)
def ingest_english_news(self):
    """Fetch and process English news from RSS feeds."""
    return _run_async(_ingest_from_sources(RSS_SOURCES_ENGLISH))


@celery_app.task(name="app.tasks.ingestion_tasks.ingest_tamil_news", bind=True, max_retries=3)
def ingest_tamil_news(self):
    """Fetch and process Tamil news."""
    return _run_async(_ingest_from_sources(RSS_SOURCES_TAMIL))


@celery_app.task(name="app.tasks.ingestion_tasks.ingest_hindi_news", bind=True, max_retries=3)
def ingest_hindi_news(self):
    """Fetch and process Hindi news."""
    return _run_async(_ingest_from_sources(RSS_SOURCES_HINDI))


@celery_app.task(name="app.tasks.ingestion_tasks.ingest_from_gdelt", bind=True, max_retries=2)
def ingest_from_gdelt(self):
    """Fetch news from GDELT for multiple Indian languages."""
    return _run_async(_ingest_gdelt())


async def _ingest_from_sources(sources: list) -> dict:
    """Async ingestion logic for a list of RSS sources."""
    from app.agents.ingestion_agent import IngestionAgent
    from app.graphs.ingestion_graph import run_ingestion_pipeline

    agent = IngestionAgent()
    all_articles = []
    for source in sources:
        try:
            articles = await agent.fetch_from_rss(
                rss_url=source["url"],
                source_name=source["name"],
                language=source["lang"],
                region=source["region"],
            )
            all_articles.extend(articles)
            logger.info(f"Fetched {len(articles)} articles from {source['name']}")
        except Exception as e:
            logger.error(f"Failed to fetch from {source['name']}: {e}")

    await agent.close()

    if all_articles:
        result = await run_ingestion_pipeline(all_articles)
        logger.info(f"Ingestion complete: {result.get('saved_count', 0)} new articles saved")
        return {"saved": result.get("saved_count", 0), "fetched": len(all_articles)}

    return {"saved": 0, "fetched": 0}


async def _ingest_gdelt() -> dict:
    """Async GDELT ingestion."""
    from app.agents.ingestion_agent import IngestionAgent
    from app.graphs.ingestion_graph import run_ingestion_pipeline

    agent = IngestionAgent()
    all_articles = []
    queries = [
        ("India news", "ENG"),
        ("India politics", "ENG"),
        ("Chennai Tamil Nadu", "TAM"),
        ("Delhi politics", "HIN"),
    ]
    for query, lang in queries:
        try:
            articles = await agent.fetch_from_gdelt(query=query, language=lang, max_records=10)
            all_articles.extend(articles)
        except Exception as e:
            logger.warning(f"GDELT fetch error for {query}: {e}")
    await agent.close()

    if all_articles:
        result = await run_ingestion_pipeline(all_articles)
        return {"saved": result.get("saved_count", 0), "fetched": len(all_articles)}
    return {"saved": 0, "fetched": 0}
