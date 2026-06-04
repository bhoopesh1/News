"""URL deduplication via SHA-256 hashing."""
import hashlib


def url_to_hash(url: str) -> str:
    """Return SHA-256 hex digest of the URL for use as external_id."""
    return hashlib.sha256(url.strip().encode("utf-8")).hexdigest()


def text_to_hash(text: str) -> str:
    """Hash any text string."""
    return hashlib.sha256(text.encode("utf-8")).hexdigest()
