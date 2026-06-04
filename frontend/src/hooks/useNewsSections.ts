'use client';
import { useState, useEffect, useCallback } from 'react';
import { Article } from '@/types';
import { fetchNewsData, fetchBreakingNews, fetchTrending, fetchRegionalNews } from '@/lib/newsdata';
import { MOCK_ARTICLES } from '@/lib/utils';

export interface NewsSections {
  breaking: Article[];
  trending: Article[];
  personalized: Article[];
  regional: Article[];
  all: Article[];
  loading: boolean;
  refresh: () => void;
}

export function useNewsSections(filters: {
  language: string;
  region: string;
  category: string;
  time_range: string;
  city?: string;
}): NewsSections {
  const [breaking, setBreaking] = useState<Article[]>([]);
  const [trending, setTrending] = useState<Article[]>([]);
  const [personalized, setPersonalized] = useState<Article[]>([]);
  const [regional, setRegional] = useState<Article[]>([]);
  const [all, setAll] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [breakingData, trendingData, personalizedData, regionalData] = await Promise.allSettled([
        fetchBreakingNews(filters.language),
        fetchTrending(filters.language),
        fetchNewsData({
          language: filters.language,
          category: filters.category !== 'all' ? filters.category : undefined,
          time_range: filters.time_range,
          city: filters.city,
        }),
        filters.region && filters.region !== 'national' && filters.region !== 'global'
          ? fetchRegionalNews(filters.region, filters.language)
          : Promise.resolve([]),
      ]);

      const b = breakingData.status === 'fulfilled' ? breakingData.value : [];
      const t = trendingData.status === 'fulfilled' ? trendingData.value : [];
      const p = personalizedData.status === 'fulfilled' ? personalizedData.value : [];
      const r = regionalData.status === 'fulfilled' ? regionalData.value : [];

      setBreaking(b);
      setTrending(t);
      setPersonalized(p.length > 0 ? p : MOCK_ARTICLES);
      setRegional(r);

      // Combine all, deduplicate by id
      const seenIds = new Set<string>();
      const combined: Article[] = [];
      for (const a of [...b, ...p, ...t]) {
        if (!seenIds.has(a.id)) { seenIds.add(a.id); combined.push(a); }
      }
      setAll(combined.length > 0 ? combined : MOCK_ARTICLES);
    } catch (e) {
      setPersonalized(MOCK_ARTICLES);
      setAll(MOCK_ARTICLES);
    } finally {
      setLoading(false);
    }
  }, [filters.language, filters.region, filters.category, filters.time_range, filters.city]);

  useEffect(() => {
    loadAll();
    // Auto-refresh every 5 minutes
    const interval = setInterval(loadAll, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadAll]);

  return { breaking, trending, personalized, regional, all, loading, refresh: loadAll };
}
