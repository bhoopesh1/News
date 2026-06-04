'use client';
import { useState, useEffect, useCallback } from 'react';
import { Alert, Article } from '@/types';
import { fetchBreakingNews } from '@/lib/newsdata';
import { MOCK_BREAKING } from '@/lib/utils';

export function useAlerts(language = 'en', category = 'all') {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [breaking, setBreaking] = useState<string[]>([]);
  const [breakingArticles, setBreakingArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const loadBreaking = useCallback(async () => {
    setLoading(true);
    try {
      const articles = await fetchBreakingNews(language);
      setBreakingArticles(articles);

      const headlines = articles.map(a => `🔴 ${a.source_name}: ${a.title}`);
      setBreaking(headlines.length > 0 ? headlines : MOCK_BREAKING);

      // Convert to Alert objects
      const newAlerts: Alert[] = articles.map(a => ({
        id: a.id,
        article_id: a.id,
        article: a,
        alert_type: 'breaking' as const,
        title: a.title,
        message: a.summary || a.title,
        is_read: false,
        created_at: a.published_at || new Date().toISOString(),
      }));

      // Merge with existing, avoid duplicates
      setAlerts(prev => {
        const existingIds = new Set(prev.map(a => a.id));
        const fresh = newAlerts.filter(a => !existingIds.has(a.id));
        const merged = [...fresh, ...prev].slice(0, 50);
        setUnreadCount(merged.filter(a => !a.is_read).length);
        return merged;
      });

      // Browser notification for new breaking news
      if (articles.length > 0 && 'Notification' in window && Notification.permission === 'granted') {
        new Notification('Breaking News — NewsAI', {
          body: articles[0].title,
          icon: '/favicon.svg',
        });
      }
    } catch {
      setBreaking(MOCK_BREAKING);
    } finally {
      setLoading(false);
    }
  }, [language]);

  useEffect(() => {
    loadBreaking();
    // Refresh breaking news every 5 minutes
    const interval = setInterval(loadBreaking, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadBreaking]);

  const requestNotificationPermission = useCallback(async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission();
    }
  }, []);

  const markRead = useCallback((id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, is_read: true } : a));
    setUnreadCount(c => Math.max(0, c - 1));
  }, []);

  const markAllRead = useCallback(() => {
    setAlerts(prev => prev.map(a => ({ ...a, is_read: true })));
    setUnreadCount(0);
  }, []);

  return {
    alerts, breaking, breakingArticles, loading,
    unreadCount, markRead, markAllRead,
    refresh: loadBreaking,
    requestNotificationPermission,
  };
}
