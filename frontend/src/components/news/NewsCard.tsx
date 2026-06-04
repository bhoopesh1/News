'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Article } from '@/types';
import { timeAgo, truncate, getCategoryColor, getLanguageLabel } from '@/lib/utils';
import { CategoryBadge, LanguageBadge, BreakingBadge } from '@/components/ui/Badge';

interface NewsCardProps {
  article: Article;
  index?: number;
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  politics: 'linear-gradient(135deg, #2D1B35, #1A1F3A)',
  technology: 'linear-gradient(135deg, #0D2540, #1A1F3A)',
  sports: 'linear-gradient(135deg, #0D2518, #1A1F3A)',
  business: 'linear-gradient(135deg, #2A1E00, #1A1F3A)',
  entertainment: 'linear-gradient(135deg, #221535, #1A1F3A)',
  health: 'linear-gradient(135deg, #0D2530, #1A1F3A)',
  science: 'linear-gradient(135deg, #0D2518, #1A1F3A)',
  crime: 'linear-gradient(135deg, #2D0D13, #1A1F3A)',
};

export default function NewsCard({ article, index = 0 }: NewsCardProps) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(false);

  const catColor = getCategoryColor(article.category);
  const fallbackBg = CATEGORY_GRADIENTS[article.category || 'general'] || 'linear-gradient(135deg, #1A1F3A, #0D0F1A)';

  return (
    <Link
      href={`/article/${article.id}`}
      className="animate-card-appear"
      style={{
        display: 'block',
        textDecoration: 'none',
        animationDelay: `${index * 0.06}s`,
      } as React.CSSProperties}
    >
      <article
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: 'var(--surface)',
          border: `1px solid ${hovered ? `${catColor}44` : 'rgba(255,255,255,0.06)'}`,
          borderRadius: 'var(--radius)',
          overflow: 'hidden',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
          boxShadow: hovered
            ? `0 12px 40px rgba(0,0,0,0.5), 0 0 0 1px ${catColor}33`
            : 'var(--shadow-card)',
          transition: 'all 0.28s var(--ease-out)',
          cursor: 'pointer',
        }}
      >
        {/* Image */}
        <div style={{ position: 'relative', paddingTop: '52%', overflow: 'hidden', flexShrink: 0 }}>
          {article.image_url && !imgError ? (
            <img
              src={article.image_url}
              alt={article.title}
              loading="lazy"
              onError={() => setImgError(true)}
              style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                objectFit: 'cover',
                transform: hovered ? 'scale(1.05)' : 'scale(1)',
                transition: 'transform 0.4s var(--ease-out)',
              }}
            />
          ) : (
            <div style={{
              position: 'absolute', inset: 0,
              background: fallbackBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 40, opacity: 0.6,
            }}>
              {article.category === 'technology' ? '💻' :
               article.category === 'sports' ? '🏏' :
               article.category === 'politics' ? '🏛️' :
               article.category === 'science' ? '🔬' : '📰'}
            </div>
          )}
          {/* Gradient overlay */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '50%',
            background: 'linear-gradient(to top, rgba(22,33,62,0.9), transparent)',
          }} />
          {/* Badges over image */}
          <div style={{
            position: 'absolute', top: 10, left: 10,
            display: 'flex', gap: 6, flexWrap: 'wrap',
          }}>
            {article.is_breaking && <BreakingBadge />}
            <CategoryBadge category={article.category} />
          </div>
          {article.language && article.language !== 'en' && (
            <div style={{ position: 'absolute', top: 10, right: 10 }}>
              <LanguageBadge language={article.language} />
            </div>
          )}
        </div>

        {/* Content */}
        <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Meta */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>{article.source_name}</span>
            <span>·</span>
            <span>{timeAgo(article.published_at)}</span>
            {article.sentiment && (
              <>
                <span>·</span>
                <span style={{
                  color: article.sentiment === 'positive' ? '#34D399' :
                         article.sentiment === 'negative' ? 'var(--accent)' : 'var(--text-muted)',
                }}>
                  {article.sentiment === 'positive' ? '↑' : article.sentiment === 'negative' ? '↓' : '→'}
                </span>
              </>
            )}
          </div>

          {/* Title */}
          <h2 style={{
            fontFamily: 'var(--font-headline)',
            fontSize: '1rem',
            fontWeight: 600,
            lineHeight: 1.45,
            color: hovered ? 'white' : 'var(--text-primary)',
            transition: 'color 0.2s',
          }}>
            {truncate(article.title, 110)}
          </h2>

          {/* AI Summary chip */}
          {article.summary && (
            <button
              onClick={e => { e.preventDefault(); e.stopPropagation(); setSummaryExpanded(p => !p); }}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 8,
                padding: '10px 12px',
                background: 'rgba(79,195,247,0.07)',
                border: '1px solid rgba(79,195,247,0.18)',
                borderRadius: 8,
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'background 0.2s',
              }}
            >
              <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>🤖</span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {summaryExpanded ? article.summary : truncate(article.summary, 90)}
                {!summaryExpanded && article.summary.length > 90 && (
                  <span style={{ color: 'var(--accent-2)', marginLeft: 4 }}>read more</span>
                )}
              </span>
            </button>
          )}

          <div style={{ flex: 1 }} />

          {/* Footer */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            paddingTop: 10, borderTop: '1px solid var(--glass-border)',
          }}>
            <span style={{
              fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-2)',
              opacity: hovered ? 1 : 0, transition: 'opacity 0.2s',
            }}>
              Read article →
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {article.tags?.slice(0, 2).map(tag => (
                <span key={tag} style={{
                  fontSize: '0.7rem', padding: '2px 8px',
                  background: 'var(--glass)', borderRadius: 10,
                  color: 'var(--text-muted)', border: '1px solid var(--glass-border)',
                }}>
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
