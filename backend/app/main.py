"""
AI News Intelligence Platform — FastAPI Application Entry Point
"""
from __future__ import annotations

import json
import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.config import settings

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)


# ─── WebSocket Connection Manager ────────────────────────────────────────────

class ConnectionManager:
    """Manages active WebSocket connections grouped by user_id."""

    def __init__(self) -> None:
        self.active_connections: dict[str, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: str) -> None:
        await websocket.accept()
        self.active_connections.setdefault(user_id, []).append(websocket)
        logger.info("WebSocket connected: user_id=%s", user_id)

    def disconnect(self, websocket: WebSocket, user_id: str) -> None:
        conns = self.active_connections.get(user_id, [])
        if websocket in conns:
            conns.remove(websocket)
        if not conns:
            self.active_connections.pop(user_id, None)

    async def broadcast(self, message: dict[str, Any]) -> None:
        disconnected: list[tuple[WebSocket, str]] = []
        for user_id, conns in self.active_connections.items():
            for ws in conns:
                try:
                    await ws.send_json(message)
                except Exception:
                    disconnected.append((ws, user_id))
        for ws, uid in disconnected:
            self.disconnect(ws, uid)


ws_manager = ConnectionManager()


# ─── Lifespan ────────────────────────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown logic."""
    logger.info("═══════ Starting AI News Intelligence Platform ═══════")

    # Load FAISS index (non-blocking — if not present, will be created on first ingestion)
    try:
        from app.rag.vector_store import load_vector_store
        load_vector_store()
        logger.info("FAISS index loaded")
    except Exception as e:
        logger.warning("FAISS index not loaded: %s", e)

    # Pre-warm embedding model
    try:
        from app.rag.embedder import get_embedder
        get_embedder()
        logger.info("Embedding model ready: %s", settings.EMBEDDING_MODEL)
    except Exception as e:
        logger.warning("Embedding model not loaded: %s (will retry on first use)", e)

    app.state.ws_manager = ws_manager
    logger.info("═══════ Startup complete ═══════")
    yield

    # Shutdown
    logger.info("Shutting down — saving FAISS index...")
    try:
        from app.rag.vector_store import save_vector_store
        save_vector_store()
    except Exception as e:
        logger.error("Error saving FAISS index: %s", e)
    logger.info("Shutdown complete.")


# ─── App ─────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="AI News Intelligence Platform",
    description=(
        "Multilingual news aggregation with RAG-powered chat, "
        "personalization, and real-time breaking news alerts.\n\n"
        "Supports English, Tamil (தமிழ்), Hindi (हिंदी), Telugu, and Malayalam."
    ),
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────────────────────

from app.routers import feed, articles, chat, alerts, auth, users  # noqa: E402

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(feed.router)
app.include_router(articles.router)
app.include_router(chat.router)
app.include_router(alerts.router)


# ─── Health Check ─────────────────────────────────────────────────────────────

@app.get("/health", tags=["System"])
async def health_check():
    """System health and readiness check."""
    from app.rag.vector_store import get_store
    redis_ok = False
    try:
        from app.redis_client import get_redis
        redis = await get_redis()
        await redis.ping()
        redis_ok = True
    except Exception:
        pass

    store = get_store()
    return {
        "status": "healthy",
        "version": "1.0.0",
        "services": {
            "redis": "ok" if redis_ok else "unavailable",
            "faiss": "loaded" if store is not None else "empty (will populate after first ingestion)",
            "embedding_model": settings.EMBEDDING_MODEL,
            "llm": settings.LLM_MODEL,
            "ollama_url": settings.OLLAMA_BASE_URL,
        },
        "features": [
            "Multilingual news (EN, TA, HI, TE, ML)",
            "RAG-powered chat assistant",
            "FAISS semantic search",
            "BGE reranker",
            "Breaking news alerts (WebSocket)",
            "Personalized feed",
        ],
    }


# ─── Admin: trigger manual ingestion ─────────────────────────────────────────

@app.post("/admin/ingest", tags=["Admin"])
async def trigger_ingestion(source: str = "all"):
    """Manually trigger news ingestion (dev/admin use)."""
    import asyncio
    from app.tasks.ingestion_tasks import (
        RSS_SOURCES_ENGLISH, RSS_SOURCES_TAMIL, RSS_SOURCES_HINDI,
        _ingest_from_sources, _ingest_gdelt
    )
    sources_map = {
        "english": RSS_SOURCES_ENGLISH,
        "tamil": RSS_SOURCES_TAMIL,
        "hindi": RSS_SOURCES_HINDI,
    }
    try:
        if source == "all":
            results = {}
            for name, srcs in sources_map.items():
                result = await _ingest_from_sources(srcs)
                results[name] = result
            gdelt_result = await _ingest_gdelt()
            results["gdelt"] = gdelt_result
            return {"status": "ingestion complete", "results": results}
        elif source in sources_map:
            result = await _ingest_from_sources(sources_map[source])
            return {"status": "ingestion complete", "result": result}
        elif source == "gdelt":
            result = await _ingest_gdelt()
            return {"status": "ingestion complete", "result": result}
        else:
            return {"error": f"Unknown source: {source}. Use: all, english, tamil, hindi, gdelt"}
    except Exception as e:
        logger.error("Ingestion error: %s", e)
        return {"error": str(e)}


# ─── WebSocket ───────────────────────────────────────────────────────────────

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    """
    Real-time WebSocket for breaking news alerts.
    Connect with user_id, receive JSON push notifications.
    """
    from app.agents.alert_agent import register_ws_client, unregister_ws_client
    await ws_manager.connect(websocket, user_id)
    register_ws_client(user_id, websocket)
    try:
        await websocket.send_json({"type": "connected", "user_id": user_id, "message": "Connected to NewsAI live alerts"})
        while True:
            data = await websocket.receive_text()
            try:
                payload = json.loads(data)
                if payload.get("type") == "ping":
                    await websocket.send_json({"type": "pong"})
            except json.JSONDecodeError:
                pass
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket, user_id)
        unregister_ws_client(user_id)
    except Exception as e:
        logger.error("WebSocket error for user_id=%s: %s", user_id, e)
        ws_manager.disconnect(websocket, user_id)
        unregister_ws_client(user_id)
