"""SQLAlchemy ORM models for users."""
import uuid
from datetime import datetime
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Integer
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True)
    name = Column(String(255))
    password_hash = Column(String)
    preferred_language = Column(String(5), default="en")
    preferred_regions = Column(JSONB, default=list)
    preferred_categories = Column(JSONB, default=list)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    events = relationship("UserEvent", back_populates="user", cascade="all, delete-orphan")
    interest_profile = relationship("UserInterestProfile", back_populates="user", uselist=False)


class UserEvent(Base):
    __tablename__ = "user_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"))
    article_id = Column(UUID(as_uuid=True), ForeignKey("articles.id", ondelete="SET NULL"), nullable=True)
    event_type = Column(String(20))  # view, like, share, bookmark, skip
    duration_seconds = Column(Integer)
    created_at = Column(DateTime(timezone=True), default=datetime.utcnow)

    user = relationship("User", back_populates="events")


class UserInterestProfile(Base):
    __tablename__ = "user_interest_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), unique=True)
    category_weights = Column(JSONB, default=dict)
    topic_clusters = Column(JSONB, default=list)
    last_updated = Column(DateTime(timezone=True), default=datetime.utcnow)

    user = relationship("User", back_populates="interest_profile")
