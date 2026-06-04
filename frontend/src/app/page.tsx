'use client';
import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import Sidebar from '@/components/layout/Sidebar';
import BreakingTicker from '@/components/news/BreakingTicker';
import FilterBar from '@/components/news/FilterBar';
import HeroCard from '@/components/news/HeroCard';
import NewsFeed from '@/components/news/NewsFeed';
import ChatFAB from '@/components/ui/ChatFAB';
import { useFilters } from '@/hooks/useFilters';
import { useAlerts } from '@/hooks/useAlerts';
import { useNewsSections } from '@/hooks/useNewsSections';
import { getCategoryColor, timeAgo } from '@/lib/utils';
import Link from 'next/link';
import { Article } from '@/types';

// ─── Mini article card for section rows ─────────────────────────────────────
function MiniCard({ article }: { article: Article }) {
  const catColor = getCategoryColor(article.category);
  return (
    <Link href={article.url || `/article/${article.id}`} target={article.url ? '_blank' : '_self'}
      rel="noopener noreferrer" style={{ textDecoration: 'none', display: 'block' }}>
      <div style={{
        display: 'flex', gap: 12, alignItems: 'flex-start',
        padding: '12px 0',
        borderBottom: '1px solid var(--glass-border)',
        cursor: 'pointer',
        transition: 'opacity 0.2s',
      }}>
        {article.image_url && (
          <img
            src={article.image_url} alt=""
            style={{ width: 72, height: 52, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        )}
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{
            fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase',
            color: catColor, letterSpacing: '0.05em',
          }}>{article.category}</span>
          <p style={{
            fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)',
            lineHeight: 1.35, margin: '3px 0',
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>{article.title}</p>
          <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            {article.source_name} · {timeAgo(article.published_at)}
          </span>
        </div>
      </div>
    </Link>
  );
}

// ─── Section container ───────────────────────────────────────────────────────
function NewsSection({ title, icon, articles, loading }: {
  title: string; icon: string; articles: Article[]; loading: boolean;
}) {
  if (!loading && articles.length === 0) return null;
  return (
    <section style={{ marginBottom: 36 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.15rem', fontWeight: 700 }}>
          {title}
        </h2>
        <div style={{ flex: 1, height: 1, background: 'var(--glass-border)' }} />
      </div>
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 68, borderRadius: 8 }} />)}
        </div>
      ) : (
        articles.slice(0, 5).map(a => <MiniCard key={a.id} article={a} />)
      )}
    </section>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────
export default function HomePage() {
  const { filters, updateFilter } = useFilters();
  const { unreadCount, breaking } = useAlerts(filters.language);
  const { breaking: breakingArticles, trending, personalized, regional, loading, refresh } = useNewsSections(filters);
  const [activeTab, setActiveTab] = useState<'all' | 'trending' | 'regional'>('all');

  const heroArticle = personalized.find(a => (a.importance_score || 0) > 0.85) || personalized[0];
  const feedArticles = personalized.filter(a => a.id !== heroArticle?.id);

  const tabs = [
    { id: 'all' as const, label: 'For You' },
    { id: 'trending' as const, label: '🔥 Trending' },
    { id: 'regional' as const, label: '📍 Regional' },
  ];

  const tabArticles = activeTab === 'trending' ? trending
    : activeTab === 'regional' ? regional
    : feedArticles;

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <BreakingTicker headlines={breaking} />
      <Navbar unreadCount={unreadCount} />
      <FilterBar onFilterChange={updateFilter} activeFilters={filters} />

      <main className="container" style={{ paddingTop: 24 }}>

        {/* Hero */}
        {heroArticle && <HeroCard article={heroArticle} />}

        {/* Breaking News strip */}
        {breakingArticles.length > 0 && (
          <section style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
              <span style={{
                padding: '3px 10px', borderRadius: 6,
                background: 'rgba(233,69,96,0.15)', border: '1px solid rgba(233,69,96,0.3)',
                fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent)', letterSpacing: '0.08em',
              }}>🔴 BREAKING</span>
              <div style={{ flex: 1, height: 1, background: 'var(--glass-border)' }} />
              <Link href="/alerts" style={{ fontSize: '0.78rem', color: 'var(--accent-2)', textDecoration: 'none' }}>
                See all →
              </Link>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {breakingArticles.slice(0, 3).map(a => <MiniCard key={a.id} article={a} />)}
            </div>
          </section>
        )}

        {/* Tab switcher + feed */}
        <div style={{
          display: 'flex', gap: 32, alignItems: 'flex-start',
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    padding: '8px 18px', borderRadius: 20,
                    background: activeTab === tab.id ? 'var(--accent)' : 'var(--glass)',
                    border: `1px solid ${activeTab === tab.id ? 'var(--accent)' : 'var(--glass-border)'}`,
                    color: activeTab === tab.id ? 'white' : 'var(--text-secondary)',
                    fontWeight: activeTab === tab.id ? 600 : 400,
                    fontSize: '0.85rem', cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {tab.label}
                </button>
              ))}
              <div style={{ flex: 1 }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {tabArticles.length} stories
                </span>
                <button
                  onClick={refresh}
                  style={{
                    padding: '5px 12px', borderRadius: 16,
                    background: 'var(--glass)', border: '1px solid var(--glass-border)',
                    color: 'var(--accent-2)', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >↻</button>
              </div>
            </div>

            {/* Feed */}
            <NewsFeed
              articles={tabArticles}
              loading={loading && tabArticles.length === 0}
              hasMore={false}
            />

            {/* Regional section (below feed when not on regional tab) */}
            {activeTab === 'all' && regional.length > 0 && (
              <NewsSection
                title={`${filters.region.replace(/_/g, ' ')} News`}
                icon="📍"
                articles={regional}
                loading={loading}
              />
            )}
          </div>

          {/* Sidebar — desktop only */}
          <div className="hide-mobile" style={{ position: 'sticky', top: 180, width: 300, flexShrink: 0 }}>
            <Sidebar trending={trending} />
          </div>
        </div>
      </main>

      <BottomNav unreadCount={unreadCount} />
      <ChatFAB />
    </div>
  );
}
