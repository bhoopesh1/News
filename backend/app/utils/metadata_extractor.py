"""Metadata extraction: language, region, category, sentiment from news articles."""
import logging
import re
from typing import Optional, Tuple

logger = logging.getLogger(__name__)

# ─── India location → region mapping ────────────────────────────────────────
INDIA_LOCATIONS: dict[str, str] = {
    "chennai": "tamil_nadu", "coimbatore": "tamil_nadu", "madurai": "tamil_nadu",
    "trichy": "tamil_nadu", "tiruchirappalli": "tamil_nadu", "salem": "tamil_nadu",
    "tirunelveli": "tamil_nadu", "erode": "tamil_nadu", "vellore": "tamil_nadu",
    "mumbai": "maharashtra", "pune": "maharashtra", "nagpur": "maharashtra",
    "nashik": "maharashtra", "thane": "maharashtra", "aurangabad": "maharashtra",
    "delhi": "delhi", "new delhi": "delhi", "noida": "delhi",
    "bengaluru": "karnataka", "bangalore": "karnataka", "mysuru": "karnataka",
    "mysore": "karnataka", "hubli": "karnataka", "mangaluru": "karnataka",
    "hyderabad": "telangana", "warangal": "telangana", "karimnagar": "telangana",
    "secunderabad": "telangana",
    "kolkata": "west_bengal", "howrah": "west_bengal", "durgapur": "west_bengal",
    "ahmedabad": "gujarat", "surat": "gujarat", "vadodara": "gujarat", "rajkot": "gujarat",
    "jaipur": "rajasthan", "jodhpur": "rajasthan", "udaipur": "rajasthan",
    "lucknow": "uttar_pradesh", "kanpur": "uttar_pradesh", "varanasi": "uttar_pradesh",
    "agra": "uttar_pradesh", "allahabad": "uttar_pradesh", "prayagraj": "uttar_pradesh",
    "patna": "bihar", "gaya": "bihar",
    "bhopal": "madhya_pradesh", "indore": "madhya_pradesh", "gwalior": "madhya_pradesh",
    "thiruvananthapuram": "kerala", "kochi": "kerala", "kozhikode": "kerala",
    "thrissur": "kerala", "kollam": "kerala",
    "bhubaneswar": "odisha", "cuttack": "odisha", "puri": "odisha",
    "guwahati": "assam", "dibrugarh": "assam",
    "chandigarh": "punjab", "amritsar": "punjab", "ludhiana": "punjab",
    "visakhapatnam": "andhra_pradesh", "vijayawada": "andhra_pradesh",
    "ranchi": "jharkhand", "jamshedpur": "jharkhand",
    "raipur": "chhattisgarh",
    "shimla": "himachal_pradesh",
    "dehradun": "uttarakhand",
    "jammu": "jammu_kashmir", "srinagar": "jammu_kashmir",
}

# ─── Category keyword mapping ────────────────────────────────────────────────
CATEGORY_KEYWORDS: dict[str, list[str]] = {
    "politics": [
        "election", "minister", "parliament", "government", "party", "vote", "BJP",
        "Congress", "DMK", "AIADMK", "AAP", "Rahul", "Modi", "CM", "Governor",
        "legislative", "assembly", "lok sabha", "rajya sabha", "political",
        "democracy", "coalition", "opposition", "ruling party",
    ],
    "technology": [
        "AI", "artificial intelligence", "tech", "software", "startup", "digital",
        "cyber", "app", "data", "cloud", "robot", "machine learning", "blockchain",
        "5G", "smartphone", "internet", "computer", "algorithm", "automation",
        "ISRO", "satellite", "drone", "coding", "developer",
    ],
    "sports": [
        "cricket", "football", "IPL", "match", "tournament", "player", "team",
        "score", "win", "lose", "championship", "World Cup", "Olympic", "athlete",
        "goal", "wicket", "century", "league", "coach", "stadium", "medal",
    ],
    "business": [
        "market", "stock", "economy", "GDP", "company", "invest", "bank",
        "revenue", "profit", "trade", "import", "export", "startup", "fund",
        "equity", "share", "Sensex", "Nifty", "rupee", "inflation", "RBI",
        "merger", "acquisition", "IPO", "budget", "tax",
    ],
    "health": [
        "hospital", "doctor", "disease", "medicine", "vaccine", "health",
        "patient", "treatment", "virus", "cancer", "diabetes", "surgery",
        "WHO", "AIIMS", "pharmacy", "drug", "epidemic", "pandemic", "nutrition",
        "mental health", "medical", "clinical",
    ],
    "entertainment": [
        "film", "movie", "actor", "actress", "music", "celebrity", "award",
        "Bollywood", "Kollywood", "Tollywood", "OTT", "Netflix", "cinema",
        "director", "release", "box office", "album", "song", "concert",
        "streaming", "web series", "reality show",
    ],
    "science": [
        "research", "scientist", "space", "ISRO", "NASA", "discovery",
        "study", "experiment", "physics", "chemistry", "biology", "genome",
        "climate", "astronomy", "rover", "mission", "telescope", "quantum",
    ],
    "crime": [
        "police", "arrest", "murder", "theft", "court", "judge", "crime",
        "accused", "FIR", "case", "trial", "verdict", "conviction", "fraud",
        "corruption", "scam", "CBI", "ED", "investigation", "robbery", "assault",
    ],
    "education": [
        "school", "college", "university", "student", "exam", "NEET", "JEE",
        "admission", "teacher", "curriculum", "degree", "scholarship",
        "board", "CBSE", "ICSE", "IIT", "IIM", "campus", "academic",
    ],
    "environment": [
        "climate", "pollution", "flood", "cyclone", "drought", "temperature",
        "forest", "green", "carbon", "emission", "wildlife", "biodiversity",
        "renewable", "solar", "wind energy", "earthquake", "tsunami", "disaster",
        "deforestation", "plastic", "recycling",
    ],
}

