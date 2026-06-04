'use client';
import { ChatMessage as ChatMessageType } from '@/types';
import { timeAgo } from '@/lib/utils';
import Link from 'next/link';

export default function ChatMessage({ message }: { message: ChatMessageType }) {
  const isUser = message.role === 'user';

  return (
    <div style={{
      display: 'flex',
      flexDirection: isUser ? 'row-reverse' : 'row',
      gap: 12, marginBottom: 24,
      animation: 'fadeIn 0.3s var(--ease-out)',
    }}>
      {/* Avatar */}
      <div style={{
        width: 36, height: 36, flexShrink: 0,
        borderRadius: '50%',
        background: isUser
          ? 'linear-gradient(135deg, var(--accent), #C73652)'
          : 'linear-gradient(135deg, var(--accent-2), var(--accent-3))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16,
      }}>
        {isUser ? '👤' : '🤖'}
      </div>

      <div style={{ maxWidth: '80%' }}>
        {/* Bubble */}
        <div style={{
          padding: '12px 16px',
          borderRadius: isUser ? '18px 4px 18px 18px' : '4px 18px 18px 18px',
          background: isUser
            ? 'linear-gradient(135deg, rgba(233,69,96,0.25), rgba(199,54,82,0.2))'
            : 'var(--surface-2)',
          border: `1px solid ${isUser ? 'rgba(233,69,96,0.3)' : 'var(--glass-border)'}`,
          fontSize: '0.9rem', lineHeight: 1.7,
          color: 'var(--text-primary)',
          whiteSpace: 'pre-wrap',
        }}>
          {message.content}
        </div>

        {/* Source cards */}
        {!isUser && message.sources && message.sources.length > 0 && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Sources
            </span>
            {message.sources.slice(0, 3).map(src => (
              <Link
                key={src.id}
                href={`/article/${src.id}`}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '10px 14px',
                  background: 'var(--surface)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 10,
                  transition: 'all 0.2s',
                  textDecoration: 'none',
                }}
              >
                <span style={{ fontSize: 18 }}>📄</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {src.title}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    {src.source_name} · {timeAgo(src.published_at)}
                  </div>
                </div>
                <span style={{ color: 'var(--accent-2)', fontSize: 14 }}>→</span>
              </Link>
            ))}
          </div>
        )}

        {/* Timestamp */}
        <div style={{
          fontSize: '0.68rem', color: 'var(--text-muted)',
          marginTop: 6,
          textAlign: isUser ? 'right' : 'left',
        }}>
          {timeAgo(message.timestamp)}
          {message.language && message.language !== 'en' && (
            <span style={{ marginLeft: 8, color: 'var(--accent-2)' }}>
              {message.language}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 12, marginBottom: 24 }}>
      <div style={{
        width: 36, height: 36,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, var(--accent-2), var(--accent-3))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 16,
      }}>🤖</div>
      <div style={{
        padding: '14px 18px',
        background: 'var(--surface-2)',
        border: '1px solid var(--glass-border)',
        borderRadius: '4px 18px 18px 18px',
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        {[0, 1, 2].map(i => (
          <span key={i} style={{
            width: 7, height: 7,
            background: 'var(--accent-2)',
            borderRadius: '50%',
            display: 'inline-block',
            animation: 'bounce-dot 1.2s ease-in-out infinite',
            animationDelay: `${i * 0.18}s`,
          }} />
        ))}
      </div>
    </div>
  );
}
