'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/search', label: 'Search', icon: '🔍' },
  { href: '/chat', label: 'AI', icon: '🤖' },
  { href: '/alerts', label: 'Alerts', icon: '🔔' },
  { href: '/profile', label: 'Me', icon: '👤' },
];

export default function BottomNav({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname();

  return (
    <nav
      className="hide-desktop"
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 40,
        background: 'rgba(13,15,26,0.95)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid var(--glass-border)',
        display: 'flex',
        paddingBottom: 'env(safe-area-inset-bottom, 0)',
      }}
    >
      {TABS.map(tab => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              flex: 1,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              padding: '10px 0 8px',
              color: active ? 'var(--accent)' : 'var(--text-muted)',
              transition: 'color 0.2s',
              position: 'relative',
            }}
          >
            <span style={{
              fontSize: 20,
              transform: active ? 'scale(1.1)' : 'scale(1)',
              transition: 'transform 0.2s var(--ease-spring)',
              display: 'block',
            }}>
              {tab.icon}
            </span>
            <span style={{ fontSize: '0.65rem', marginTop: 3, fontWeight: active ? 600 : 400 }}>
              {tab.label}
            </span>
            {tab.href === '/alerts' && unreadCount > 0 && (
              <span style={{
                position: 'absolute', top: 6, left: '50%', marginLeft: 6,
                background: 'var(--accent)', color: 'white',
                borderRadius: 10, padding: '0 5px',
                fontSize: '0.6rem', fontWeight: 700, lineHeight: '16px',
                minWidth: 16, textAlign: 'center',
              }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            {active && (
              <span style={{
                position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                width: 20, height: 2,
                background: 'var(--accent)',
                borderRadius: '2px 2px 0 0',
              }} />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
