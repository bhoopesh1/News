'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Article } from '@/types';
import { timeAgo, getCategoryColor } from '@/lib/utils';
import { CategoryBadge, LanguageBadge, BreakingBadge } from '@/components/ui/Badge';

export default function HeroCard({ article }: { article?: Article }) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);

  if (!article) return null;

  const catColor = getCategoryColor(article.category);

  return (
    <Link href={`/article/${article.id}`} style={{ display: 'block', marginBottom: 32 }}>
      <article
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          minHeight: 420,
          display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
          border: `1px solid ${hovered ? `${catColor}55` : 'rgba(255,255,255,0.08)'}`,
          boxShadow: hovered
            ? `0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px ${catColor}33`
            : '0 8px 40px rgba(0,0,0,0.5)',
          transform: hovered ? 'translateY(-2px)' : 'none',
          transition: 'all 0.3s var(--ease-out)',
          cursor: 'pointer',
        }}
      >
        {/* Background image */}
        {article.image_url && !imgError ? (
          <img
            src={article.image_url}
            alt={article.title}
            onError={() => setImgError(true)}
            style={{
              position: 'absolute', inset: 0, width: '100%', height: '100%',
              objectFit: 'cover',
              transform: hovered ? 'scale(1.04)' : 'scale(1)',
              transition: 'transform 0.6s var(--ease-out)',
            }}
          />
        ) : (
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(135deg, #0D2540, #1A1F3A, #2D1B35)',
          }} />
        )}

        {/* Dark gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to top, rgba(5,7,18,0.97) 0%, rgba(5,7,18,0.6) 50%, rgba(5,7,18,0.2) 100%)',
        }} />

        {/* Top badges */}
        <div style={{ position: 'absolute', top: 20, left: 20, display: 'flex', gap: 8 }}>
          {article.is_breaking && <BreakingBadge />}
          <CategoryBadge category={article.category} />
          <LanguageBadge language={article.language} />
        </div>

        {/* Content */}
        <div style={{ position: 'relative', padding: '28px 28px 28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
              {article.source_name}
            </span>
            <span style={{ width: 4, height: 4, background: 'var(--text-muted)', borderRadius: '50%' }} />
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{timeAgo(article.published_at)}</span>
          </div>

          <h1 style={{
            fontFamily: 'var(--font-headline)',
            fontSize: 'clamp(1.4rem, 3vw, 2.2rem)',
            fontWeight: 700,
            lineHeight: 1.3,
            color: 'white',
            marginBottom: 14,
            textShadow: '0 2px 8px rgba(0,0,0,0.5)',
          }}>
            {article.title}
          </h1>

          {article.summary && (
            <p style={{
              fontSize: '0.92rem', lineHeight: 1.65,
              color: 'rgba(240,240,240,0.82)',
              maxWidth: 680, marginBottom: 20,
            }}>
              {article.summary}
            </p>
          )}

          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            padding: '10px 22px',
            background: 'linear-gradient(135deg, var(--accent), #C73652)',
            borderRadius: 10, color: 'white',
            fontSize: '0.875rem', fontWeight: 600,
            boxShadow: '0 4px 16px rgba(233,69,96,0.35)',
            transform: hovered ? 'translateX(4px)' : 'none',
            transition: 'transform 0.25s var(--ease-spring)',
          }}>
            Read Full Story <span>→</span>
          </div>
        </div>
      </article>
    </Link>
  );
}
