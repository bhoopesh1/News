import { Article } from '@/types';

// Free RSS→JSON proxy (no API key needed, 10k req/day)
const RSS2JSON = 'https://api.rss2json.com/v1/api.json?rss_url=';

// Categorised RSS feed sources
const RSS_FEEDS = [
  // English — India
  { url: 'https://feeds.feedburner.com/ndtvnews-top-stories', source: 'NDTV', lang: 'en', region: 'national', category: 'general' },
  { url: 'http://feeds.bbci.co.uk/news/world/asia/india/rss.xml', source: 'BBC India', lang: 'en', region: 'national', category: 'general' },
  { url: 'https://timesofindia.indiatimes.com/rssfeedstopstories.cms', source: 'Times of India', lang: 'en', region: 'national', category: 'general' },
  { url: 'https://www.thehindu.com/feeder/default.rss', source: 'The Hindu', lang: 'en', region: 'national', category: 'general' },
  // Technology
  { url: 'https://feeds.feedburner.com/ndtvnews-tech', source: 'NDTV Tech', lang: 'en', region: 'national', category: 'technology' },
  // Sports
  { url: 'https://feeds.feedburner.com/ndtvnews-sports', source: 'NDTV Sports', lang: 'en', region: 'national', category: 'sports' },
  // Tamil
  { url: 'http://feeds.bbci.co.uk/tamil/rss.xml', source: 'BBC Tamil', lang: 'ta', region: 'tamil_nadu', category: 'general' },
  // Hindi
  { url: 'https://www.amarujala.com/rss/breaking-news.xml', source: 'Amar Ujala', lang: 'hi', region: 'national', category: 'general' },
  { url: 'https://navbharattimes.indiatimes.com/rssfeedsdefault.cms', source: 'NavBharat Times', lang: 'hi', region: 'national', category: 'general' },
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  politics: ['election', 'minister', 'parliament', 'government', 'party', 'vote', 'BJP', 'Congress', 'DMK', 'Modi', 'political'],
  technology: ['AI', 'tech', 'software', 'startup', 'digital', 'cyber', 'app', 'data', 'cloud', 'robot', 'iPhone', 'Google', 'Apple'],
  sports: ['cricket', 'football', 'IPL', 'match', 'tournament', 'player', 'team', 'score', 'win', 'loss', 'trophy', 'World Cup'],
  business: ['market', 'stock', 'economy', 'GDP', 'company', 'invest', 'bank', 'revenue', 'profit', 'trade', 'rupee', 'Sensex'],
  health: ['hospital', 'doctor', 'disease', 'medicine', 'vaccine', 'health', 'patient', 'treatment', 'virus', 'COVID'],
  entertainment: ['film', 'movie', 'actor', 'music', 'celebrity', 'award', 'Bollywood', 'Kollywood', 'OTT', 'Netflix'],
  science: ['research', 'scientist', 'space', 'ISRO', 'discovery', 'study', 'experiment', 'NASA', 'launch'],
  crime: ['police', 'arrest', 'murder', 'theft', 'court', 'judge', 'crime', 'accused', 'FIR', 'scam'],
  education: ['school', 'college', 'university', 'student', 'exam', 'NEET', 'JEE', 'admission', 'education'],
  environment: ['climate', 'pollution', 'flood', 'cyclone', 'drought', 'temperature', 'forest', 'green', 'rain'],
};

function guessCategory(title: string, description: string, feedCategory: string): string {
  if (feedCategory !== 'general') return feedCategory;
  const text = `${title} ${description}`.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(kw => text.includes(kw.toLowerCase()))) return cat;
  }
  return 'general';
}

function guessImportance(title: string): number {
  const breaking = ['breaking', 'urgent', 'alert', 'exclusive', 'latest', 'just in'].some(
    w => title.toLowerCase().includes(w)
  );
  return breaking ? 0.95 : 0.5 + Math.random() * 0.4;
}

function isBreaking(title: string): boolean {
  return ['breaking', 'urgent', 'alert', 'blast', 'attack', 'earthquake', 'flood', 'death', 'killed'].some(
    w => title.toLowerCase().includes(w)
  );
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').replace(/&[a-z]+;/gi, ' ').trim();
}

function rssItemToArticle(
  item: any,
  feed: typeof RSS_FEEDS[0],
  index: number
): Article {
  const id = `rss-${feed.source.replace(/\s/g, '-')}-${index}-${Date.now()}`;
  const title = stripHtml(item.title || '');
  const description = stripHtml(item.description || item.content || '');
  const category = guessCategory(title, description, feed.category);

  // Extract image from media content or enclosure
  let image_url = item.enclosure?.link || item.thumbnail || '';
  if (!image_url && item.description) {
    const imgMatch = item.description.match(/src="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i);
    if (imgMatch) image_url = imgMatch[1];
  }

  return {
    id,
    title,
    content: description,
    summary: description.length > 20 ? description.slice(0, 300) : '',
    key_points: [],
    url: item.link || item.guid || '',
    image_url: image_url || '',
    source_name: feed.source,
    source_domain: feed.url,
    language: feed.lang,
    region: feed.region,
    category,
    tags: [],
    published_at: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
    is_breaking: isBreaking(title),
    sentiment: 'neutral',
    importance_score: guessImportance(title),
    status: 'active',
  };
}

export async function fetchLiveNews(filters?: {
  language?: string;
  region?: string;
  category?: string;
}): Promise<Article[]> {
  // Pick feeds matching active filters
  let feeds = [...RSS_FEEDS];

  if (filters?.language && filters.language !== 'en') {
    feeds = feeds.filter(f => f.lang === filters.language);
    if (feeds.length === 0) feeds = RSS_FEEDS.filter(f => f.lang === filters.language);
    // If still none, include all
    if (feeds.length === 0) feeds = [...RSS_FEEDS];
  }

  if (filters?.category && filters.category !== 'all') {
    const catFeeds = feeds.filter(f => f.category === filters.category);
    if (catFeeds.length > 0) feeds = catFeeds;
  }

  // Limit concurrent fetches
  const selectedFeeds = feeds.slice(0, 4);

  const results = await Promise.allSettled(
    selectedFeeds.map(async (feed) => {
      const url = `${RSS2JSON}${encodeURIComponent(feed.url)}&count=10`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data.status !== 'ok' || !data.items?.length) throw new Error('No items');
      return data.items.map((item: any, i: number) => rssItemToArticle(item, feed, i));
    })
  );

  const articles: Article[] = [];
  results.forEach(r => {
    if (r.status === 'fulfilled') articles.push(...r.value);
  });

  // Sort by published date, newest first
  articles.sort((a, b) =>
    new Date(b.published_at || 0).getTime() - new Date(a.published_at || 0).getTime()
  );

  // Deduplicate by title similarity
  const seen = new Set<string>();
  return articles.filter(a => {
    const key = a.title.slice(0, 60).toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
