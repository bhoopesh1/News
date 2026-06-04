"""Pydantic schemas for articles, feed, and search."""
from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Any
from datetime import datetime
import uuid


class ArticleBase(BaseModel):
    title: str
    language: str = "en"
    region: Optional[str] = None
    category: Optional[str] = None
    source_name: Optional[str] = None
    published_at: Optional[datetime] = None
    is_breaking: bool = False
    sentiment: Optional[str] = None
    importance_score: float = 0.5
    image_url: Optional[str] = None
    url: Optional[str] = None


class ArticleOut(ArticleBase):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    summary: Optional[str] = None
    key_points: Optional[List[str]] = []
    content: Optional[str] = None
    source_domain: Optional[str] = None
    sub_category: Optional[str] = None
    tags: Optional[List[str]] = []
    ingested_at: Optional[datetime] = None
    sentiment_score: Optional[float] = None


class ArticleDetail(ArticleOut):
    """Full article with content."""
    content: Optional[str] = None
    title_en: Optional[str] = None
    summary_en: Optional[str] = None


class FeedResponse(BaseModel):
    articles: List[ArticleOut]
    total: int
    page: int
    limit: int
    has_more: bool


class SearchResponse(BaseModel):
    articles: List[ArticleOut]
    total: int
    query: str


class UserEventIn(BaseModel):
    event_type: str  # view, like, share, bookmark, skip
    duration_seconds: Optional[int] = None
    user_id: Optional[str] = None
