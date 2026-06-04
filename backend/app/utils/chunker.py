"""Text chunking utilities for the RAG pipeline."""
from typing import List


def chunk_text(text: str, chunk_size: int = 512, overlap: int = 50) -> List[str]:
    """
    Split text into overlapping chunks by approximate token count.
    Uses word-level splitting as a proxy for tokens (~1.3 words/token).
    """
    if not text or not text.strip():
        return []

    words = text.split()
    if not words:
        return []

    # Approximate words per chunk (512 tokens ≈ 384 words at 1.33 words/token)
    words_per_chunk = int(chunk_size * 0.75)
    overlap_words = int(overlap * 0.75)

    chunks = []
    start = 0
    while start < len(words):
        end = min(start + words_per_chunk, len(words))
        chunk = " ".join(words[start:end])
        if chunk.strip():
            chunks.append(chunk)
        if end >= len(words):
            break
        start += words_per_chunk - overlap_words

    return chunks


def chunk_article(title: str, content: str, summary: str = "") -> List[str]:
    """
    Chunk an article. Returns a list of chunks, each enriched with title prefix.
    The first chunk always includes the title for context.
    """
    full_text = f"{title}\n\n{summary}\n\n{content}".strip() if content else f"{title}\n\n{summary}".strip()
    raw_chunks = chunk_text(full_text)

    # Prepend title to each chunk for better retrieval context
    enriched = []
    for i, chunk in enumerate(raw_chunks):
        if i == 0:
            enriched.append(chunk)  # First chunk already has title
        else:
            enriched.append(f"[{title[:80]}] {chunk}")

    return enriched if enriched else [title]
