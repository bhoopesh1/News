"""Multilingual embedding model wrapper."""
import logging
from typing import List
from functools import lru_cache
from app.config import settings

logger = logging.getLogger(__name__)

_embedder = None


def get_embedder():
    """Lazy-load the embedding model (singleton)."""
    global _embedder
    if _embedder is None:
        try:
            from langchain_community.embeddings import HuggingFaceEmbeddings
            logger.info(f"Loading embedding model: {settings.EMBEDDING_MODEL}")
            _embedder = HuggingFaceEmbeddings(
                model_name=settings.EMBEDDING_MODEL,
                model_kwargs={"device": "cpu"},
                encode_kwargs={"normalize_embeddings": True, "batch_size": 32},
            )
            logger.info("Embedding model loaded successfully")
        except Exception as e:
            logger.error(f"Failed to load embedding model: {e}")
            raise
    return _embedder


def embed_texts(texts: List[str]) -> List[List[float]]:
    """Embed a list of texts. Returns list of float vectors."""
    embedder = get_embedder()
    return embedder.embed_documents(texts)


def embed_query(query: str) -> List[float]:
    """Embed a single query string."""
    embedder = get_embedder()
    return embedder.embed_query(query)
