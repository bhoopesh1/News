// Direct Groq API integration for RAG-powered chat
const GROQ_KEY = process.env.NEXT_PUBLIC_GROQ_API_KEY || '';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

import { Article } from '@/types';
import { searchNewsData } from './newsdata';

const SYSTEM_PROMPT = `You are NewsAI, an intelligent multilingual news assistant for India.
You have access to the latest news articles provided in the context.

Rules:
- Answer ONLY based on the provided news context
- Be factual, cite sources by name
- If asked in Tamil, Hindi, Telugu or other Indian language — respond in THAT language
- Keep answers concise and informative
- If you don't have relevant news, say so honestly
- For breaking/urgent news, emphasize urgency`;

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export async function chatWithGroq(
  userMessage: string,
  history: ChatMessage[],
  language: string = 'en',
  category: string = 'all',
): Promise<{ answer: string; sources: Article[] }> {
  // 1. Fetch relevant news as RAG context
  let sources: Article[] = [];
  try {
    sources = await searchNewsData(userMessage, { language, category });
  } catch {
    sources = [];
  }

  // 2. Build context from top articles
  const context = sources.slice(0, 5).map(a =>
    `[${a.source_name}] ${a.title}\n${a.summary || a.content?.slice(0, 200) || ''}`
  ).join('\n\n---\n\n') || 'No recent news found for this topic.';

  // 3. Language instruction
  const langInstruction = language !== 'en'
    ? `\n\nIMPORTANT: The user prefers ${language === 'ta' ? 'Tamil' : language === 'hi' ? 'Hindi' : language === 'te' ? 'Telugu' : language === 'ml' ? 'Malayalam' : 'English'}. Respond in that language if appropriate.`
    : '';

  // 4. Build messages for Groq
  const messages: ChatMessage[] = [
    {
      role: 'system',
      content: `${SYSTEM_PROMPT}${langInstruction}\n\nLatest News Context:\n${context}`,
    },
    ...history.slice(-6), // last 3 turns
    { role: 'user', content: userMessage },
  ];

  // 5. Call Groq API
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages,
      temperature: 0.3,
      max_tokens: 1024,
      stream: false,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  const answer = data.choices?.[0]?.message?.content || 'I could not generate a response.';

  return { answer, sources };
}
