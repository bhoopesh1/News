'use client';
import { useState, useEffect, useCallback } from 'react';
import { Filters } from '@/types';

const DEFAULT_FILTERS: Filters = {
  language: 'en',
  region: 'national',
  city: '',
  category: 'all',
  time_range: 'today',
};

const STORAGE_KEY = 'newsai_filters_v2';

export function useFilters() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setFilters({ ...DEFAULT_FILTERS, ...parsed });
      }
    } catch {}
    setLoaded(true);
  }, []);

  const updateFilter = useCallback(<K extends keyof Filters>(key: K, value: Filters[K]) => {
    setFilters(prev => {
      const next = { ...prev, [key]: value };
      // If language changes, clear city to avoid conflicting filters
      if (key === 'language') next.city = '';
      // If region changes, clear city
      if (key === 'region') next.city = '';
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
  }, []);

  const setCity = useCallback((city: string) => {
    updateFilter('city', city);
  }, [updateFilter]);

  return { filters, updateFilter, resetFilters, setCity, loaded };
}
