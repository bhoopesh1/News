'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';

const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', flag: '🇬🇧' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', flag: '🇮🇳' },
  { code: 'hi', label: 'Hindi', native: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', flag: '🇮🇳' },
];

const REGIONS = [
  'national', 'tamil_nadu', 'maharashtra', 'delhi', 'karnataka',
  'kerala', 'gujarat', 'rajasthan', 'telangana', 'west_bengal',
  'uttar_pradesh', 'punjab', 'odisha', 'assam',
];

const REGION_LABELS: Record<string, string> = {
  national: '🇮🇳 National', tamil_nadu: 'Tamil Nadu', maharashtra: 'Maharashtra',
  delhi: 'Delhi', karnataka: 'Karnataka', kerala: 'Kerala',
  gujarat: 'Gujarat', rajasthan: 'Rajasthan', telangana: 'Telangana',
  west_bengal: 'West Bengal', uttar_pradesh: 'Uttar Pradesh',
  punjab: 'Punjab', odisha: 'Odisha', assam: 'Assam',
};

const CATEGORIES = [
  { id: 'politics', label: 'Politics', icon: '🏛️' },
  { id: 'technology', label: 'Technology', icon: '💻' },
  { id: 'sports', label: 'Sports', icon: '🏏' },
  { id: 'business', label: 'Business', icon: '📈' },
  { id: 'entertainment', label: 'Entertainment', icon: '🎬' },
  { id: 'health', label: 'Health', icon: '⚕️' },
  { id: 'science', label: 'Science', icon: '🔬' },
  { id: 'education', label: 'Education', icon: '🎓' },
  { id: 'environment', label: 'Environment', icon: '🌿' },
];

export default function ProfilePage() {
  const [language, setLanguage] = useState('en');
  const [regions, setRegions] = useState<string[]>(['national']);
  const [categories, setCategories] = useState<string[]>(['technology', 'politics']);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('user_profile');
    if (saved) {
      try {
        const p = JSON.parse(saved);
        if (p.language) setLanguage(p.language);
        if (p.regions) setRegions(p.regions);
        if (p.categories) setCategories(p.categories);
      } catch {}
    }
  }, []);

  const toggleRegion = (r: string) => {
    setRegions(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
  };

  const toggleCategory = (c: string) => {
    setCategories(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]);
  };

  const saveProfile = () => {
    localStorage.setItem('user_profile', JSON.stringify({ language, regions, categories }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 80 }}>
      <Navbar />
      <main className="container" style={{ paddingTop: 32, maxWidth: 700 }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%', marginBottom: 16,
            background: 'linear-gradient(135deg, var(--accent), var(--accent-3))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, margin: '0 auto 16px',
          }}>
            👤
          </div>
          <h1 style={{ fontFamily: 'var(--font-headline)', fontSize: '1.8rem', textAlign: 'center', marginBottom: 4 }}>
            My Preferences
          </h1>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9rem' }}>
            Personalize your news feed — the AI adapts to your interests
          </p>
        </div>

        {/* Language */}
        <Section title="🌐 Preferred Language">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {LANGUAGES.map(l => (
              <button
                key={l.code}
                onClick={() => setLanguage(l.code)}
                style={{
                  padding: '10px 20px', borderRadius: 12,
                  background: language === l.code ? 'rgba(233,69,96,0.18)' : 'var(--surface-2)',
                  border: `1px solid ${language === l.code ? 'var(--accent)' : 'var(--glass-border)'}`,
                  color: language === l.code ? 'var(--accent)' : 'var(--text-secondary)',
                  fontWeight: language === l.code ? 600 : 400,
                  fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                {l.flag} {l.native}
              </button>
            ))}
          </div>
        </Section>

        {/* Regions */}
        <Section title="📍 Regions of Interest">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            {REGIONS.map(r => (
              <button
                key={r}
                onClick={() => toggleRegion(r)}
                style={{
                  padding: '8px 16px', borderRadius: 10,
                  background: regions.includes(r) ? 'rgba(167,139,250,0.18)' : 'var(--surface-2)',
                  border: `1px solid ${regions.includes(r) ? 'var(--accent-3)' : 'var(--glass-border)'}`,
                  color: regions.includes(r) ? 'var(--accent-3)' : 'var(--text-secondary)',
                  fontWeight: regions.includes(r) ? 600 : 400,
                  fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s',
                }}
              >
                {regions.includes(r) ? '✓ ' : ''}{REGION_LABELS[r] || r}
              </button>
            ))}
          </div>
        </Section>

        {/* Categories */}
        <Section title="📂 Topics of Interest">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10 }}>
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                onClick={() => toggleCategory(c.id)}
                style={{
                  padding: '12px 16px', borderRadius: 10,
                  background: categories.includes(c.id) ? 'rgba(79,195,247,0.15)' : 'var(--surface-2)',
                  border: `1px solid ${categories.includes(c.id) ? 'rgba(79,195,247,0.4)' : 'var(--glass-border)'}`,
                  color: categories.includes(c.id) ? 'var(--accent-2)' : 'var(--text-secondary)',
                  fontWeight: categories.includes(c.id) ? 600 : 400,
                  fontSize: '0.85rem', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 8,
                  transition: 'all 0.2s',
                }}
              >
                <span>{c.icon}</span> {c.label}
              </button>
            ))}
          </div>
        </Section>

        {/* Save */}
        <div style={{ textAlign: 'center', marginTop: 8 }}>
          <button
            className="btn-primary"
            onClick={saveProfile}
            style={{ minWidth: 180, justifyContent: 'center' }}
          >
            {saved ? '✓ Saved!' : 'Save Preferences'}
          </button>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      <h2 style={{
        fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.06em',
        textTransform: 'uppercase', color: 'var(--text-secondary)',
        marginBottom: 16,
      }}>
        {title}
      </h2>
      {children}
    </div>
  );
}
