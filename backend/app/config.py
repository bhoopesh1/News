"""Application configuration via environment variables."""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "postgresql+asyncpg://news:newspassword@localhost:5432/newsdb"

    # Redis
    REDIS_URL: str = "redis://localhost:6379"

    # LLM Provider: "groq" or "ollama"
    LLM_PROVIDER: str = "groq"

    # Groq API (https://console.groq.com)
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "llama-3.3-70b-versatile"  # fast + smart

    # Ollama (fallback / local)
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    LLM_MODEL: str = "llama3.1"

    # Embeddings & Vector Store
    EMBEDDING_MODEL: str = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
    FAISS_INDEX_PATH: str = "./faiss_index"

    # News APIs
    GNEWS_API_KEY: str = ""
    NEWSDATA_API_KEY: str = ""

    # Security
    SECRET_KEY: str = "changeme_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440  # 24 hours

    # CORS
    CORS_ORIGINS: str = "http://localhost:3000,http://frontend:3000"

    @property
    def cors_origins_list(self) -> List[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",")]

    @property
    def active_llm(self) -> str:
        """Return the active LLM identifier for logging."""
        if self.LLM_PROVIDER == "groq" and self.GROQ_API_KEY:
            return f"groq/{self.GROQ_MODEL}"
        return f"ollama/{self.LLM_MODEL}"

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
