import { Article, Filters, FeedResponse, SearchResponse, ChatResponse, Alert, User } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchWithFallback<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

export const api = {
  // Feed
  getFeed: (filters: Partial<Filters> & { page?: number; limit?: number }) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') params.set(k, String(v)); });
    return fetchWithFallback<FeedResponse>(`${API_URL}/feed?${params}`);
  },

  getBreakingNews: (region?: string, language?: string) => {
    const params = new URLSearchParams();
    if (region) params.set('region', region);
    if (language) params.set('language', language);
    return fetchWithFallback<{ articles: Article[] }>(`${API_URL}/feed/breaking?${params}`);
  },

  getTrending: () => fetchWithFallback<{ articles: Article[] }>(`${API_URL}/feed/trending`),

  // Articles
  getArticle: (id: string) => fetchWithFallback<Article>(`${API_URL}/articles/${id}`),

  searchArticles: (query: string, filters?: Partial<Filters>) => {
    const params = new URLSearchParams({ q: query });
    if (filters) {
      Object.entries(filters).forEach(([k, v]) => { if (v && v !== 'all') params.set(k, String(v)); });
    }
    return fetchWithFallback<SearchResponse>(`${API_URL}/articles/search?${params}`);
  },

  getRelatedArticles: (id: string) =>
    fetchWithFallback<{ articles: Article[] }>(`${API_URL}/articles/${id}/related`),

  recordEvent: (articleId: string, eventType: string) =>
    fetchWithFallback(`${API_URL}/articles/${articleId}/event`, {
      method: 'POST',
      body: JSON.stringify({ event_type: eventType }),
    }),

  // Chat
  chat: (query: string, sessionId?: string, filters?: Partial<Filters>, userId?: string) =>
    fetchWithFallback<ChatResponse>(`${API_URL}/chat`, {
      method: 'POST',
      body: JSON.stringify({ query, session_id: sessionId, filters, user_id: userId }),
    }),

  getConversation: (sessionId: string) =>
    fetchWithFallback<{ messages: any[] }>(`${API_URL}/conversations/${sessionId}`),

  // Alerts
  getAlerts: (userId?: string, unreadOnly?: boolean) => {
    const params = new URLSearchParams();
    if (userId) params.set('user_id', userId);
    if (unreadOnly) params.set('unread_only', 'true');
    return fetchWithFallback<{ alerts: Alert[] }>(`${API_URL}/alerts?${params}`);
  },

  markAlertRead: (id: string) =>
    fetchWithFallback(`${API_URL}/alerts/${id}/read`, { method: 'PUT' }),

  // Auth
  register: (email: string, password: string, name: string) =>
    fetchWithFallback<{ user: User; access_token: string }>(`${API_URL}/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    }),

  login: (email: string, password: string) =>
    fetchWithFallback<{ access_token: string; token_type: string }>(`${API_URL}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  getMe: (token: string) =>
    fetchWithFallback<User>(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
};

export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';
