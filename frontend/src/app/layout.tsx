import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NewsAI — Intelligent News Platform',
  description: 'AI-powered multilingual news platform with personalized feeds, semantic search, and conversational assistant. Covering India in English, Tamil, Hindi, Telugu, and Malayalam.',
  keywords: 'news, AI, India, Tamil, Hindi, multilingual, RAG, personalized',
  openGraph: {
    title: 'NewsAI — Intelligent News Platform',
    description: 'Your AI-powered news companion for India',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>{children}</body>
    </html>
  );
}
