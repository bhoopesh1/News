'use client';
import { useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import ChatFAB from '@/components/ui/ChatFAB';
import { useAlerts } from '@/hooks/useAlerts';
import { useFilters } from '@/hooks/useFilters';
import { timeAgo, getCategoryColor } from '@/lib/utils';
import Link from 'next/link';

export default function AlertsPage() {
  const { filters } = useFilters();
  const {
    alerts, breakingArticles, loading, unreadCount,
    markRead, markAllRead, refresh, requestNotificationPermission,
  } = useAlerts(filters.language, filters.category);

  useEffect(() => {
    requestNotificationPermission();
  }, [requestNotificationPermission]);

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <Navbar unreadCount={unreadCount} />
      <main className="container" style={{ paddingTop: 28 }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.6rem', fontWeight: 700 }}>
              🔔 News Alerts
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: 4 }}>
              Breaking news & personalized alerts · Auto-refreshes every 5 min
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {unreadCount > 0 && (
              <button onClick={markAllRead} style={{
                padding: '7px 14px', borderRadius: 10,
                background: 'var(--glass)', border: '1px solid var(--glass-border)',
                color: 'var(--text-secondary)', fontSize: '0.8rem', cursor: 'pointer',
              }}>
                Mark all read
              </button>
            )}
            <button onClick={refresh} style={{
              padding: '7px 14px', borderRadius: 10,
              background: 'var(--glass)', border: '1px solid var(--glass-border)',
              color: 'var(--accent-2)', fontSize: '0.8rem', cursor: 'pointer',
            }}>
              ↻ Refresh
            </button>
          </div>
        </div>

        {/* Breaking News Section */}
        {breakingArticles.length > 0 && (
          <section style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{
                padding: '3px 10px', borderRadius: 6,
                background: 'rgba(233,69,96,0.15)', border: '1px solid rgba(233,69,96,0.3)',
                fontSize: '0.72rem', fontWeight: 700, color: 'var(--accent)',
                letterSpacing: '0.08em',
              }}>
                🔴 BREAKING
              </span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Latest from NewsData.io
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {breakingArticles.map(article => (
                <Link key={article.id} href={article.url || '#'} target="_blank" rel="noopener noreferrer"
                  style={{ textDecoration: 'none', display: 'block' }}>
                  <div style={{
                    padding: '16px 20px',
                    background: 'rgba(233,69,96,0.06)',
                    border: '1px solid rgba(233,69,96,0.15)',
                    borderLeft: '3px solid var(--accent)',
                    borderRadius: 12,
                    transition: 'all 0.2s',
                    cursor: 'pointer',
                  }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                          <span style={{
                            fontSize: '0.68rem', fontWeight: 600,
                            color: 'var(--accent)', textTransform: 'uppercase',
                          }}>
                            {article.source_name}
                          </span>
                          <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {timeAgo(article.published_at)}
                          </span>
                          <span style={{
                            padding: '1px 7px', borderRadius: 5,
                            background: `${getCategoryColor(article.category)}22`,
                            border: `1px solid ${getCategoryColor(article.category)}44`,
                            fontSize: '0.65rem', color: getCategoryColor(article.category),
                          }}>
                            {article.category}
                          </span>
                        </div>
                        <p style={{
                          fontSize: '0.9rem', fontWeight: 600,
                          color: 'var(--text-primary)', lineHeight: 1.4,
                          margin: 0,
                        }}>
                          {article.title}
                        </p>
                        {article.summary && (
                          <p style={{
                            fontSize: '0.8rem', color: 'var(--text-secondary)',
                            marginTop: 6, lineHeight: 1.5,
                          }}>
                            {article.summary.slice(0, 150)}…
                          </p>
                        )}
                      </div>
                      {article.image_url && (
                        <img
                          src={article.image_url}
                          alt=""
                          style={{ width: 80, height: 60, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }}
                          onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* All Alerts */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <h2 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.1rem', fontWeight: 700 }}>
              All Alerts
            </h2>
            {unreadCount > 0 && (
              <span style={{
                padding: '2px 8px', borderRadius: 10,
                background: 'var(--accent)', color: 'white',
                fontSize: '0.72rem', fontWeight: 700,
              }}>
                {unreadCount} new
              </span>
            )}
          </div>

          {loading && alerts.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2, 3].map(i => (
                <div key={i} className="skeleton" style={{ height: 80, borderRadius: 12 }} />
              ))}
            </div>
          ) : alerts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>🔕</div>
              <p>No alerts yet. Breaking news will appear here.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {alerts.map(alert => (
                <div
                  key={alert.id}
                  onClick={() => markRead(alert.id)}
                  style={{
                    padding: '14px 18px',
                    background: alert.is_read ? 'var(--surface)' : 'rgba(79,195,247,0.05)',
                    border: `1px solid ${alert.is_read ? 'var(--glass-border)' : 'rgba(79,195,247,0.2)'}`,
                    borderRadius: 12, cursor: 'pointer',
                    transition: 'all 0.2s',
                    opacity: alert.is_read ? 0.7 : 1,
                  }}
                >
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 20 }}>
                      {alert.alert_type === 'breaking' ? '🔴' : alert.alert_type === 'personalized' ? '⭐' : '📍'}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.88rem', fontWeight: alert.is_read ? 400 : 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                        {alert.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {timeAgo(alert.created_at)}
                        {!alert.is_read && (
                          <span style={{ marginLeft: 8, color: 'var(--accent-2)' }}>• New</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
      <BottomNav unreadCount={unreadCount} />
      <ChatFAB />
    </div>
  );
}
