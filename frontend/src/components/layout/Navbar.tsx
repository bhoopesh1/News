'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const NAV_ITEMS = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/search', label: 'Search', icon: '🔍' },
  { href: '/chat', label: 'AI Chat', icon: '🤖' },
  { href: '/alerts', label: 'Alerts', icon: '🔔' },
  { href: '/profile', label: 'Profile', icon: '👤' },
];

export default function Navbar({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 40,
      background: 'rgba(13,15,26,0.85)',
      backdropFilter: 'blur(24px)',
      borderBottom: '1px solid var(--glass-border)',
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', height: 64, gap: 16 }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{
            width: 34, height: 34,
            background: 'linear-gradient(135deg, var(--accent), #A78BFA)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, fontWeight: 700,
          }}>
            N
          </div>
          <span style={{
            fontFamily: 'var(--font-headline)',
            fontSize: '1.3rem', fontWeight: 700,
            background: 'linear-gradient(135deg, #F0F0F0, var(--text-secondary))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            NewsAI
          </span>
        </Link>

        <div style={{ flex: 1 }} />

        {/* Desktop nav */}
        <div className="hide-mobile" style={{ display: 'flex', gap: 4 }}>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                padding: '8px 14px',
                borderRadius: 8,
                fontSize: '0.875rem',
                fontWeight: 500,
                color: pathname === item.href ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: pathname === item.href ? 'var(--glass-2)' : 'transparent',
                border: pathname === item.href ? '1px solid var(--glass-border)' : '1px solid transparent',
                transition: 'all 0.2s',
                position: 'relative',
              }}
            >
              {item.label}
              {item.href === '/alerts' && unreadCount > 0 && (
                <span style={{
                  position: 'absolute', top: 4, right: 4,
                  width: 8, height: 8,
                  background: 'var(--accent)',
                  borderRadius: '50%',
                  animation: 'pulse-dot 1.2s infinite',
                }} />
              )}
            </Link>
          ))}
        </div>

        {/* Mobile menu button */}
        <button
          className="hide-desktop"
          onClick={() => setMenuOpen(p => !p)}
          style={{ color: 'var(--text-secondary)', fontSize: 20, padding: 8 }}
          aria-label="Toggle menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="hide-desktop" style={{
          position: 'absolute', top: 64, left: 0, right: 0,
          background: 'rgba(13,15,26,0.97)',
          backdropFilter: 'blur(24px)',
          borderBottom: '1px solid var(--glass-border)',
          padding: '8px 16px 16px',
          animation: 'fadeIn 0.2s var(--ease-out)',
          zIndex: 39,
        }}>
          {NAV_ITEMS.map(item => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '12px 16px', borderRadius: 10, marginBottom: 4,
                color: pathname === item.href ? 'var(--text-primary)' : 'var(--text-secondary)',
                background: pathname === item.href ? 'var(--glass-2)' : 'transparent',
                fontSize: '0.95rem',
              }}
            >
              <span>{item.icon}</span>
              {item.label}
              {item.href === '/alerts' && unreadCount > 0 && (
                <span style={{
                  marginLeft: 'auto',
                  background: 'var(--accent)',
                  color: 'white',
                  borderRadius: 10,
                  padding: '1px 7px',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                }}>
                  {unreadCount}
                </span>
              )}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
