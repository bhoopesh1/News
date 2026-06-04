'use client';
import Link from 'next/link';

export default function EmptyState({
  title = 'No articles found',
  description = 'Try changing your filters or search query.',
  icon = '📰',
  action,
}: {
  title?: string;
  description?: string;
  icon?: string;
  action?: { label: string; href?: string; onClick?: () => void };
}) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '64px 32px', textAlign: 'center',
    }}>
      <div style={{ fontSize: 56, marginBottom: 20, opacity: 0.7 }}>{icon}</div>
      <h3 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.25rem', marginBottom: 8, color: 'var(--text-primary)' }}>
        {title}
      </h3>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: 320, lineHeight: 1.6 }}>
        {description}
      </p>
      {action && (
        <div style={{ marginTop: 24 }}>
          {action.href ? (
            <Link href={action.href} className="btn-primary">{action.label}</Link>
          ) : (
            <button className="btn-primary" onClick={action.onClick}>{action.label}</button>
          )}
        </div>
      )}
    </div>
  );
}
