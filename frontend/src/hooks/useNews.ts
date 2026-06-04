'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { Article, Filters } from '@/types';
import { MOCK_ARTICLES } from '@/lib/utils';
import { fetchNewsData } from '@/lib/newsdata';
import { fetchLiveNews } from '@/lib/rss';

const PAGE_SIZE = 12;

export function useNews(filters: Partial<Filters>) {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(1);
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  const fetchNews = useCallback(async () => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setIsDemoMode(false);
    setPage(1);

    try {
      // ── 1. NewsData.io (primary — live, structured, multilingual) ──
      const live = await fetchNewsData({
        language: filters.language,
        region: filters.region,
        category: filters.category,
      });

      if (live.length > 0) {
        // Apply time range filter client-side
        const now = Date.now();
        const filtered = live.filter(a => {
          if (!filters.time_range || filters.time_range === 'all') return true;
          const age = now - new Date(a.published_at || 0).getTime();
          if (filters.time_range === 'today') return age < 86400000;
          if (filters.time_range === 'week')  return age < 604800000;
          if (filters.time_range === 'month') return age < 2592000000;
          return true;
        });

        const toShow = filtered.length > 0 ? filtered : live;
        setAllArticles(toShow);
        setArticles(toShow.slice(0, PAGE_SIZE));
        setHasMore(toShow.length > PAGE_SIZE);
        setIsDemoMode(false);
        setLoading(false);
        return;
      }
    } catch (e) {
      console.warn('NewsData.io unavailable, trying RSS feeds...');
    }

    try {
      // ── 2. RSS feeds (fallback) ──
      const rss = await fetchLiveNews({
        language: filters.language,
        region: filters.region,
        category: filters.category,
      });

      if (rss.length > 0) {
        setAllArticles(rss);
        setArticles(rss.slice(0, PAGE_SIZE));
        setHasMore(rss.length > PAGE_SIZE);
        setIsDemoMode(false);
        setLoading(false);
        return;
      }
    } catch (e) {
      console.warn('RSS feeds unavailable, using demo articles');
    }

    // ── 3. Mock articles (always works) ──
    setIsDemoMode(true);
    setAllArticles(MOCK_ARTICLES);
    setArticles(MOCK_ARTICLES.slice(0, PAGE_SIZE));
    setHasMore(false);
    setLoading(false);
  }, [filters.language, filters.region, filters.category, filters.time_range]);

  useEffect(() => {
    fetchNews();
    return () => { abortRef.current?.abort(); };
  }, [fetchNews]);

  const loadMore = useCallback(() => {
    const next = page + 1;
    setArticles(allArticles.slice(0, next * PAGE_SIZE));
    setPage(next);
    setHasMore(allArticles.length > next * PAGE_SIZE);
  }, [page, allArticles]);

  const refresh = useCallback(() => {
    fetchNews();
  }, [fetchNews]);

  return {
    articles,
    loading: loading && articles.length === 0,
    isDemoMode,
    hasMore,
    loadMore,
    refresh,
  };
}
