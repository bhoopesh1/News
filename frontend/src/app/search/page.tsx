'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import NewsFeed from '@/components/news/NewsFeed';
import ChatFAB from '@/components/ui/ChatFAB';
import { useSearch } from '@/hooks/useSearch';
import { useFilters } from '@/hooks/useFilters';
import { LANGUAGE_LABELS } from '@/lib/utils';

const TRENDING_SEARCHES = [
  'India economy', 'IPL cricket', 'ISRO mission', 'Budget 2026',
  'Climate change', 'AI technology', 'Tamil Nadu', 'Delhi news',
];

function SearchPageInner() {
  const [input, setInput] = useState('');
  const { filters } = useFilters();
  const { results, loading, query, searched, error, search, clear } = useSearch();
  const router = useRouter();
  const params = useSearchParams();

  // Handle ?q= in URL
  useEffect(() => {
    const q = params.get('q');
    if (q) {
      setInput(q);
      search(q, { language: filters.language, category: filters.category });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (q: string) => {
    if (!q.trim()) return;
    search(q.trim(), { language: filters.language, category: filters.category });
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <Navbar />
      <main className="container" style={{ paddingTop: 32 }}>

        {/* Header */}
        <div style={{ marginBottom: 32, textAlign: 'center' }}>
          <h1 style={{
            fontFamily: 'var(--font-headline)', fontSize: 'clamp(1.8rem, 4vw, 2.6rem)',
            fontWeight: 700, marginBottom: 8,
            background: 'linear-gradient(135deg, var(--text-primary), var(--accent-2))',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>
            Search News
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Searching in <strong style={{ color: 'var(--accent-2)' }}>{LANGUAGE_LABELS[filters.language] || 'English'}</strong>
            {' '}— supports multilingual queries
          </p>
        </div>

        {/* Search Box */}
        <div style={{ maxWidth: 720, margin: '0 auto 32px' }}>
          <div style={{
            display: 'flex', gap: 10,
            background: 'var(--surface-2)',
            border: '1px solid var(--glass-border)',
            borderRadius: 'var(--radius-lg)',
            padding: '8px 8px 8px 20px',
            transition: 'border-color 0.2s',
          }}>
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch(input)}
              placeholder="Search in any language: news, topics, events…"
              autoFocus
              style={{
                flex: 1, background: 'transparent', border: 'none', outline: 'none',
                fontSize: '1rem', color: 'var(--text-primary)',
                fontFamily: 'var(--font-body)',
              }}
            />
            {input && (
              <button onClick={() => { setInput(''); clear(); }} style={{
                background: 'none', border: 'none', color: 'var(--text-muted)',
                cursor: 'pointer', fontSize: 18, padding: '4px 8px',
              }}>✕</button>
            )}
            <button
              onClick={() => handleSearch(input)}
              disabled={loading || !input.trim()}
              style={{
                padding: '10px 24px', borderRadius: 10,
                background: 'linear-gradient(135deg, var(--accent), #C73652)',
                border: 'none', color: 'white',
                fontWeight: 600, fontSize: '0.9rem',
                cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
                opacity: loading || !input.trim() ? 0.6 : 1,
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              {loading ? '⟳ Searching…' : '🔍 Search'}
            </button>
          </div>

          {/* Filter chips */}
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', alignSelf: 'center' }}>Quick:</span>
            {TRENDING_SEARCHES.map(t => (
              <button key={t} onClick={() => { setInput(t); handleSearch(t); }} style={{
                padding: '4px 12px', borderRadius: 20,
                background: 'var(--glass)', border: '1px solid var(--glass-border)',
                fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer',
              }}>{t}</button>
            ))}
          </div>
        </div>

        {/* Results */}
        {searched && (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
              <h2 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                {loading ? 'Searching…' : error ? error : `${results.length} results for`}
              </h2>
              {!loading && !error && (
                <span style={{
                  padding: '4px 14px', borderRadius: 20,
                  background: 'rgba(79,195,247,0.1)', border: '1px solid rgba(79,195,247,0.2)',
                  fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent-2)',
                }}>
                  "{query}"
                </span>
              )}
              {results.length > 0 && (
                <button
                  onClick={() => router.push(`/chat?q=${encodeURIComponent(query)}`)}
                  style={{
                    marginLeft: 'auto', padding: '6px 14px', borderRadius: 20,
                    background: 'linear-gradient(135deg, rgba(79,195,247,0.15), rgba(167,139,250,0.15))',
                    border: '1px solid rgba(167,139,250,0.3)',
                    color: '#A78BFA', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  🤖 Ask AI
                </button>
              )}
            </div>

            {error && (
              <div style={{
                padding: 24, textAlign: 'center', color: 'var(--text-muted)',
                background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)',
              }}>
                {error}
              </div>
            )}

            <NewsFeed articles={results} loading={loading} />
          </div>
        )}

        {/* Empty state */}
        {!searched && (
          <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
            <p style={{ fontSize: '1rem', marginBottom: 8 }}>Search for any news topic</p>
            <p style={{ fontSize: '0.85rem' }}>
              Try: "Tamil Nadu rain", "IPL highlights", "Budget impact" or search in हिंदी / தமிழ்
            </p>
          </div>
        )}
      </main>
      <BottomNav />
      <ChatFAB />
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
        Loading…
      </div>
    }>
      <SearchPageInner />
    </Suspense>
  );
}
