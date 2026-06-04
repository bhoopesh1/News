import { Article } from '@/types';

const BASE = 'https://newsdata.io/api/1';
const KEY = process.env.NEXT_PUBLIC_NEWSDATA_API_KEY || '';

// NewsData.io uses ISO 639-1 codes directly (en, hi, ta etc.) — NOT full names
const VALID_LANGS: Record<string, string> = {
  en: 'en', hi: 'hi', ta: 'ta',
  te: 'te', ml: 'ml', bn: 'bn',
  mr: 'mr', gu: 'gu', pa: 'pa',
  all: 'en',
};

// Category mapping — NewsData supported values
const CAT_MAP: Record<string, string> = {
  all: 'top', general: 'top', politics: 'politics',
  technology: 'technology', sports: 'sports',
  business: 'business', entertainment: 'entertainment',
  health: 'health', science: 'science', crime: 'crime',
  education: 'education', environment: 'environment',
};

// Indian regions → keyword queries
const REGION_KEYWORDS: Record<string, string> = {
  national: '', global: '',
  tamil_nadu: 'Tamil Nadu',
  maharashtra: 'Maharashtra',
  delhi: 'Delhi',
  karnataka: 'Karnataka',
  kerala: 'Kerala',
  gujarat: 'Gujarat',
  rajasthan: 'Rajasthan',
  telangana: 'Telangana',
  west_bengal: 'West Bengal',
  uttar_pradesh: 'Uttar Pradesh',
  andhra_pradesh: 'Andhra Pradesh',
  bihar: 'Bihar',
  madhya_pradesh: 'Madhya Pradesh',
  assam: 'Assam',
  punjab: 'Punjab',
};

function getLang(code?: string): string {
  return VALID_LANGS[code || 'en'] || 'en';
}

function getTimeParam(timeRange?: string): string | null {
  if (!timeRange || timeRange === 'all') return null;
  const now = new Date();
  if (timeRange === 'today') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    return start.toISOString().replace('T', ' ').slice(0, 19);
  }
  if (timeRange === 'last_24h' || timeRange === '24h') {
    return new Date(now.getTime() - 86400000).toISOString().replace('T', ' ').slice(0, 19);
  }
  if (timeRange === 'week') {
    return new Date(now.getTime() - 7 * 86400000).toISOString().replace('T', ' ').slice(0, 19);
  }
  if (timeRange === 'month') {
    return new Date(now.getTime() - 30 * 86400000).toISOString().replace('T', ' ').slice(0, 19);
  }
  return null;
}

function mapItem(item: any): Article {
  return {
    id: item.article_id || `nd-${Math.random().toString(36).slice(2)}`,
    title: item.title || '',
    content: item.content || item.description || '',
    summary: item.description || '',
    key_points: item.keywords?.slice(0, 3) || [],
    url: item.link || '',
    image_url: item.image_url || '',
    source_name: item.source_name || item.source_id || 'NewsData',
    source_domain: item.source_id || '',
    language: item.language || 'en',
    region: 'national',
    category: Array.isArray(item.category) ? item.category[0] : (item.category || 'general'),
    tags: item.keywords?.slice(0, 5) || [],
    published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
    is_breaking: false,
    sentiment: (item.sentiment as 'positive' | 'negative' | 'neutral') || 'neutral',
    importance_score: item.source_priority ? Math.min(0.99, 1 - item.source_priority / 1000) : 0.7,
    status: 'active',
  };
}

async function ndFetch(endpoint: string, params: URLSearchParams): Promise<Article[]> {
  params.set('apikey', KEY);
  const url = `${BASE}/${endpoint}?${params}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`NewsData API error ${res.status}: ${body}`);
  }
  const data = await res.json();
  if (data.status === 'error') {
    throw new Error(`NewsData: ${data.results?.message || 'Unknown error'}`);
  }
  if (!data.results?.length) return [];
  return data.results.filter((r: any) => r.title?.length > 10).map(mapItem);
}

export async function fetchNewsData(filters?: {
  language?: string;
  region?: string;
  city?: string;
  category?: string;
  time_range?: string;
  query?: string;
}): Promise<Article[]> {
  const params = new URLSearchParams({
    country: 'in',
    language: getLang(filters?.language),
  });

  if (filters?.category && filters.category !== 'all') {
    params.set('category', CAT_MAP[filters.category] || 'top');
  }

  const regionKw = filters?.city ||
    (filters?.region ? REGION_KEYWORDS[filters.region] : '') || '';
  if (regionKw) params.set('qInTitle', regionKw);

  const timeStart = getTimeParam(filters?.time_range);
  if (timeStart) params.set('pubDateStart', timeStart);

  if (filters?.query) {
    params.set('q', filters.query);
    params.delete('qInTitle');
  }

  return ndFetch('latest', params);
}

export async function fetchBreakingNews(language = 'en'): Promise<Article[]> {
  const params = new URLSearchParams({
    country: 'in',
    language: getLang(language),
    category: 'top',
    pubDateStart: new Date(Date.now() - 6 * 3600000).toISOString().replace('T', ' ').slice(0, 19),
  });
  const articles = await ndFetch('latest', params);
  return articles.slice(0, 5).map(a => ({ ...a, is_breaking: true }));
}

export async function fetchTrending(language = 'en'): Promise<Article[]> {
  const params = new URLSearchParams({
    country: 'in',
    language: getLang(language),
    category: 'top',
  });
  const articles = await ndFetch('latest', params);
  return articles
    .sort((a, b) => (b.importance_score || 0) - (a.importance_score || 0))
    .slice(0, 10);
}

export async function fetchRegionalNews(region: string, language = 'en'): Promise<Article[]> {
  const kw = REGION_KEYWORDS[region];
  if (!kw) return [];
  const params = new URLSearchParams({
    country: 'in',
    language: getLang(language),
    qInTitle: kw,
  });
  return ndFetch('latest', params);
}

export async function searchNewsData(query: string, filters?: {
  language?: string;
  category?: string;
}): Promise<Article[]> {
  const params = new URLSearchParams({
    country: 'in',
    language: getLang(filters?.language),
    q: query,
  });
  if (filters?.category && filters.category !== 'all') {
    params.set('category', CAT_MAP[filters.category] || 'top');
  }
  return ndFetch('latest', params);
}
