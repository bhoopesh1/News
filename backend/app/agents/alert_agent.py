"""Alert Agent — detects breaking news and broadcasts via WebSocket."""
import logging
import asyncio
from typing import Dict, Any, List, Set

from app.redis_client import publish_alert

logger = logging.getLogger(__name__)

BREAKING_KEYWORDS = [
    "breaking", "urgent", "alert", "explosion", "blast", "attack",
    "earthquake", "flood", "death", "killed", "disaster", "emergency",
    "crash", "accident", "fire", "riot", "violence", "shooting",
    "bomb", "collapse", "tsunami", "cyclone", "terror",
]

HIGH_IMPORTANCE_THRESHOLD = 0.85

# Connected WebSocket clients: {user_id: websocket}
_ws_clients: Dict[str, Any] = {}


def register_ws_client(user_id: str, ws):
    """Register a WebSocket connection."""
    _ws_clients[user_id] = ws
    logger.info(f"WebSocket client registered: {user_id} (total: {len(_ws_clients)})")


def unregister_ws_client(user_id: str):
    """Unregister a WebSocket connection."""
    _ws_clients.pop(user_id, None)
    logger.info(f"WebSocket client disconnected: {user_id}")


async def broadcast_breaking_news(article: Dict[str, Any]):
    """
    Broadcast a breaking news alert to all connected WebSocket clients.
    Also publishes to Redis for multi-process support.
    """
    if not _is_breaking(article):
        return

    payload = {
        "type": "breaking",
        "headline": article.get("title", ""),
        "article_id": str(article.get("id", "")),
        "source": article.get("source_name", ""),
        "language": article.get("language", "en"),
        "region": article.get("region", "national"),
    }

    # WebSocket broadcast (direct, in-process)
    disconnected = []
    for user_id, ws in _ws_clients.items():
        try:
            await ws.send_json(payload)
        except Exception as e:
            logger.warning(f"WS send failed for {user_id}: {e}")
            disconnected.append(user_id)
    for uid in disconnected:
        unregister_ws_client(uid)

    # Redis pub/sub (for multi-process / celery workers)
    try:
        await publish_alert("breaking_news", payload)
    except Exception as e:
        logger.warning(f"Redis publish failed: {e}")


def _is_breaking(article: Dict[str, Any]) -> bool:
    """Determine if article qualifies as breaking news."""
    if article.get("is_breaking"):
        return True
    if article.get("importance_score", 0) >= HIGH_IMPORTANCE_THRESHOLD:
        return True
    title = article.get("title", "").lower()
    content = (article.get("content", "") or "").lower()[:200]
    combined = title + " " + content
    return any(kw in combined for kw in BREAKING_KEYWORDS)


async def create_alert_record(db, article: Dict[str, Any], user_id: str = None):
    """
    Persist a breaking news alert to the database.
    This can be called after an article is saved.
    """
    from app.models.alert import Alert
    from uuid import UUID
    import uuid

    try:
        alert = Alert(
            id=uuid.uuid4(),
            user_id=UUID(user_id) if user_id else None,
            article_id=article.get("id"),
            alert_type="breaking",
            title=f"🚨 BREAKING: {article.get('title', '')[:100]}",
            message=article.get("summary", article.get("title", ""))[:255],
            is_read=False,
        )
        db.add(alert)
        await db.flush()
        logger.info(f"Alert created for article: {article.get('title', '')[:60]}")
    except Exception as e:
        logger.error(f"Error creating alert: {e}")
