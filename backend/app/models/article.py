"""SQLAlchemy ORM models for articles."""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Boolean, Float, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base


class Article(Base):
    __tablename__ = "articles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    external_id = Column(String(512), unique=True, nullable=False)
    title = Column(Text, nullable=False)
    content = Column(Text)
    summary = Column(Text)
    key_points = Column(JSONB, default=list)
    url = Column(String(2048))
    image_url = Column(String(2048))
    source_name = Column(String(255))
    source_domain = Column(String(255))

    # Multilingual
    language = Column(String(5), nullable=False, default="en")
    title_en = Column(Text)
    summary_en = Column(Text)

    # Classification
    region = Column(String(100))
    state_code = Column(String(2))
    country = Column(String(2), default="IN")
    category = Column(String(50))
    sub_category = Column(String(100))
    tags = Column(JSONB, default=list)

    # Temporal
    published_at = Column(DateTime(timezone=True))
    ingested_at = Column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    # AI metadata
    sentiment = Column(String(20))
    sentiment_score = Column(Float)
    is_breaking = Column(Boolean, default=False)
    importance_score = Column(Float, default=0.5)

    # FAISS reference
    embedding_model = Column(String(100))
    status = Column(String(20), default="active")

    chunks = relationship("ArticleChunk", back_populates="article", cascade="all, delete-orphan")


class ArticleChunk(Base):
    __tablename__ = "article_chunks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    article_id = Column(UUID(as_uuid=True), ForeignKey("articles.id", ondelete="CASCADE"))
    chunk_index = Column(Integer, nullable=False)
    content = Column(Text, nullable=False)
    faiss_id = Column(Integer, unique=True)
    token_count = Column(Integer)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    article = relationship("Article", back_populates="chunks")


class NewsSource(Base):
    __tablename__ = "news_sources"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False)
    domain = Column(String(255), unique=True)
    rss_url = Column(String(2048))
    api_type = Column(String(20))
    language = Column(String(5))
    region = Column(String(100))
    default_category = Column(String(50))
    is_active = Column(Boolean, default=True)
    fetch_interval_minutes = Column(Integer, default=15)
    last_fetched_at = Column(DateTime(timezone=True))
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)
