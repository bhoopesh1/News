'use client';
import { useState, useRef, KeyboardEvent } from 'react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ChatInputProps {
  onSend: (query: string) => void;
  loading?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, loading, placeholder = 'Ask about news...' }: ChatInputProps) {
  const [value, setValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const q = value.trim();
    if (!q || loading) return;
    setValue('');
    onSend(q);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  return (
    <div style={{
      padding: '16px 20px',
      borderTop: '1px solid var(--glass-border)',
      background: 'rgba(13,15,26,0.5)',
      flexShrink: 0,
    }}>
      <div style={{
        display: 'flex', alignItems: 'flex-end', gap: 12,
        background: 'var(--surface-2)',
        border: '1px solid var(--glass-border)',
        borderRadius: 16,
        padding: '8px 8px 8px 16px',
        transition: 'border-color 0.2s',
      }}
        onFocus={e => (e.currentTarget.style.borderColor = 'rgba(79,195,247,0.4)')}
        onBlur={e => (e.currentTarget.style.borderColor = 'var(--glass-border)')}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onInput={handleInput}
          placeholder={placeholder}
          rows={1}
          style={{
            flex: 1, background: 'transparent',
            border: 'none', outline: 'none',
            color: 'var(--text-primary)', fontSize: '0.9rem',
            lineHeight: 1.6, resize: 'none',
            maxHeight: 120, overflowY: 'auto',
            padding: '4px 0',
          }}
        />
        <button
          onClick={handleSend}
          disabled={!value.trim() || loading}
          style={{
            width: 40, height: 40, flexShrink: 0,
            borderRadius: 10,
            background: !value.trim() || loading
              ? 'var(--surface-3)'
              : 'linear-gradient(135deg, var(--accent), #C73652)',
            color: 'white', fontSize: 18,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.2s',
            opacity: !value.trim() || loading ? 0.5 : 1,
            cursor: !value.trim() || loading ? 'not-allowed' : 'pointer',
          }}
          aria-label="Send message"
        >
          {loading ? <LoadingSpinner size={18} color="white" /> : '↑'}
        </button>
      </div>
      <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 8, textAlign: 'center' }}>
        Press Enter to send · Shift+Enter for new line · Supports Tamil, Hindi, English
      </p>
    </div>
  );
}
