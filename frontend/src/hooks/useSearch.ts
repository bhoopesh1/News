'use client';
import { useState, useCallback } from 'react';
import { Article } from '@/types';
import { searchNewsData } from '@/lib/newsdata';
import { MOCK_ARTICLES } from '@/lib/utils';

export function useSearch() {
  const [results, setResults] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const search = useCallback(async (
    q: string,
    filters?: { language?: string; category?: string }
  ) => {
    if (!q.trim()) return;
    setQuery(q);
    setLoading(true);
    setSearched(true);
    setError('');

    try {
      const articles = await searchNewsData(q.trim(), filters);
      if (articles.length > 0) {
        setResults(articles);
      } else {
        // Client-side fallback: search mock articles
        const ql = q.toLowerCase();
        const filtered = MOCK_ARTICLES.filter(a =>
          a.title.toLowerCase().includes(ql) ||
          a.summary?.toLowerCase().includes(ql) ||
          a.category?.toLowerCase().includes(ql)
        );
        setResults(filtered);
        if (filtered.length === 0) setError('No articles found. Try different keywords.');
      }
    } catch (e: any) {
      setError('Search failed. Please try again.');
      // Fallback to mock search
      const ql = q.toLowerCase();
      setResults(MOCK_ARTICLES.filter(a =>
        a.title.toLowerCase().includes(ql) ||
        a.category?.toLowerCase().includes(ql)
      ));
    } finally {
      setLoading(false);
    }
  }, []);

  const clear = useCallback(() => {
    setResults([]);
    setQuery('');
    setSearched(false);
    setError('');
  }, []);

  return { results, loading, query, searched, error, search, clear };
}
