"""FAISS vector store manager with metadata filtering."""
import os
import logging
import pickle
from typing import List, Optional, Dict, Any
from pathlib import Path

from langchain_core.documents import Document
from app.config import settings
from app.rag.embedder import get_embedder

logger = logging.getLogger(__name__)

_vector_store = None
_metadata_store: Dict[int, dict] = {}   # faiss_id → metadata dict


def _get_index_path() -> Path:
    p = Path(settings.FAISS_INDEX_PATH)
    p.mkdir(parents=True, exist_ok=True)
    return p


def load_vector_store():
    """Load FAISS index from disk. Returns None if not found."""
    global _vector_store, _metadata_store
    index_path = _get_index_path()
    faiss_file = index_path / "index.faiss"
    meta_file = index_path / "metadata.pkl"

    if not faiss_file.exists():
        logger.info("No FAISS index found — will create on first ingestion")
        return None

    try:
        from langchain_community.vectorstores import FAISS
        embedder = get_embedder()
        _vector_store = FAISS.load_local(
            str(index_path), embedder, allow_dangerous_deserialization=True
        )
        if meta_file.exists():
            with open(meta_file, "rb") as f:
                _metadata_store = pickle.load(f)
        logger.info(f"FAISS index loaded: {len(_metadata_store)} chunks")
        return _vector_store
    except Exception as e:
        logger.error(f"Error loading FAISS index: {e}")
        return None


def save_vector_store():
    """Persist FAISS index and metadata to disk."""
    global _vector_store, _metadata_store
    if _vector_store is None:
        return
    try:
        index_path = _get_index_path()
        _vector_store.save_local(str(index_path))
        with open(index_path / "metadata.pkl", "wb") as f:
            pickle.dump(_metadata_store, f)
        logger.info("FAISS index saved to disk")
    except Exception as e:
        logger.error(f"Error saving FAISS index: {e}")


def add_documents(docs: List[Document]) -> List[int]:
    """
    Add documents to the FAISS index.
    Returns list of FAISS IDs assigned.
    """
    global _vector_store, _metadata_store

    if not docs:
        return []

    try:
        from langchain_community.vectorstores import FAISS
        embedder = get_embedder()

        if _vector_store is None:
            _vector_store = FAISS.from_documents(docs, embedder)
        else:
            _vector_store.add_documents(docs)

        # Track metadata for each document
        # FAISS IDs are sequential; get current total
        store = _vector_store.docstore._dict
        faiss_ids = []
        for doc_id, doc in list(store.items())[-len(docs):]:
            faiss_id = hash(doc_id) % (2**31)  # proxy ID
            _metadata_store[faiss_id] = doc.metadata
            faiss_ids.append(faiss_id)

        save_vector_store()
        return faiss_ids
    except Exception as e:
        logger.error(f"Error adding documents to FAISS: {e}")
        return []


def search_with_filter(
    query: str,
    filters: Optional[Dict[str, Any]] = None,
    k: int = 20,
) -> List[Document]:
    """
    Search FAISS with optional metadata pre-filtering.
    Falls back to unfiltered search if no matches after filter.
    """
    global _vector_store
    if _vector_store is None:
        logger.warning("FAISS index not loaded — returning empty results")
        return []

    try:
        # Build LangChain filter dict
        lc_filter = {}
        if filters:
            if filters.get("language") and filters["language"] != "all":
                lc_filter["language"] = filters["language"]
            if filters.get("region") and filters["region"] not in ("national", "all"):
                lc_filter["region"] = filters["region"]
            if filters.get("category") and filters["category"] != "all":
                lc_filter["category"] = filters["category"]

        if lc_filter:
            results = _vector_store.similarity_search(
                query, k=k, filter=lc_filter
            )
            if not results:
                # Relax filter and retry
                results = _vector_store.similarity_search(query, k=k)
        else:
            results = _vector_store.similarity_search(query, k=k)

        return results
    except Exception as e:
        logger.error(f"FAISS search error: {e}")
        return []


def get_store():
    """Return the current vector store instance."""
    return _vector_store
