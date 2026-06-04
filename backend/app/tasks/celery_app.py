"""Celery application configuration with beat schedule."""
from celery import Celery
from app.config import settings

celery_app = Celery(
    "news_platform",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
    include=["app.tasks.ingestion_tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="Asia/Kolkata",
    enable_utc=True,
    task_track_started=True,
    worker_prefetch_multiplier=1,
    task_acks_late=True,
)

# ─── Beat schedule (periodic tasks) ──────────────────────────────────────────
celery_app.conf.beat_schedule = {
    # Fetch English news every 15 minutes
    "ingest-english-news": {
        "task": "app.tasks.ingestion_tasks.ingest_english_news",
        "schedule": 900,  # 15 minutes
    },
    # Fetch Tamil news every 30 minutes
    "ingest-tamil-news": {
        "task": "app.tasks.ingestion_tasks.ingest_tamil_news",
        "schedule": 1800,
    },
    # Fetch Hindi news every 30 minutes
    "ingest-hindi-news": {
        "task": "app.tasks.ingestion_tasks.ingest_hindi_news",
        "schedule": 1800,
    },
    # Fetch from GDELT every hour
    "ingest-gdelt": {
        "task": "app.tasks.ingestion_tasks.ingest_from_gdelt",
        "schedule": 3600,
    },
}
