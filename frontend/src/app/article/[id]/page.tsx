'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import AISummaryPanel from '@/components/news/AISummaryPanel';
import NewsCard from '@/components/news/NewsCard';
import ChatFAB from '@/components/ui/ChatFAB';
import { CategoryBadge, LanguageBadge, BreakingBadge } from '@/components/ui/Badge';
import { Article } from '@/types';
import { api } from '@/lib/api';
import { MOCK_ARTICLES } from '@/lib/utils';
import { timeAgo } from '@/lib/utils';

export default function ArticlePage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [article, setArticle] = useState<Article | null>(null);
  const [related, setRelated] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const data = await api.getArticle(id);
        setArticle(data);
        await api.recordEvent(id, 'view');
        const rel = await api.getRelatedArticles(id);
        setRelated(rel.articles || []);
      } catch {
        const mock = MOCK_ARTICLES.find(a => a.id === id) || MOCK_ARTICLES[0];
        setArticle(mock);
        setRelated(MOCK_ARTICLES.filter(a => a.id !== mock.id).slice(0, 3));
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div className="container" style={{ paddingTop: 40, maxWidth: 780 }}>
          <div className="skeleton" style={{ height: 400, borderRadius: 20, marginBottom: 24 }} />
          <div className="skeleton" style={{ height: 40, width: '80%', marginBottom: 16 }} />
          <div className="skeleton" style={{ height: 200, marginBottom: 24 }} />
        </div>
      </div>
    );
  }

  if (!article) return null;

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <Navbar />
      <main className="container" style={{ paddingTop: 32, maxWidth: 780 }}>
        {/* Back */}
        <button
          onClick={() => router.back()}
          style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          ← Back
        </button>

        {/* Hero image */}
        {article.image_url && (
          <div style={{ borderRadius: 'var(--radius-xl)', overflow: 'hidden', marginBottom: 28 }}>
            <img
              src={article.image_url}
              alt={article.title}
              style={{ width: '100%', height: 380, objectFit: 'cover', display: 'block' }}
              onError={e => (e.currentTarget.style.display = 'none')}
            />
          </div>
        )}

        {/* Badges */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {article.is_breaking && <BreakingBadge />}
          <CategoryBadge category={article.category} />
          <LanguageBadge language={article.language} />
          {article.source_name && (
            <span style={{
              padding: '3px 10px', borderRadius: 20,
              background: 'var(--glass)', border: '1px solid var(--glass-border)',
              fontSize: '0.72rem', color: 'var(--text-muted)',
            }}>
              {article.source_name}
            </span>
          )}
        </div>

        {/* Title */}
        <h1 style={{
          fontFamily: 'var(--font-headline)',
          fontSize: 'clamp(1.6rem, 4vw, 2.4rem)',
          fontWeight: 700, lineHeight: 1.3,
          color: 'var(--text-primary)', marginBottom: 16,
        }}>
          {article.title}
        </h1>

        {/* Meta */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 16,
          fontSize: '0.82rem', color: 'var(--text-muted)',
          marginBottom: 28, paddingBottom: 20,
          borderBottom: '1px solid var(--glass-border)',
        }}>
          <span>{timeAgo(article.published_at)}</span>
          {article.region && <span>📍 {article.region.replace(/_/g, ' ')}</span>}
          {article.sentiment && (
            <span style={{
              color: article.sentiment === 'positive' ? '#34D399' :
                     article.sentiment === 'negative' ? 'var(--accent)' : 'inherit',
            }}>
              {article.sentiment === 'positive' ? '↑ Positive' :
               article.sentiment === 'negative' ? '↓ Negative' : '→ Neutral'}
            </span>
          )}
        </div>

        {/* AI Summary */}
        <AISummaryPanel summary={article.summary} keyPoints={article.key_points} />

        {/* Content */}
        {article.content && (
          <div style={{
            fontSize: '1rem', lineHeight: 1.85,
            color: 'var(--text-secondary)', marginBottom: 40,
          }}>
            {article.content.split('\n').filter(Boolean).map((para, i) => (
              <p key={i} style={{ marginBottom: 18 }}>{para}</p>
            ))}
          </div>
        )}

        {/* Chat about this article */}
        <div style={{
          padding: 24, marginBottom: 40,
          background: 'linear-gradient(135deg, rgba(233,69,96,0.08), rgba(167,139,250,0.08))',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
        }}>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 14 }}>
            Have questions about this story?
          </p>
          <a
            href={`/chat?q=${encodeURIComponent(`Tell me more about: ${article.title}`)}`}
            className="btn-primary"
          >
            🤖 Ask AI about this article
          </a>
        </div>

        {/* Related articles */}
        {related.length > 0 && (
          <div>
            <h2 style={{
              fontFamily: 'var(--font-headline)', fontSize: '1.3rem',
              fontWeight: 700, marginBottom: 20,
            }}>
              Related Stories
            </h2>
            <div style={{
              display: 'grid', gap: 20,
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            }}>
              {related.slice(0, 3).map((a, i) => (
                <NewsCard key={a.id} article={a} index={i} />
              ))}
            </div>
          </div>
        )}
      </main>
      <BottomNav />
      <ChatFAB />
    </div>
  );
}
