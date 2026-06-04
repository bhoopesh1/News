'use client';
import { useState } from 'react';

interface BreakingTickerProps {
  headlines?: string[];
}

export default function BreakingTicker({ headlines = [] }: BreakingTickerProps) {
  const [visible, setVisible] = useState(true);

  if (!visible || headlines.length === 0) return null;

  const doubled = [...headlines, ...headlines];

  return (
    <div style={{
      background: 'linear-gradient(90deg, var(--accent) 0%, #C73652 100%)',
      color: 'white',
      overflow: 'hidden',
      position: 'relative',
      height: 36,
      display: 'flex',
      alignItems: 'center',
      zIndex: 50,
    }}>
      {/* Label */}
      <div style={{
        flexShrink: 0,
        padding: '0 14px',
        fontWeight: 700,
        fontSize: '0.75rem',
        letterSpacing: '0.08em',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        background: 'rgba(0,0,0,0.2)',
        height: '100%',
        zIndex: 1,
      }}>
        <span className="breaking-dot" style={{ background: 'white' }} />
        LIVE
      </div>

      {/* Scrolling text */}
      <div style={{ overflow: 'hidden', flex: 1 }}>
        <div style={{
          display: 'flex',
          animation: `marquee ${headlines.length * 8}s linear infinite`,
          whiteSpace: 'nowrap',
        }}>
          {doubled.map((item, i) => (
            <span key={i} style={{ padding: '0 40px', fontSize: '0.82rem', fontWeight: 500 }}>
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Close */}
      <button
        onClick={() => setVisible(false)}
        style={{
          flexShrink: 0, padding: '0 12px',
          color: 'rgba(255,255,255,0.8)', fontSize: 16,
          height: '100%', cursor: 'pointer',
          transition: 'color 0.2s',
        }}
        aria-label="Close breaking news"
      >
        ✕
      </button>
    </div>
  );
}
