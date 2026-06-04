# AI News Intelligence Platform 📰🤖

A production-ready, AI-powered multilingual news platform for India. This platform aggregates live news, categorizes it, and provides an intelligent AI assistant capable of answering questions based on the latest news (RAG architecture).

## 🌟 Key Features

*   **🌐 Multilingual Support:** Instantly switch between English, Hindi (हिंदी), Tamil (தமிழ்), Telugu (తెలుగు), Malayalam (മലയാളം), and more. The entire feed and AI chatbot adapt to the selected language.
*   **🤖 AI Chat Assistant (RAG):** Powered by Groq's blazing-fast inference (`llama-3.3-70b-versatile`). It fetches live news context before answering, ensuring factual, up-to-date responses in your preferred language.
*   **📍 Location & Region Filters:** Filter news by Indian states (Tamil Nadu, Delhi, Maharashtra, etc.) or type in any specific city to get hyper-local news.
*   **🔍 Semantic & Keyword Search:** Search across all news categories and languages. Includes trending search suggestions and seamless handoff to the AI assistant for deep dives.
*   **🔔 Live Breaking News Alerts:** Auto-refreshes every 5 minutes to pull the latest breaking news. Includes browser push notifications and an unread alerts counter.
*   **🏠 Dynamic Personalized Homepage:** "For You", "Trending", and "Regional" tabs, alongside a live breaking news ticker.
*   **⚡ Real-Time Data:** Powered by the NewsData.io API for real-time, categorized, and structured news data with image extraction and sentiment analysis.

## 🏗️ Architecture & Tech Stack

### Frontend
*   **Framework:** Next.js 15 (React 19) with Turbopack for ultra-fast builds.
*   **Styling:** Custom CSS with CSS variables, glassmorphism UI, and dark mode optimizations.
*   **State Management:** React Hooks, Context, and `localStorage` for persisting user preferences (language, region, time range).
*   **Live Data Fetching:** Concurrent API fetching with `Promise.allSettled` for resilient UI rendering.

### Backend / AI Layer
*   **LLM Provider:** Groq (Cloud inference) for near-instant responses. Fallback to local Ollama available.
*   **RAG Pipeline:** The frontend directly orchestrates RAG by fetching relevant articles via NewsData.io and injecting them into the Groq system prompt.
*   **News Source:** NewsData.io API (Primary) with fallback mechanisms.
*   **Backend (Optional/Extendable):** Python FastAPI, PostgreSQL, Redis, Celery, and FAISS for advanced custom scraping and local vector search capabilities (Docker setup included in the `backend/` directory).

## 🚀 Getting Started (Frontend-Only Mode)

The platform is configured to run primarily from the frontend using Groq and NewsData.io, meaning **you don't need Docker or a complex backend setup** to get started!

### 1. Prerequisites
*   Node.js 18+ and npm
*   A free [Groq API Key](https://console.groq.com/)
*   A free [NewsData.io API Key](https://newsdata.io/)

### 2. Setup Environment Variables
Create a `.env.local` file in the `frontend/` directory (or use the backend `.env` if using the full stack) and add your keys:
\`\`\`env
NEXT_PUBLIC_GROQ_API_KEY=your_groq_api_key
NEXT_PUBLIC_NEWSDATA_API_KEY=your_newsdata_api_key
\`\`\`
*(Note: In the current setup, the keys are injected directly into `src/lib/groq.ts` and `src/lib/newsdata.ts` for immediate execution. For production, ensure these are moved to environment variables.)*

### 3. Run the Development Server
Navigate to the frontend directory and install dependencies:
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`
Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🐳 Running the Full Stack (Optional)

If you want to use the local FastAPI backend with PostgreSQL, Redis, and FAISS vector storage:

1. Ensure Docker and Docker Compose are installed.
2. Run the deployment script:
\`\`\`powershell
./start.ps1
\`\`\`
3. Or manually start with Docker Compose:
\`\`\`bash
docker compose up -d
\`\`\`

## 📁 Project Structure

\`\`\`
/
├── frontend/               # Next.js 15 React Application
│   ├── src/app/            # Pages (Home, Search, Chat, Alerts)
│   ├── src/components/     # UI Components (NewsFeed, ChatWindow, etc.)
│   ├── src/hooks/          # Custom React Hooks (useNews, useChat, etc.)
│   ├── src/lib/            # API integrations (Groq, NewsData.io, RSS)
│   └── src/types/          # TypeScript definitions
├── backend/                # Python FastAPI Backend (Advanced Features)
│   ├── app/agents/         # AI Agents (Summarization, Classification)
│   ├── app/rag/            # FAISS Vector Store, Embeddings, LLM Factory
│   └── app/routers/        # API Endpoints
└── docker-compose.yml      # Full stack orchestration
\`\`\`

## 🤝 Contributing
Contributions are welcome! Please feel free to submit a Pull Request.
