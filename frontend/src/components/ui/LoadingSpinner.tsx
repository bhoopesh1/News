'use client';

export default function LoadingSpinner({ size = 24, color = 'var(--accent)' }: { size?: number; color?: string }) {
  return (
    <div
      style={{
        width: size, height: size,
        border: `2px solid rgba(255,255,255,0.1)`,
        borderTop: `2px solid ${color}`,
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
        display: 'inline-block',
        flexShrink: 0,
      }}
      role="status"
      aria-label="Loading"
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-card-2" style={{ padding: 20, overflow: 'hidden' }}>
      <div className="skeleton" style={{ height: 180, width: '100%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 14, width: '40%', marginBottom: 12 }} />
      <div className="skeleton" style={{ height: 20, width: '90%', marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 20, width: '70%', marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 14, width: '55%' }} />
    </div>
  );
}

export function SkeletonFeed({ count = 6 }: { count?: number }) {
  return (
    <div style={{ display: 'grid', gap: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} style={{ animationDelay: `${i * 0.08}s` }}>
          <SkeletonCard />
        </div>
      ))}
    </div>
  );
}
