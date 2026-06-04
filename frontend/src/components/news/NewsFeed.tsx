'use client';
import { Article } from '@/types';
import NewsCard from './NewsCard';
import { SkeletonFeed } from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';

interface NewsFeedProps {
  articles: Article[];
  loading?: boolean;
  hasMore?: boolean;
  onLoadMore?: () => void;
}

export default function NewsFeed({ articles, loading, hasMore, onLoadMore }: NewsFeedProps) {
  if (loading && articles.length === 0) {
    return <SkeletonFeed count={9} />;
  }

  if (!loading && articles.length === 0) {
    return (
      <EmptyState
        icon="🔍"
        title="No articles found"
        description="No news matches your current filters. Try selecting a different region, language, or category."
      />
    );
  }

  return (
    <div>
      <div style={{
        display: 'grid',
        gap: 20,
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      }}>
        {articles.map((article, i) => (
          <NewsCard key={article.id} article={article} index={i} />
        ))}
      </div>

      {/* Load more */}
      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <button
            className="btn-ghost"
            onClick={onLoadMore}
            disabled={loading}
            style={{ minWidth: 160 }}
          >
            {loading ? (
              <>
                <span style={{
                  width: 14, height: 14,
                  border: '2px solid rgba(255,255,255,0.2)',
                  borderTop: '2px solid var(--accent)',
                  borderRadius: '50%',
                  animation: 'spin 0.8s linear infinite',
                  display: 'inline-block',
                }} />
                Loading...
              </>
            ) : (
              'Load more articles'
            )}
          </button>
        </div>
      )}
    </div>
  );
}
