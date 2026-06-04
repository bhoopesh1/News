"""Feed router — personalized news feed with filtering."""
import logging
from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, desc, func

from app.database import get_db
from app.models.article import Article
from app.schemas.article import ArticleOut, FeedResponse
from app.redis_client import cache_get, cache_set
from app.agents.personalization_agent import PersonalizationAgent

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/feed", tags=["feed"])

personalization_agent = PersonalizationAgent()


@router.get("", response_model=FeedResponse)
async def get_feed(
    language: Optional[str] = Query(None, description="Language filter (en, hi, ta, te, ml)"),
    region: Optional[str] = Query(None, description="Region filter"),
    category: Optional[str] = Query(None, description="Category filter"),
    time_range: Optional[str] = Query("today", description="today|week|month|all"),
    page: int = Query(1, ge=1),
    limit: int = Query(12, ge=1, le=50),
    user_id: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Get personalized news feed with metadata filters."""
    cache_key = f"feed:{language}:{region}:{category}:{time_range}:{page}:{limit}"
    cached = await cache_get(cache_key)
    if cached and not user_id:
        return cached

    # Build query filters
    filters = [Article.status == "active"]

    if language and language != "all":
        filters.append(Article.language == language)
    if region and region not in ("all", "national"):
        filters.append(Article.region == region)
    if category and category != "all":
        filters.append(Article.category == category)

    # Time filter
    if time_range and time_range != "all":
        from datetime import datetime, timedelta
        now = datetime.utcnow()
        if time_range == "today":
            cutoff = now - timedelta(days=1)
        elif time_range == "week":
            cutoff = now - timedelta(weeks=1)
        elif time_range == "month":
            cutoff = now - timedelta(days=30)
        else:
            cutoff = None
        if cutoff:
            filters.append(Article.published_at >= cutoff)

    # Count total
    count_q = select(func.count(Article.id)).where(and_(*filters))
    total_result = await db.execute(count_q)
    total = total_result.scalar() or 0

    # Fetch articles
    offset = (page - 1) * limit
    q = (
        select(Article)
        .where(and_(*filters))
        .order_by(desc(Article.published_at), desc(Article.importance_score))
        .offset(offset)
        .limit(limit)
    )
    result = await db.execute(q)
    articles = result.scalars().all()

    articles_data = [ArticleOut.model_validate(a).model_dump() for a in articles]

    response = {
        "articles": articles_data,
        "total": total,
        "page": page,
        "limit": limit,
        "has_more": (offset + limit) < total,
    }

    # Cache for non-personalized feeds
    if not user_id:
        await cache_set(cache_key, response, ttl=180)

    return response


@router.get("/breaking", response_model=dict)
async def get_breaking_news(
    language: Optional[str] = Query(None),
    region: Optional[str] = Query(None),
    limit: int = Query(10, ge=1, le=30),
    db: AsyncSession = Depends(get_db),
):
    """Get breaking news articles."""
    filters = [Article.is_breaking == True, Article.status == "active"]
    if language and language != "all":
        filters.append(Article.language == language)
    if region and region not in ("all",):
        filters.append(Article.region == region)

    q = (
        select(Article)
        .where(and_(*filters))
        .order_by(desc(Article.published_at))
        .limit(limit)
    )
    result = await db.execute(q)
    articles = result.scalars().all()
    return {"articles": [ArticleOut.model_validate(a).model_dump() for a in articles]}


@router.get("/trending", response_model=dict)
async def get_trending(
    limit: int = Query(10),
    db: AsyncSession = Depends(get_db),
):
    """Get trending articles by importance score."""
    from datetime import datetime, timedelta
    cutoff = datetime.utcnow() - timedelta(hours=24)
    q = (
        select(Article)
        .where(and_(Article.status == "active", Article.published_at >= cutoff))
        .order_by(desc(Article.importance_score))
        .limit(limit)
    )
    result = await db.execute(q)
    articles = result.scalars().all()
    return {"articles": [ArticleOut.model_validate(a).model_dump() for a in articles]}
