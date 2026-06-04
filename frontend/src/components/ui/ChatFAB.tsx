'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function ChatFAB() {
  const [hovered, setHovered] = useState(false);
  const router = useRouter();

  return (
    <button
      id="chat-fab"
      aria-label="Open AI Chat Assistant"
      onClick={() => router.push('/chat')}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        position: 'fixed',
        bottom: 80,
        right: 20,
        zIndex: 50,
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--accent), #A78BFA)',
        color: 'white',
        fontSize: 24,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: hovered
          ? '0 8px 32px rgba(233,69,96,0.5), 0 0 0 8px rgba(233,69,96,0.1)'
          : '0 4px 20px rgba(233,69,96,0.3)',
        transform: hovered ? 'scale(1.1)' : 'scale(1)',
        transition: 'all 0.25s var(--ease-spring)',
        cursor: 'pointer',
      }}
    >
      🤖
      {hovered && (
        <span style={{
          position: 'absolute', right: 64,
          background: 'var(--surface-2)',
          border: '1px solid var(--glass-border)',
          padding: '6px 12px',
          borderRadius: 8,
          fontSize: '0.8rem',
          fontWeight: 600,
          whiteSpace: 'nowrap',
          color: 'var(--text-primary)',
          boxShadow: 'var(--shadow-card)',
        }}>
          Ask AI
        </span>
      )}
    </button>
  );
}
