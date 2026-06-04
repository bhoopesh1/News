'use client';
import { useState, useCallback, useRef } from 'react';
import { ChatMessage as UIMessage, Article } from '@/types';
import { chatWithGroq, ChatMessage as GroqMessage } from '@/lib/groq';

export function useChat(language = 'en', category = 'all') {
  const [messages, setMessages] = useState<UIMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [sources, setSources] = useState<Article[]>([]);
  const historyRef = useRef<GroqMessage[]>([]);
  const sessionId = useRef(`session-${Date.now()}`);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: UIMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    // Add to Groq history
    historyRef.current.push({ role: 'user', content: text });

    try {
      const { answer, sources: newSources } = await chatWithGroq(
        text,
        historyRef.current.slice(-8),
        language,
        category,
      );

      const aiMsg: UIMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: answer,
        sources: newSources.slice(0, 3),
        timestamp: new Date().toISOString(),
        language,
      };

      setMessages(prev => [...prev, aiMsg]);
      setSources(newSources);

      // Add AI response to history
      historyRef.current.push({ role: 'assistant', content: answer });

    } catch (e: any) {
      const errMsg: UIMessage = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        content: `Sorry, I encountered an error: ${e.message}. Please check your connection and try again.`,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setLoading(false);
    }
  }, [loading, language, category]);

  const clearChat = useCallback(() => {
    setMessages([]);
    setSources([]);
    historyRef.current = [];
    sessionId.current = `session-${Date.now()}`;
  }, []);

  return { messages, loading, sources, sendMessage, clearChat, sessionId: sessionId.current };
}
