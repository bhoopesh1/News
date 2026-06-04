'use client';
import React from 'react';
import { getCategoryColor, getLanguageLabel } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  variant?: 'category' | 'language' | 'region' | 'breaking' | 'sentiment' | 'demo';
  className?: string;
}

const VARIANT_STYLES: Record<string, React.CSSProperties> = {
  language: { background: 'rgba(79,195,247,0.15)', color: '#4FC3F7', border: '1px solid rgba(79,195,247,0.3)' },
  region:   { background: 'rgba(167,139,250,0.15)', color: '#A78BFA', border: '1px solid rgba(167,139,250,0.3)' },
  breaking: { background: 'rgba(233,69,96,0.2)', color: '#FF7088', border: '1px solid rgba(233,69,96,0.4)' },
  sentiment:{ background: 'rgba(52,211,153,0.15)', color: '#34D399', border: '1px solid rgba(52,211,153,0.3)' },
  demo:     { background: 'rgba(255,152,0,0.15)', color: '#FFA726', border: '1px solid rgba(255,152,0,0.3)' },
};

export default function Badge({ children, color, variant = 'category', className = '' }: BadgeProps) {
  const style: React.CSSProperties = variant === 'category' && color
    ? { background: `${color}22`, color, border: `1px solid ${color}44` }
    : VARIANT_STYLES[variant] || {};

  return (
    <span
      className={`badge ${className}`}
      style={style}
    >
      {children}
    </span>
  );
}

export function CategoryBadge({ category }: { category?: string }) {
  if (!category || category === 'general') return null;
  const color = getCategoryColor(category);
  return (
    <Badge variant="category" color={color}>
      {category}
    </Badge>
  );
}

export function LanguageBadge({ language }: { language?: string }) {
  if (!language || language === 'en') return null;
  return (
    <Badge variant="language">
      {getLanguageLabel(language)}
    </Badge>
  );
}

export function BreakingBadge() {
  return (
    <Badge variant="breaking">
      <span className="breaking-dot" style={{ width: 6, height: 6 }} />
      BREAKING
    </Badge>
  );
}

export function DemoBadge() {
  return (
    <Badge variant="demo">
      ✦ Demo Mode
    </Badge>
  );
}