BREAKING_KEYWORDS = [
    "breaking", "urgent", "alert", "explosion", "blast", "attack", "earthquake",
    "flood", "death", "killed", "disaster", "emergency", "crash", "accident",
    "fire", "riot", "violence", "shooting", "bomb", "collapse",
]

POSITIVE_WORDS = [
    "win", "success", "growth", "record", "achieve", "launch", "celebrate",
    "improve", "rise", "profit", "award", "new", "best", "approve", "progress",
]
NEGATIVE_WORDS = [
    "kill", "dead", "death", "crash", "accident", "loss", "fail", "crisis",
    "attack", "disaster", "collapse", "arrest", "protest", "riot", "flood",
    "drought", "scam", "fraud", "corruption",
]


def detect_language_simple(text: str) -> str:
    """
    Fast language detection using character range heuristics.
    Falls back to 'en'. For production, use lingua-language-detector.
    """
    if not text:
        return "en"
    sample = text[:200]
    # Tamil: U+0B80–U+0BFF
    if any("\u0B80" <= c <= "\u0BFF" for c in sample):
        return "ta"
    # Hindi/Devanagari: U+0900–U+097F
    if any("\u0900" <= c <= "\u097F" for c in sample):
        return "hi"
    # Telugu: U+0C00–U+0C7F
    if any("\u0C00" <= c <= "\u0C7F" for c in sample):
        return "te"
    # Malayalam: U+0D00–U+0D7F
    if any("\u0D00" <= c <= "\u0D7F" for c in sample):
        return "ml"
    # Bengali: U+0980–U+09FF
    if any("\u0980" <= c <= "\u09FF" for c in sample):
        return "bn"
    # Arabic: U+0600–U+06FF
    if any("\u0600" <= c <= "\u06FF" for c in sample):
        return "ar"
    return "en"


def detect_language(text: str) -> str:
    """Detect language with lingua if available, else heuristic."""
    try:
        from lingua import Language, LanguageDetectorBuilder
        detector = LanguageDetectorBuilder.from_languages(
            Language.ENGLISH, Language.HINDI, Language.TAMIL,
            Language.TELUGU, Language.MALAYALAM, Language.BENGALI,
        ).build()
        lang = detector.detect_language_of(text[:500])
        if lang:
            return lang.iso_code_639_1.name.lower()
    except Exception:
        pass
    return detect_language_simple(text)


def extract_region(text: str) -> str:
    """Extract Indian state/region from article text using keyword matching."""
    text_lower = text.lower()
    # Check multi-word locations first
    for location, region in sorted(INDIA_LOCATIONS.items(), key=lambda x: -len(x[0])):
        if location in text_lower:
            return region
    return "national"


def classify_category(title: str, content: str = "") -> str:
    """Classify article into a category using keyword scoring."""
    combined = (title + " " + content[:500]).lower()
    scores: dict[str, int] = {}
    for category, keywords in CATEGORY_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw.lower() in combined)
        if score > 0:
            scores[category] = score
    if not scores:
        return "general"
    return max(scores, key=lambda k: scores[k])


def analyze_sentiment(text: str) -> Tuple[str, float]:
    """Simple keyword-based sentiment analysis. Returns (label, score)."""
    text_lower = text.lower()
    pos = sum(1 for w in POSITIVE_WORDS if w in text_lower)
    neg = sum(1 for w in NEGATIVE_WORDS if w in text_lower)
    total = pos + neg
    if total == 0:
        return "neutral", 0.0
    score = (pos - neg) / total
    if score > 0.2:
        return "positive", round(score, 3)
    elif score < -0.2:
        return "negative", round(score, 3)
    return "neutral", round(score, 3)


def is_breaking(title: str, content: str = "") -> bool:
    """Check if article qualifies as breaking news."""
    combined = (title + " " + content[:200]).lower()
    return any(kw in combined for kw in BREAKING_KEYWORDS)


def compute_importance(
    is_breaking_news: bool,
    sentiment_score: float,
    source_tier: int = 2,
) -> float:
    """Compute an importance score 0–1."""
    base = 0.5
    if is_breaking_news:
        base += 0.3
    if abs(sentiment_score) > 0.3:
        base += 0.1
    if source_tier == 1:
        base += 0.1
    return min(round(base, 3), 1.0)
