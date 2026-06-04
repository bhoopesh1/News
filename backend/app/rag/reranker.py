"""BGE Reranker wrapper — cross-encoder reranking of retrieved chunks."""
import logging
from typing import List
from langchain_core.documents import Document

logger = logging.getLogger(__name__)

_reranker = None


def get_reranker():
    """Lazy-load BGE Reranker (singleton). Returns None if unavailable."""
    global _reranker
    if _reranker is None:
        try:
            from FlagEmbedding import FlagReranker
            _reranker = FlagReranker("BAAI/bge-reranker-v2-m3", use_fp16=False)
            logger.info("BGE Reranker loaded successfully")
        except Exception as e:
            logger.warning(f"BGE Reranker not available: {e}. Will skip reranking.")
    return _reranker


def rerank(query: str, docs: List[Document], top_k: int = 5) -> List[Document]:
    """
    Rerank documents using BGE cross-encoder.
    Falls back to returning top_k docs by original order if reranker unavailable.
    """
    if not docs:
        return []

    reranker = get_reranker()
    if reranker is None:
        return docs[:top_k]

    try:
        pairs = [[query, doc.page_content] for doc in docs]
        scores = reranker.compute_score(pairs)
        if isinstance(scores, float):
            scores = [scores]
        ranked = sorted(zip(docs, scores), key=lambda x: x[1], reverse=True)
        return [doc for doc, _ in ranked[:top_k]]
    except Exception as e:
        logger.error(f"Reranker error: {e}")
        return docs[:top_k]
