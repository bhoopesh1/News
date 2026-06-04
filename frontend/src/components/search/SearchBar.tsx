'use client';
import { useState, useEffect, useRef } from 'react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const PLACEHOLDERS = [
  'Search in Tamil... / தமிழில் தேடுங்கள்',
  'हिंदी में खोजें...',
  'Search AI & technology news...',
  'Find regional stories...',
  'Search politics, sports, business...',
];

interface SearchBarProps {
  onSearch: (q: string) => void;
  loading?: boolean;
  initialValue?: string;
}

export default function SearchBar({ onSearch, loading, initialValue = '' }: SearchBarProps) {
  const [value, setValue] = useState(initialValue);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setPlaceholderIdx(p => (p + 1) % PLACEHOLDERS.length), 3000);
    return () => clearInterval(timer);
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (value.trim()) onSearch(value.trim());
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        background: 'var(--surface)',
        border: '1px solid var(--glass-border)',
        borderRadius: 'var(--radius-xl)',
        padding: '12px 16px',
        transition: 'all 0.25s',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
      }}
        onFocus={e => {
          (e.currentTarget).style.borderColor = 'rgba(79,195,247,0.5)';
          (e.currentTarget).style.boxShadow = '0 4px 24px rgba(79,195,247,0.1)';
        }}
        onBlur={e => {
          (e.currentTarget).style.borderColor = 'var(--glass-border)';
          (e.currentTarget).style.boxShadow = '0 4px 24px rgba(0,0,0,0.3)';
        }}
      >
        <span style={{ fontSize: 20, flexShrink: 0 }}>✦</span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder={PLACEHOLDERS[placeholderIdx]}
          style={{
            flex: 1, background: 'transparent',
            border: 'none', outline: 'none',
            color: 'var(--text-primary)', fontSize: '1rem',
            minWidth: 0,
          }}
          autoComplete="off"
          spellCheck={false}
        />
        {value && (
          <button
            type="button"
            onClick={() => { setValue(''); inputRef.current?.focus(); }}
            style={{ color: 'var(--text-muted)', fontSize: 16, padding: 4 }}
            aria-label="Clear search"
          >
            ✕
          </button>
        )}
        <button
          type="submit"
          disabled={!value.trim() || loading}
          className="btn-primary"
          style={{ flexShrink: 0, padding: '8px 20px' }}
        >
          {loading ? <LoadingSpinner size={16} color="white" /> : 'Search'}
        </button>
      </div>
    </form>
  );
}
