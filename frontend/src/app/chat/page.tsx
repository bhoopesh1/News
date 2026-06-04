'use client';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import ChatWindow from '@/components/chat/ChatWindow';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';

function ChatPageInner() {
  const params = useSearchParams();
  const initialQuery = params.get('q') || undefined;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', paddingBottom: 60 }}>
      <Navbar />
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 860,
        margin: '0 auto',
        width: '100%',
        padding: '0 16px',
      }}>
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          background: 'var(--surface)',
          border: '1px solid var(--glass-border)',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          marginTop: 24,
          minHeight: 'calc(100vh - 160px)',
        }}>
          <ChatWindow initialQuery={initialQuery} />
        </div>
      </div>
      <BottomNav />
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>Loading chat...</div>}>
      <ChatPageInner />
    </Suspense>
  );
}
