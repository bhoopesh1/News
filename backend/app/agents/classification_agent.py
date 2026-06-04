"""Classification Agent — tags articles with language, region, category, sentiment."""
import logging
from typing import Dict, Any, List

from app.utils.metadata_extractor import (
    detect_language,
    extract_region,
    classify_category,
    analyze_sentiment,
    is_breaking,
    compute_importance,
)

logger = logging.getLogger(__name__)


class ClassificationAgent:
    """
    Takes a raw article dict and returns enriched metadata.
    Fast, keyword-based — no GPU required.
    """

    def enrich(self, article: Dict[str, Any]) -> Dict[str, Any]:
        """Enrich a single article with classification metadata."""
        title = article.get("title", "")
        content = article.get("content", "") or ""
        combined = f"{title} {content}"

        # Language detection — trust source language if provided and non-English
        if not article.get("language") or article.get("language") == "en":
            article["language"] = detect_language(combined)

        # Region extraction
        if not article.get("region"):
            article["region"] = extract_region(combined)

        # Category classification
        if not article.get("category"):
            article["category"] = classify_category(title, content)

        # Sentiment analysis
        sentiment_label, sentiment_score = analyze_sentiment(combined)
        article["sentiment"] = sentiment_label
        article["sentiment_score"] = sentiment_score

        # Breaking news detection
        article["is_breaking"] = is_breaking(title, content)

        # Importance score
        article["importance_score"] = compute_importance(
            is_breaking_news=article["is_breaking"],
            sentiment_score=sentiment_score,
        )

        return article

    def enrich_batch(self, articles: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """Enrich a batch of articles."""
        enriched = []
        for article in articles:
            try:
                enriched.append(self.enrich(article))
            except Exception as e:
                logger.warning(f"Classification error for '{article.get('title', '')}': {e}")
                enriched.append(article)
        return enriched
