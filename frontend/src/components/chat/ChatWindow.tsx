'use client';
import { useState, useRef, useEffect, useCallback } from 'react';
import { useChat } from '@/hooks/useChat';
import { useFilters } from '@/hooks/useFilters';
import ChatMessageBubble, { TypingIndicator } from './ChatMessage';
import ChatInput from './ChatInput';

const SUGGESTIONS = [
  "What are today's top stories in India?",
  'Latest IPL cricket updates',
  'Technology news this week',
  'Tamil Nadu flood situation',
  'India economy news today',
  'ISRO latest mission update',
];

const MULTILINGUAL = [
  { label: 'தமிழ் செய்திகள்', q: 'இன்றைய முக்கிய செய்திகள் என்ன?' },
  { label: 'हिंदी समाचार', q: 'आज की बड़ी खबरें क्या हैं?' },
];

interface ChatWindowProps {
  initialQuery?: string;
}

export default function ChatWindow({ initialQuery }: ChatWindowProps) {
  const { filters } = useFilters();
  const { messages, loading, sendMessage, clearChat } = useChat(
    filters.language,
    filters.category,
  );
  const bottomRef = useRef<HTMLDivElement>(null);
  const [isGroqConnected] = useState(true);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (initialQuery && messages.length === 0) {
      sendMessage(initialQuery);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSend = useCallback((q: string) => {
    sendMessage(q);
  }, [sendMessage]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid var(--glass-border)',
        flexShrink: 0,
        background: 'var(--surface)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #4FC3F7, #A78BFA)',
            borderRadius: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20,
          }}>🤖</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              NewsAI Assistant
            </div>
            <div style={{ fontSize: '0.72rem', color: isGroqConnected ? '#4CAF50' : 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: isGroqConnected ? '#4CAF50' : '#666', display: 'inline-block' }} />
              {isGroqConnected ? 'Groq LLM • RAG-powered' : 'Connecting...'}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{
            padding: '3px 8px', borderRadius: 6,
            background: 'rgba(79,195,247,0.1)',
            border: '1px solid rgba(79,195,247,0.2)',
            fontSize: '0.68rem', color: '#4FC3F7', fontWeight: 600,
          }}>
            {filters.language.toUpperCase()}
          </span>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              style={{
                background: 'var(--glass)', border: '1px solid var(--glass-border)',
                borderRadius: 8, padding: '5px 10px',
                color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer',
              }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px', minHeight: 0 }}>
        {messages.length === 0 ? (
          <div style={{ textAlign: 'center', paddingTop: 32 }}>
            <div style={{ fontSize: 52, marginBottom: 16 }}>🧠</div>
            <h2 style={{
              fontFamily: 'var(--font-headline)', fontSize: '1.5rem',
              marginBottom: 8, color: 'var(--text-primary)',
            }}>
              Ask me about the news
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 32, maxWidth: 480, margin: '0 auto 28px' }}>
              I fetch the latest news and answer your questions using AI. Ask in any language!
            </p>

            {/* English suggestions */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginBottom: 16 }}>
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => handleSend(s)} style={{
                  padding: '8px 16px', background: 'var(--glass)',
                  border: '1px solid var(--glass-border)', borderRadius: 20,
                  fontSize: '0.82rem', color: 'var(--text-secondary)', cursor: 'pointer',
                  transition: 'all 0.2s',
                }}>{s}</button>
              ))}
            </div>

            {/* Multilingual suggestions */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
              {MULTILINGUAL.map(({ label, q }) => (
                <button key={label} onClick={() => handleSend(q)} style={{
                  padding: '8px 16px', background: 'rgba(167,139,250,0.1)',
                  border: '1px solid rgba(167,139,250,0.25)', borderRadius: 20,
                  fontSize: '0.82rem', color: '#A78BFA', cursor: 'pointer',
                }}>{label}</button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map(msg => (
              <ChatMessageBubble key={msg.id} message={msg} />
            ))}
            {loading && <TypingIndicator />}
            <div ref={bottomRef} />
          </>
        )}
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        loading={loading}
        placeholder="Ask about news in any language…"
      />
    </div>
  );
}
