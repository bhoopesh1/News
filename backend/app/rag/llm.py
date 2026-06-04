"""LLM factory — returns a LangChain chat model (Groq or Ollama)."""
import logging
from functools import lru_cache

logger = logging.getLogger(__name__)


@lru_cache(maxsize=1)
def get_llm(temperature: float = 0.3):
    """Return the configured LLM. Groq if key is set, else Ollama."""
    from app.config import settings

    if settings.LLM_PROVIDER == "groq" and settings.GROQ_API_KEY:
        try:
            from langchain_groq import ChatGroq
            logger.info("Using Groq LLM: %s", settings.GROQ_MODEL)
            return ChatGroq(
                api_key=settings.GROQ_API_KEY,
                model=settings.GROQ_MODEL,
                temperature=temperature,
                max_tokens=2048,
            )
        except ImportError:
            logger.warning("langchain-groq not installed, falling back to Ollama")

    # Fallback: Ollama
    try:
        from langchain_ollama import ChatOllama
        logger.info("Using Ollama LLM: %s", settings.LLM_MODEL)
        return ChatOllama(
            base_url=settings.OLLAMA_BASE_URL,
            model=settings.LLM_MODEL,
            temperature=temperature,
        )
    except ImportError:
        from langchain_community.llms import Ollama
        return Ollama(
            base_url=settings.OLLAMA_BASE_URL,
            model=settings.LLM_MODEL,
        )


def get_llm_fresh(temperature: float = 0.3):
    """Non-cached version for cases needing different temperatures."""
    from app.config import settings

    if settings.LLM_PROVIDER == "groq" and settings.GROQ_API_KEY:
        try:
            from langchain_groq import ChatGroq
            return ChatGroq(
                api_key=settings.GROQ_API_KEY,
                model=settings.GROQ_MODEL,
                temperature=temperature,
                max_tokens=2048,
            )
        except ImportError:
            pass

    try:
        from langchain_ollama import ChatOllama
        return ChatOllama(
            base_url=settings.OLLAMA_BASE_URL,
            model=settings.LLM_MODEL,
            temperature=temperature,
        )
    except ImportError:
        from langchain_community.llms import Ollama
        return Ollama(base_url=settings.OLLAMA_BASE_URL, model=settings.LLM_MODEL)
