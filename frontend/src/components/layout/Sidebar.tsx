'use client';
import Link from 'next/link';
import { Article } from '@/types';
import { truncate, timeAgo, getCategoryColor } from '@/lib/utils';
import { MOCK_ARTICLES } from '@/lib/utils';

const TRENDING_TOPICS = ['ISRO', 'Budget 2026', 'IPL', 'AI Startups', 'Climate', 'Elections'];

export default function Sidebar({ trending }: { trending?: Article[] }) {
  const articles = trending || MOCK_ARTICLES.slice(0, 4);

  return (
    <aside style={{ width: 280, flexShrink: 0 }}>
      {/* Trending Topics */}
      <div className="glass-card-2" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{
          fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: 'var(--text-secondary)',
          marginBottom: 14,
        }}>
          📈 Trending Topics
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {TRENDING_TOPICS.map((topic, i) => (
            <Link
              key={topic}
              href={`/search?q=${encodeURIComponent(topic)}`}
              style={{
                padding: '5px 12px',
                borderRadius: 20,
                fontSize: '0.78rem',
                fontWeight: 500,
                background: 'var(--glass)',
                border: '1px solid var(--glass-border)',
                color: 'var(--text-secondary)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                (e.target as HTMLElement).style.color = 'var(--accent-2)';
                (e.target as HTMLElement).style.borderColor = 'rgba(79,195,247,0.3)';
              }}
              onMouseLeave={e => {
                (e.target as HTMLElement).style.color = 'var(--text-secondary)';
                (e.target as HTMLElement).style.borderColor = 'var(--glass-border)';
              }}
            >
              # {topic}
            </Link>
          ))}
        </div>
      </div>

      {/* Breaking News Mini */}
      <div className="glass-card-2" style={{ padding: 20, marginBottom: 20 }}>
        <h3 style={{
          fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: 'var(--accent)',
          marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span className="breaking-dot" />
          Breaking
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {articles.filter(a => a.is_breaking || a.importance_score && a.importance_score > 0.88).slice(0, 3).map(a => (
            <Link
              key={a.id}
              href={`/article/${a.id}`}
              style={{ display: 'block' }}
            >
              <p style={{
                fontSize: '0.85rem', lineHeight: 1.5, color: 'var(--text-secondary)',
                transition: 'color 0.2s',
              }}
                onMouseEnter={e => (e.target as HTMLElement).style.color = 'var(--text-primary)'}
                onMouseLeave={e => (e.target as HTMLElement).style.color = 'var(--text-secondary)'}
              >
                {truncate(a.title, 80)}
              </p>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                {a.source_name} · {timeAgo(a.published_at)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Language Quick Switch */}
      <div className="glass-card-2" style={{ padding: 20 }}>
        <h3 style={{
          fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em',
          textTransform: 'uppercase', color: 'var(--text-secondary)',
          marginBottom: 14,
        }}>
          🌐 Languages
        </h3>
        {[
          { code: 'en', label: 'English' },
          { code: 'ta', label: 'தமிழ்' },
          { code: 'hi', label: 'हिंदी' },
          { code: 'te', label: 'తెలుగు' },
          { code: 'ml', label: 'മലയാളം' },
        ].map(lang => (
          <Link
            key={lang.code}
            href={`/?language=${lang.code}`}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '8px 0',
              borderBottom: '1px solid var(--glass-border)',
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              transition: 'color 0.2s',
            }}
          >
            {lang.label}
            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>→</span>
          </Link>
        ))}
      </div>
    </aside>
  );
}
