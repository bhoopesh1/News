"""Redis client with async helpers and cache utilities."""
import json
import logging
from typing import Any, Optional
import redis.asyncio as aioredis
from app.config import settings

logger = logging.getLogger(__name__)

_redis_client: Optional[aioredis.Redis] = None


async def get_redis() -> aioredis.Redis:
    global _redis_client
    if _redis_client is None:
        _redis_client = aioredis.from_url(
            settings.REDIS_URL,
            encoding="utf-8",
            decode_responses=True,
        )
    return _redis_client


async def cache_get(key: str) -> Optional[Any]:
    """Get a cached value; returns None on miss or error."""
    try:
        r = await get_redis()
        value = await r.get(key)
        if value:
            return json.loads(value)
    except Exception as e:
        logger.warning(f"Cache GET error [{key}]: {e}")
    return None


async def cache_set(key: str, value: Any, ttl: int = 300) -> None:
    """Set a cached value with TTL in seconds."""
    try:
        r = await get_redis()
        await r.setex(key, ttl, json.dumps(value, default=str))
    except Exception as e:
        logger.warning(f"Cache SET error [{key}]: {e}")


async def cache_delete(key: str) -> None:
    """Delete a cache key."""
    try:
        r = await get_redis()
        await r.delete(key)
    except Exception as e:
        logger.warning(f"Cache DELETE error [{key}]: {e}")


async def publish_alert(channel: str, message: dict) -> None:
    """Publish a message to a Redis channel (for WebSocket relay)."""
    try:
        r = await get_redis()
        await r.publish(channel, json.dumps(message))
    except Exception as e:
        logger.warning(f"Publish error [{channel}]: {e}")
