"""LangGraph RAG query pipeline: Retrieve → Rerank → Generate."""
import logging
from typing import TypedDict, List, Dict, Any, Optional

from langgraph.graph import StateGraph, END

logger = logging.getLogger(__name__)


class QueryState(TypedDict):
    """State for the RAG query pipeline."""
    query: str
    filters: Optional[Dict[str, Any]]
    user_id: Optional[str]
    conversation_history: Optional[List[Dict[str, Any]]]
    retrieved_docs: List[Any]
    reranked_docs: List[Any]
    answer: str
    sources: List[Dict[str, Any]]
    language: str


# ─── Nodes ───────────────────────────────────────────────────────────────────

async def retrieve_node(state: QueryState) -> dict:
    """Retrieve documents from FAISS with metadata filtering."""
    from app.rag import vector_store as vs
    logger.info(f"[QueryGraph] Retrieving for: '{state['query'][:60]}'")
    docs = vs.search_with_filter(
        query=state["query"],
        filters=state.get("filters"),
        k=20,
    )
    return {"retrieved_docs": docs}


async def rerank_node(state: QueryState) -> dict:
    """Rerank retrieved documents using BGE cross-encoder."""
    from app.rag.reranker import rerank
    docs = state.get("retrieved_docs", [])
    reranked = rerank(state["query"], docs, top_k=5)
    return {"reranked_docs": reranked}


async def generate_node(state: QueryState) -> dict:
    """Generate LLM response from reranked documents."""
    from app.rag.retriever import _generate_answer
    docs = state.get("reranked_docs", [])
    query = state["query"]

    context_parts = []
    sources = []
    seen = set()

    for doc in docs:
        meta = doc.metadata
        art_id = meta.get("article_id", "")
        if art_id not in seen:
            seen.add(art_id)
            context_parts.append(
                f"[Source: {meta.get('source', 'Unknown')}]\n{doc.page_content}"
            )
            sources.append({
                "id": art_id,
                "title": meta.get("title", doc.page_content[:80]),
                "source_name": meta.get("source"),
                "url": meta.get("url"),
                "language": meta.get("language", "en"),
                "published_at": meta.get("published_at"),
            })

    context = "\n\n---\n\n".join(context_parts) if context_parts else "No relevant news found."
    answer = _generate_answer(query, context, state.get("conversation_history"))
    lang = (state.get("filters") or {}).get("language", "en")

    return {"answer": answer, "sources": sources, "language": lang}


# ─── Build graph ─────────────────────────────────────────────────────────────

def build_query_graph() -> StateGraph:
    workflow = StateGraph(QueryState)
    workflow.add_node("retrieve", retrieve_node)
    workflow.add_node("rerank", rerank_node)
    workflow.add_node("generate", generate_node)
    workflow.set_entry_point("retrieve")
    workflow.add_edge("retrieve", "rerank")
    workflow.add_edge("rerank", "generate")
    workflow.add_edge("generate", END)
    return workflow.compile()


query_graph = build_query_graph()


async def run_query_pipeline(
    query: str,
    filters: Optional[Dict[str, Any]] = None,
    user_id: Optional[str] = None,
    conversation_history: Optional[List[Dict[str, Any]]] = None,
) -> Dict[str, Any]:
    """Run the RAG query pipeline and return answer + sources."""
    initial: QueryState = {
        "query": query,
        "filters": filters,
        "user_id": user_id,
        "conversation_history": conversation_history,
        "retrieved_docs": [],
        "reranked_docs": [],
        "answer": "",
        "sources": [],
        "language": (filters or {}).get("language", "en"),
    }
    result = await query_graph.ainvoke(initial)
    return {
        "answer": result["answer"],
        "sources": result["sources"],
        "language": result["language"],
    }
