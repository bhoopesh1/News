"""LangGraph ingestion pipeline: Fetch → Classify → Summarize → Embed → Store."""
import logging
from typing import TypedDict, List, Dict, Any, Optional, Annotated
import operator

from langgraph.graph import StateGraph, END

logger = logging.getLogger(__name__)


class IngestionState(TypedDict):
    """State passed between ingestion pipeline nodes."""
    raw_articles: List[Dict[str, Any]]         # From ingestion agent
    classified_articles: List[Dict[str, Any]]  # After classification
    summarized_articles: List[Dict[str, Any]]  # After summarization
    embedded_articles: List[Dict[str, Any]]    # After embedding
    saved_count: int                           # Articles saved to DB
    errors: Annotated[List[str], operator.add] # Accumulated errors


# ─── Node functions ──────────────────────────────────────────────────────────

async def classify_node(state: IngestionState) -> dict:
    """Classify raw articles with language, region, category, sentiment."""
    from app.agents.classification_agent import ClassificationAgent
    agent = ClassificationAgent()
    raw = state.get("raw_articles", [])
    logger.info(f"[IngestionGraph] Classifying {len(raw)} articles...")
    classified = agent.enrich_batch(raw)
    return {"classified_articles": classified}


async def summarize_node(state: IngestionState) -> dict:
    """Generate AI summaries for classified articles."""
    from app.agents.summarization_agent import SummarizationAgent
    agent = SummarizationAgent()
    classified = state.get("classified_articles", [])
    logger.info(f"[IngestionGraph] Summarizing {len(classified)} articles...")
    summarized = []
    for article in classified:
        try:
            # Only summarize if content is substantial
            if len(article.get("content", "") or "") > 100:
                summarized.append(agent.summarize(article))
            else:
                summarized.append(article)
        except Exception as e:
            logger.warning(f"Summarization failed: {e}")
            summarized.append(article)
    return {"summarized_articles": summarized}


async def embed_and_store_node(state: IngestionState) -> dict:
    """Embed articles and store in FAISS + PostgreSQL."""
    from app.rag import vector_store as vs
    from langchain_core.documents import Document
    from app.rag.embedder import get_embedder
    from app.database import AsyncSessionLocal
    from app.models.article import Article, ArticleChunk
    from app.utils.chunker import chunk_article
    from app.utils.dedup import url_to_hash
    from app.agents.alert_agent import broadcast_breaking_news
    import uuid
    from datetime import datetime

    articles = state.get("summarized_articles", [])
    saved_count = 0
    errors = []

    logger.info(f"[IngestionGraph] Embedding & storing {len(articles)} articles...")

    async with AsyncSessionLocal() as db:
        for article_data in articles:
            try:
                external_id = article_data.get("external_id") or url_to_hash(
                    article_data.get("url", str(uuid.uuid4()))
                )

                # Check dedup
                from sqlalchemy import select
                from app.models.article import Article
                result = await db.execute(
                    select(Article).where(Article.external_id == external_id)
                )
                if result.scalar_one_or_none():
                    continue  # Skip duplicate

                # Save to PostgreSQL
                db_article = Article(
                    id=uuid.uuid4(),
                    external_id=external_id,
                    title=article_data.get("title", ""),
                    content=article_data.get("content"),
                    summary=article_data.get("summary"),
                    key_points=article_data.get("key_points", []),
                    url=article_data.get("url"),
                    image_url=article_data.get("image_url"),
                    source_name=article_data.get("source_name"),
                    source_domain=article_data.get("source_domain"),
                    language=article_data.get("language", "en"),
                    region=article_data.get("region", "national"),
                    category=article_data.get("category", "general"),
                    tags=article_data.get("tags", []),
                    published_at=article_data.get("published_at"),
                    sentiment=article_data.get("sentiment"),
                    sentiment_score=article_data.get("sentiment_score"),
                    is_breaking=article_data.get("is_breaking", False),
                    importance_score=article_data.get("importance_score", 0.5),
                    embedding_model=vs.get_store().__class__.__name__ if vs.get_store() else "none",
                )
                db.add(db_article)
                await db.flush()

                # Chunk and embed
                chunks = chunk_article(
                    title=db_article.title,
                    content=db_article.content or "",
                    summary=db_article.summary or "",
                )

                docs = []
                for i, chunk_text in enumerate(chunks):
                    docs.append(Document(
                        page_content=chunk_text,
                        metadata={
                            "article_id": str(db_article.id),
                            "title": db_article.title[:100],
                            "source": db_article.source_name,
                            "language": db_article.language,
                            "region": db_article.region,
                            "category": db_article.category,
                            "url": db_article.url,
                            "published_at": str(db_article.published_at) if db_article.published_at else None,
                        }
                    ))

                if docs:
                    vs.add_documents(docs)

                # Breaking news alert
                if db_article.is_breaking:
                    article_dict = {
                        "id": str(db_article.id),
                        "title": db_article.title,
                        "summary": db_article.summary,
                        "source_name": db_article.source_name,
                        "language": db_article.language,
                        "region": db_article.region,
                        "is_breaking": True,
                    }
                    try:
                        await broadcast_breaking_news(article_dict)
                    except Exception:
                        pass

                saved_count += 1

            except Exception as e:
                error_msg = f"Failed to save article '{article_data.get('title', '')[:40]}': {e}"
                logger.error(error_msg)
                errors.append(error_msg)
                await db.rollback()
                continue

        await db.commit()

    logger.info(f"[IngestionGraph] Saved {saved_count}/{len(articles)} articles")
    return {"saved_count": saved_count, "errors": errors}


# ─── Build the graph ─────────────────────────────────────────────────────────

def build_ingestion_graph() -> StateGraph:
    """Build and compile the LangGraph ingestion pipeline."""
    workflow = StateGraph(IngestionState)

    workflow.add_node("classify", classify_node)
    workflow.add_node("summarize", summarize_node)
    workflow.add_node("embed_store", embed_and_store_node)

    workflow.set_entry_point("classify")
    workflow.add_edge("classify", "summarize")
    workflow.add_edge("summarize", "embed_store")
    workflow.add_edge("embed_store", END)

    return workflow.compile()


# Singleton compiled graph
ingestion_graph = build_ingestion_graph()


async def run_ingestion_pipeline(raw_articles: List[Dict[str, Any]]) -> IngestionState:
    """Run the full ingestion pipeline on a list of raw article dicts."""
    if not raw_articles:
        return IngestionState(
            raw_articles=[], classified_articles=[], summarized_articles=[],
            embedded_articles=[], saved_count=0, errors=[]
        )
    initial_state: IngestionState = {
        "raw_articles": raw_articles,
        "classified_articles": [],
        "summarized_articles": [],
        "embedded_articles": [],
        "saved_count": 0,
        "errors": [],
    }
    result = await ingestion_graph.ainvoke(initial_state)
    return result
