-- AI News Intelligence Platform — PostgreSQL Schema
-- Run once to initialize the database

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ─── Articles ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    external_id VARCHAR(512) UNIQUE NOT NULL,
    title TEXT NOT NULL,
    content TEXT,
    summary TEXT,
    key_points JSONB DEFAULT '[]',
    url VARCHAR(2048),
    image_url VARCHAR(2048),
    source_name VARCHAR(255),
    source_domain VARCHAR(255),
    language CHAR(5) NOT NULL DEFAULT 'en',
    title_en TEXT,
    summary_en TEXT,
    region VARCHAR(100),
    state_code CHAR(2),
    country CHAR(2) DEFAULT 'IN',
    category VARCHAR(50),
    sub_category VARCHAR(100),
    tags JSONB DEFAULT '[]',
    published_at TIMESTAMPTZ,
    ingested_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    sentiment VARCHAR(20),
    sentiment_score FLOAT,
    is_breaking BOOLEAN DEFAULT FALSE,
    importance_score FLOAT DEFAULT 0.5,
    embedding_model VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active'
);

CREATE INDEX IF NOT EXISTS idx_articles_language ON articles(language);
CREATE INDEX IF NOT EXISTS idx_articles_region ON articles(region);
CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category);
CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_breaking ON articles(is_breaking, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_importance ON articles(importance_score DESC);
CREATE INDEX IF NOT EXISTS idx_articles_composite ON articles(language, region, category, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_articles_status ON articles(status);

-- ─── Article Chunks ──────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS article_chunks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    article_id UUID REFERENCES articles(id) ON DELETE CASCADE,
    chunk_index INTEGER NOT NULL,
    content TEXT NOT NULL,
    faiss_id BIGINT UNIQUE,
    token_count INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_chunks_article ON article_chunks(article_id);
CREATE INDEX IF NOT EXISTS idx_chunks_faiss ON article_chunks(faiss_id);

-- ─── News Sources ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS news_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) UNIQUE,
    rss_url VARCHAR(2048),
    api_type VARCHAR(20),
    language CHAR(5),
    region VARCHAR(100),
    default_category VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    fetch_interval_minutes INTEGER DEFAULT 15,
    last_fetched_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Users ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE,
    name VARCHAR(255),
    password_hash TEXT,
    preferred_language CHAR(5) DEFAULT 'en',
    preferred_regions JSONB DEFAULT '[]',
    preferred_categories JSONB DEFAULT '[]',
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ─── User Events ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    article_id UUID REFERENCES articles(id) ON DELETE SET NULL,
    event_type VARCHAR(20),
    duration_seconds INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_events_user ON user_events(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_user_events_article ON user_events(article_id);

-- ─── User Interest Profiles ──────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_interest_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) UNIQUE,
    category_weights JSONB DEFAULT '{}',
    topic_clusters JSONB DEFAULT '[]',
    last_updated TIMESTAMPTZ DEFAULT NOW()
);

-- ─── Alerts ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    article_id UUID REFERENCES articles(id) ON DELETE SET NULL,
    alert_type VARCHAR(30),
    title TEXT,
    message TEXT,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_alerts_user ON alerts(user_id, is_read, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_type ON alerts(alert_type, created_at DESC);

-- ─── Conversations ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    session_id UUID,
    messages JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_conversations_session ON conversations(session_id);
CREATE INDEX IF NOT EXISTS idx_conversations_user ON conversations(user_id, updated_at DESC);

-- ─── Seed News Sources ───────────────────────────────────────────────────────
INSERT INTO news_sources (name, domain, rss_url, api_type, language, region, default_category) VALUES
  ('The Hindu', 'thehindu.com', 'https://www.thehindu.com/feeder/default.rss', 'rss', 'en', 'national', 'general'),
  ('Times of India', 'timesofindia.com', 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', 'rss', 'en', 'national', 'general'),
  ('NDTV', 'ndtv.com', 'https://feeds.feedburner.com/ndtvnews-top-stories', 'rss', 'en', 'national', 'general'),
  ('BBC India', 'bbc.com', 'http://feeds.bbci.co.uk/news/world/asia/india/rss.xml', 'rss', 'en', 'national', 'general'),
  ('BBC Tamil', 'bbc.com/tamil', 'http://feeds.bbci.co.uk/tamil/rss.xml', 'rss', 'ta', 'tamil_nadu', 'general'),
  ('Amar Ujala', 'amarujala.com', 'https://www.amarujala.com/rss/breaking-news.xml', 'rss', 'hi', 'national', 'general'),
  ('NavBharat Times', 'navbharattimes.com', 'https://navbharattimes.indiatimes.com/rssfeedsdefault.cms', 'rss', 'hi', 'national', 'general'),
  ('Live Hindustan', 'livehindustan.com', 'https://www.livehindustan.com/rss/feed/3127', 'rss', 'hi', 'national', 'general')
ON CONFLICT (domain) DO NOTHING;
