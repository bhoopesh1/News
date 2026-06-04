"""Pydantic schemas for chat."""
from pydantic import BaseModel
from typing import Optional, List, Any
import uuid


class ChatRequest(BaseModel):
    query: str
    session_id: Optional[str] = None
    user_id: Optional[str] = None
    filters: Optional[dict] = None


class SourceArticle(BaseModel):
    id: str
    title: str
    source_name: Optional[str] = None
    published_at: Optional[Any] = None
    url: Optional[str] = None
    language: Optional[str] = "en"


class ChatResponse(BaseModel):
    answer: str
    sources: List[SourceArticle] = []
    session_id: str
    language: Optional[str] = "en"


class AlertOut(BaseModel):
    id: str
    user_id: Optional[str] = None
    article_id: Optional[str] = None
    alert_type: str
    title: str
    message: str
    is_read: bool = False
    created_at: Any = None
