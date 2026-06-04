'use client';
import { useState, CSSProperties } from 'react';
import { Filters } from '@/types';

interface FilterBarProps {
  onFilterChange: <K extends keyof Filters>(key: K, value: Filters[K]) => void;
  activeFilters: Filters;
}

const REGIONS = [
  { value: 'national', label: '🇮🇳 National' },
  { value: 'global', label: '🌍 Global' },
  { value: 'tamil_nadu', label: 'Tamil Nadu' },
  { value: 'maharashtra', label: 'Maharashtra' },
  { value: 'delhi', label: 'Delhi' },
  { value: 'karnataka', label: 'Karnataka' },
  { value: 'kerala', label: 'Kerala' },
  { value: 'gujarat', label: 'Gujarat' },
  { value: 'rajasthan', label: 'Rajasthan' },
  { value: 'telangana', label: 'Telangana' },
  { value: 'west_bengal', label: 'West Bengal' },
  { value: 'uttar_pradesh', label: 'Uttar Pradesh' },
  { value: 'andhra_pradesh', label: 'Andhra Pradesh' },
  { value: 'bihar', label: 'Bihar' },
  { value: 'assam', label: 'Assam' },
  { value: 'punjab', label: 'Punjab' },
];

const LANGUAGES = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'hi', label: 'Hindi', native: 'हिंदी' },
  { value: 'ta', label: 'Tamil', native: 'தமிழ்' },
  { value: 'te', label: 'Telugu', native: 'తెలుగు' },
  { value: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  { value: 'bn', label: 'Bengali', native: 'বাংলা' },
  { value: 'mr', label: 'Marathi', native: 'मराठी' },
  { value: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
];

const CATEGORIES = [
  { value: 'all', label: 'All', icon: '📰' },
  { value: 'politics', label: 'Politics', icon: '🏛️' },
  { value: 'technology', label: 'Tech', icon: '💻' },
  { value: 'sports', label: 'Sports', icon: '🏏' },
  { value: 'business', label: 'Business', icon: '📈' },
  { value: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { value: 'health', label: 'Health', icon: '⚕️' },
  { value: 'science', label: 'Science', icon: '🔬' },
  { value: 'crime', label: 'Crime', icon: '⚖️' },
  { value: 'education', label: 'Education', icon: '🎓' },
  { value: 'environment', label: 'Environment', icon: '🌿' },
];

const TIME_RANGES = [
  { value: 'today', label: 'Today' },
  { value: 'last_24h', label: 'Last 24h' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
  { value: 'all', label: 'All Time' },
];

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  const base: CSSProperties = {
    padding: '6px 14px',
    borderRadius: 24,
    fontSize: '0.82rem',
    fontWeight: active ? 600 : 400,
    border: `1px solid ${active ? 'var(--accent)' : 'var(--glass-border)'}`,
    background: active ? 'rgba(233,69,96,0.18)' : 'var(--glass)',
    color: active ? 'var(--accent)' : 'var(--text-secondary)',
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
    transition: 'all 0.18s',
    flexShrink: 0,
  };
  return <button style={base} onClick={onClick}>{children}</button>;
}

export default function FilterBar({ onFilterChange, activeFilters }: FilterBarProps) {
  const [cityInput, setCityInput] = useState(activeFilters.city || '');

  const sectionLabel: CSSProperties = {
    fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.08em',
    textTransform: 'uppercase', color: 'var(--text-muted)',
    flexShrink: 0, alignSelf: 'center', paddingRight: 2,
  };

  const handleCitySubmit = () => {
    onFilterChange('city', cityInput.trim());
  };

  return (
    <div style={{
      position: 'sticky', top: 64, zIndex: 30,
      background: 'rgba(13,15,26,0.92)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--glass-border)',
      padding: '10px 0',
    }}>
      <div className="container" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>

        {/* Row 1: Language */}
        <div className="scroll-row" style={{ alignItems: 'center', gap: 6 }}>
          <span style={sectionLabel}>🌐</span>
          {LANGUAGES.map(l => (
            <Pill key={l.value} active={activeFilters.language === l.value}
              onClick={() => onFilterChange('language', l.value)}>
              {l.native}
            </Pill>
          ))}
        </div>

        {/* Row 2: Categories */}
        <div className="scroll-row" style={{ alignItems: 'center', gap: 6 }}>
          <span style={sectionLabel}>📂</span>
          {CATEGORIES.map(c => (
            <Pill key={c.value} active={activeFilters.category === c.value}
              onClick={() => onFilterChange('category', c.value)}>
              {c.icon} {c.label}
            </Pill>
          ))}
        </div>

        {/* Row 3: Region + Time + City */}
        <div className="scroll-row" style={{ alignItems: 'center', gap: 8 }}>
          <span style={sectionLabel}>📍</span>
          {REGIONS.slice(0, 8).map(r => (
            <Pill key={r.value} active={activeFilters.region === r.value}
              onClick={() => onFilterChange('region', r.value)}>
              {r.label}
            </Pill>
          ))}

          <div style={{ width: 1, height: 22, background: 'var(--glass-border)', flexShrink: 0 }} />

          {/* City search */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            <input
              value={cityInput}
              onChange={e => setCityInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCitySubmit()}
              placeholder="City…"
              style={{
                padding: '5px 10px', borderRadius: 16, width: 90,
                background: 'var(--glass)', border: `1px solid ${cityInput ? 'var(--accent-2)' : 'var(--glass-border)'}`,
                color: 'var(--text-primary)', fontSize: '0.78rem',
                outline: 'none',
              }}
            />
            {cityInput && (
              <button onClick={handleCitySubmit} style={{
                padding: '5px 8px', borderRadius: 10,
                background: 'var(--accent-2)', border: 'none',
                color: 'white', fontSize: '0.72rem', cursor: 'pointer', flexShrink: 0,
              }}>Go</button>
            )}
          </div>

          <div style={{ width: 1, height: 22, background: 'var(--glass-border)', flexShrink: 0 }} />

          <span style={sectionLabel}>🕐</span>
          {TIME_RANGES.map(t => (
            <Pill key={t.value} active={activeFilters.time_range === t.value}
              onClick={() => onFilterChange('time_range', t.value)}>
              {t.label}
            </Pill>
          ))}
        </div>
      </div>
    </div>
  );
}
