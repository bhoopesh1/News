"""Articles router — individual articles, search, events."""
import logging
from typing import Optional
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc, or_
import uuid

from app.database import get_db
from app.models.article import Article
from app.schemas.article import ArticleOut, ArticleDetail, SearchResponse, UserEventIn
from app.rag import vector_store as vs
from app.redis_client import cache_get, cache_set

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/articles", tags=["articles"])


@router.get("/search", response_model=SearchResponse)
async def search_articles(
    q: str = Query(..., min_length=1, description="Search query"),
    language: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    limit: int = Query(12, ge=1, le=50),
):
    """Semantic search using FAISS vector store."""
    cache_key = f"search:{q}:{language}:{region}:{category}:{limit}"
    cached = await cache_get(cache_key)
    if cached:
        return cached

    filters = {}
    if language and language != "all":
        filters["language"] = language
    if region and region != "all":
        filters["region"] = region
    if category and category != "all":
        filters["category"] = category

    docs = vs.search_with_filter(q, filters=filters, k=limit)

    # Build article results from FAISS metadata
    articles = []
    seen_ids = set()
    for doc in docs:
        art_id = doc.metadata.get("article_id")
        if art_id and art_id not in seen_ids:
            seen_ids.add(art_id)
            articles.append({
                "id": art_id,
                "title": doc.metadata.get("title", doc.page_content[:80]),
                "summary": doc.page_content[:200],
                "source_name": doc.metadata.get("source"),
                "language": doc.metadata.get("language", "en"),
                "region": doc.metadata.get("region"),
                "category": doc.metadata.get("category"),
                "url": doc.metadata.get("url"),
                "published_at": doc.metadata.get("published_at"),
            })

    result = {"articles": articles, "total": len(articles), "query": q}
    await cache_set(cache_key, result, ttl=120)
    return result


@router.get("/{article_id}", response_model=ArticleDetail)
async def get_article(
    article_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get a single article by ID."""
    try:
        uid = uuid.UUID(article_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article ID")

    result = await db.execute(select(Article).where(Article.id == uid))
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return ArticleDetail.model_validate(article)


@router.get("/{article_id}/related", response_model=dict)
async def get_related_articles(
    article_id: str,
    limit: int = Query(4),
    db: AsyncSession = Depends(get_db),
):
    """Get related articles using FAISS semantic search."""
    try:
        uid = uuid.UUID(article_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid article ID")

    # Get the article first
    result = await db.execute(select(Article).where(Article.id == uid))
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")

    # Use title as search query for related articles
    query = article.title
    filters = {"language": article.language} if article.language else None
    docs = vs.search_with_filter(query, filters=filters, k=limit + 5)

    related = []
    seen = {article_id}
    for doc in docs:
        art_id = doc.metadata.get("article_id")
        if art_id and art_id not in seen:
            seen.add(art_id)
            related.append({
                "id": art_id,
                "title": doc.metadata.get("title", ""),
                "source_name": doc.metadata.get("source"),
                "language": doc.metadata.get("language", "en"),
                "category": doc.metadata.get("category"),
                "published_at": doc.metadata.get("published_at"),
            })
        if len(related) >= limit:
            break

    return {"articles": related}


@router.post("/{article_id}/event")
async def record_event(
    article_id: str,
    event: UserEventIn,
    db: AsyncSession = Depends(get_db),
):
    """Record a user interaction event (view, like, bookmark, etc.)."""
    from app.models.user import UserEvent
    from datetime import datetime
    try:
        user_ev = UserEvent(
            id=uuid.uuid4(),
            article_id=uuid.UUID(article_id),
            user_id=uuid.UUID(event.user_id) if event.user_id else None,
            event_type=event.event_type,
            duration_seconds=event.duration_seconds,
        )
        db.add(user_ev)
        await db.flush()
        return {"status": "recorded"}
    except Exception as e:
        logger.error(f"Event recording error: {e}")
        return {"status": "error", "message": str(e)}
