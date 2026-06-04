"""Full RAG retrieval pipeline: filter → FAISS → rerank → LLM (Groq/Ollama)."""
import logging
from typing import Optional, Dict, Any, List

from langchain_core.documents import Document
from langchain_core.messages import HumanMessage, SystemMessage

from app.config import settings
from app.rag import vector_store, reranker

logger = logging.getLogger(__name__)

SYSTEM_MSG = """You are NewsAI, a helpful multilingual news assistant.
Use the provided news excerpts to answer accurately and concisely.

Guidelines:
- Answer based ONLY on the provided news context
- Be factual, objective, and cite which sources you used
- If the question is in Tamil, Hindi, or another Indian language — respond in that language
- Keep answers concise (2-4 sentences for simple queries, more for complex ones)
- If the context lacks enough info, say so honestly

News context:
{context}"""


def _get_llm():
    """Get Groq or Ollama LLM via factory."""
    try:
        from app.rag.llm import get_llm
        return get_llm(temperature=0.2)
    except Exception as e:
        logger.error(f"Failed to load LLM: {e}")
        return None


def retrieve_and_generate(
    query: str,
    filters: Optional[Dict[str, Any]] = None,
    conversation_history: Optional[List[dict]] = None,
    user_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Full RAG pipeline:
    1. Retrieve from FAISS with metadata filter
    2. Rerank results
    3. Generate LLM response
    """
    raw_docs = vector_store.search_with_filter(query, filters=filters, k=20)
    top_docs = reranker.rerank(query, raw_docs, top_k=5)

    context_parts = []
    sources = []
    seen_articles = set()

    for doc in top_docs:
        meta = doc.metadata
        article_id = meta.get("article_id", "")
        if article_id not in seen_articles:
            seen_articles.add(article_id)
            context_parts.append(
                f"[Source: {meta.get('source', 'Unknown')}]\n{doc.page_content}"
            )
            sources.append({
                "id": article_id,
                "title": meta.get("title", doc.page_content[:80]),
                "source_name": meta.get("source"),
                "url": meta.get("url"),
                "language": meta.get("language", "en"),
                "published_at": meta.get("published_at"),
            })

    context = "\n\n---\n\n".join(context_parts) if context_parts else "No relevant news found."
    answer = _generate_answer(query, context, conversation_history)
    lang = filters.get("language", "en") if filters else "en"

    return {"answer": answer, "sources": sources, "language": lang}


def _generate_answer(
    question: str,
    context: str,
    history: Optional[List[dict]] = None,
) -> str:
    """Generate answer using Groq (fast) or Ollama (local)."""
    llm = _get_llm()
    if llm is None:
        if context and context != "No relevant news found.":
            return f"Based on available news: {context[:500]}..."
        return (
            "The AI assistant is not configured. "
            "Please set GROQ_API_KEY in your .env file or start Ollama locally."
        )

    try:
        messages = [SystemMessage(content=SYSTEM_MSG.format(context=context))]

        # Add conversation history
        if history:
            from langchain_core.messages import AIMessage
            for msg in history[-4:]:  # last 4 messages for context
                if msg.get("role") == "user":
                    messages.append(HumanMessage(content=msg["content"]))
                elif msg.get("role") == "assistant":
                    messages.append(AIMessage(content=msg["content"]))

        messages.append(HumanMessage(content=question))
        response = llm.invoke(messages)
        text = response.content if hasattr(response, "content") else str(response)
        return text.strip() or "I could not generate a response."
    except Exception as e:
        logger.error(f"LLM generation error: {e}")
        if context and context != "No relevant news found.":
            return f"Based on available news: {context[:500]}..."
        return "I encountered an error. Please try again."
