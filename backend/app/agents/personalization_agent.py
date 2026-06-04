"""Personalization Agent — re-ranks articles based on user interest profile."""
import logging
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)


class PersonalizationAgent:
    """
    Re-ranks a list of articles for a specific user based on:
    - Preferred categories (explicit)
    - Preferred regions (explicit)
    - Preferred language
    - Implicit interest profile (category_weights from user events)
    """

    def rerank_for_user(
        self,
        articles: List[Dict[str, Any]],
        user_profile: Optional[Dict[str, Any]] = None,
    ) -> List[Dict[str, Any]]:
        """
        Re-rank articles for a user. Returns articles sorted by relevance score.
        If no user profile, returns articles sorted by importance_score.
        """
        if not articles:
            return []

        if not user_profile:
            return sorted(articles, key=lambda a: a.get("importance_score", 0.5), reverse=True)

        preferred_lang = user_profile.get("preferred_language", "en")
        preferred_regions = set(user_profile.get("preferred_regions", []))
        preferred_categories = set(user_profile.get("preferred_categories", []))
        category_weights: Dict[str, float] = user_profile.get("category_weights", {})

        def score_article(article: Dict) -> float:
            score = article.get("importance_score", 0.5)

            # Language boost
            if article.get("language") == preferred_lang:
                score += 0.15

            # Region boost
            if article.get("region") in preferred_regions:
                score += 0.20

            # Category boost (explicit preference)
            cat = article.get("category", "")
            if cat in preferred_categories:
                score += 0.25

            # Category boost (implicit weights from user events)
            if cat in category_weights:
                score += category_weights[cat] * 0.3

            # Breaking news boost
            if article.get("is_breaking"):
                score += 0.10

            return min(score, 2.0)

        return sorted(articles, key=score_article, reverse=True)

    def update_interest_profile(
        self,
        existing_profile: Dict[str, Any],
        new_events: List[Dict[str, Any]],
        decay_factor: float = 0.95,
    ) -> Dict[str, Any]:
        """
        Update user interest profile based on new events.
        Uses exponential decay for recency weighting.
        Event types: view(+0.1), like(+0.5), share(+0.8), bookmark(+0.6), skip(-0.2)
        """
        weights = existing_profile.get("category_weights", {})
        event_scores = {
            "view": 0.1, "like": 0.5, "share": 0.8, "bookmark": 0.6, "skip": -0.2
        }

        # Apply decay to existing weights
        weights = {k: v * decay_factor for k, v in weights.items()}

        # Apply new event signals
        for event in new_events:
            category = event.get("category", "")
            if not category:
                continue
            signal = event_scores.get(event.get("event_type", "view"), 0.1)
            weights[category] = weights.get(category, 0.0) + signal

        # Normalize to [0, 1]
        if weights:
            max_w = max(abs(v) for v in weights.values())
            if max_w > 0:
                weights = {k: max(0.0, v / max_w) for k, v in weights.items()}

        existing_profile["category_weights"] = weights
        return existing_profile
