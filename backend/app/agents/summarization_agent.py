"""Summarization Agent — uses Groq (fast cloud LLM) or Ollama (local) to generate summaries."""
import logging
import json
import re
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

SUMMARY_PROMPT = """You are a news summarizer. Analyze this news article and provide a JSON response.

Article title: {title}
Article content: {content}

Respond with ONLY valid JSON in this exact format:
{{
  "summary": "2-3 sentence summary of the article",
  "key_points": ["key point 1", "key point 2", "key point 3"],
  "is_breaking": false
}}"""


class SummarizationAgent:
    """Generates AI summaries using Groq (cloud) or Ollama (local)."""

    def __init__(self):
        self._llm = None

    def _get_llm(self):
        if self._llm is None:
            try:
                from app.rag.llm import get_llm
                self._llm = get_llm(temperature=0.1)
            except Exception as e:
                logger.warning(f"LLM not available: {e}")
        return self._llm

    def summarize(self, article: Dict[str, Any]) -> Dict[str, Any]:
        """Generate summary and key points for an article."""
        title = article.get("title", "")
        content = (article.get("content", "") or "")[:3000]

        if not title:
            return article

        # Try LLM summarization
        llm = self._get_llm()
        if llm:
            try:
                from langchain_core.messages import HumanMessage
                prompt = SUMMARY_PROMPT.format(title=title, content=content or title)
                response = llm.invoke([HumanMessage(content=prompt)])
                text = response.content if hasattr(response, "content") else str(response)
                parsed = self._parse_json_response(text)
                if parsed:
                    article["summary"] = parsed.get("summary", "")
                    article["key_points"] = parsed.get("key_points", [])
                    if parsed.get("is_breaking") and not article.get("is_breaking"):
                        article["is_breaking"] = True
                    logger.info(f"LLM summarized: {title[:60]}")
                    return article
            except Exception as e:
                logger.warning(f"LLM summarization failed: {e}")

        # Fallback: extractive summary (always works, no API needed)
        article["summary"] = self._extractive_summary(title, content)
        article["key_points"] = self._extractive_key_points(content)
        return article

    def _parse_json_response(self, response: str) -> Optional[dict]:
        """Extract JSON from LLM response."""
        try:
            match = re.search(r'\{.*\}', response, re.DOTALL)
            if match:
                return json.loads(match.group())
        except Exception:
            pass
        return None

    def _extractive_summary(self, title: str, content: str) -> str:
        """Simple extractive summary — first 2 sentences of content."""
        if not content:
            return title
        sentences = re.split(r'(?<=[.!?])\s+', content.strip())
        summary_sentences = [s.strip() for s in sentences[:2] if len(s.strip()) > 30]
        return " ".join(summary_sentences) if summary_sentences else content[:200]

    def _extractive_key_points(self, content: str) -> list:
        """Extract first 3 meaningful sentences as key points."""
        if not content:
            return []
        sentences = re.split(r'(?<=[.!?])\s+', content.strip())
        points = [s.strip() for s in sentences if len(s.strip()) > 40][:3]
        return points
