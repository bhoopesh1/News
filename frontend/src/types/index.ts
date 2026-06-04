// Core types for the AI News Intelligence Platform

export interface Article {
  id: string;
  title: string;
  content?: string;
  summary?: string;
  key_points?: string[];
  url?: string;
  image_url?: string;
  source_name?: string;
  source_domain?: string;
  language: string;
  region?: string;
  category?: string;
  sub_category?: string;
  tags?: string[];
  published_at?: string;
  ingested_at?: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  sentiment_score?: number;
  is_breaking?: boolean;
  importance_score?: number;
  status?: string;
}

export interface Filters {
  language: string;
  region: string;
  city?: string;
  category: string;
  time_range: string;
}

export interface FeedResponse {
  articles: Article[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export interface SearchResponse {
  articles: Article[];
  total: number;
  query: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: Article[];
  timestamp: string;
  language?: string;
}

export interface ChatResponse {
  answer: string;
  sources: Article[];
  session_id: string;
  language?: string;
}

export interface Alert {
  id: string;
  user_id?: string;
  article_id?: string;
  article?: Article;
  alert_type: 'breaking' | 'personalized' | 'regional';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface User {
  id: string;
  email?: string;
  name?: string;
  preferred_language: string;
  preferred_regions: string[];
  preferred_categories: string[];
}

export interface NewsSource {
  id: string;
  name: string;
  domain?: string;
  language?: string;
  region?: string;
}

export type CategoryColor = {
  [key: string]: string;
};

export type LanguageLabel = {
  [key: string]: string;
};

export interface NewsSection {
  id: string;
  title: string;
  icon: string;
  articles: Article[];
  loading: boolean;
}

export interface SearchResult {
  articles: Article[];
  query: string;
  total: number;
  source: 'newsdata' | 'rss' | 'mock';
}
