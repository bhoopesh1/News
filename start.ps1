# ╔══════════════════════════════════════════════════════════════╗
# ║     AI News Intelligence Platform — Quick Start Script      ║
# ║     PowerShell — Run from project root: c:\project          ║
# ╚══════════════════════════════════════════════════════════════╝

Write-Host "`n🚀 AI News Intelligence Platform — Quick Start`n" -ForegroundColor Cyan

# Check Docker
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Host "❌ Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    exit 1
}

Write-Host "✅ Docker found" -ForegroundColor Green

# Step 1: Start Docker services
Write-Host "`n📦 Starting Docker services (PostgreSQL, Redis, Ollama)..." -ForegroundColor Yellow
docker compose up -d postgres redis ollama
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Docker Compose failed. Ensure docker-compose.yml exists." -ForegroundColor Red
    exit 1
}

Write-Host "⏳ Waiting for services to be ready (15s)..."
Start-Sleep -Seconds 15

# Step 2: Initialize PostgreSQL schema
Write-Host "`n🗄️  Initializing database schema..." -ForegroundColor Yellow
docker compose exec -T postgres psql -U news -d newsdb -f /docker-entrypoint-initdb.d/init.sql 2>$null
Write-Host "✅ Database schema initialized" -ForegroundColor Green

# Step 3: Pull Ollama model
Write-Host "`n🤖 Pulling Llama 3.1 model (this may take a while on first run)..." -ForegroundColor Yellow
docker compose exec ollama ollama pull llama3.1
Write-Host "✅ LLM model ready" -ForegroundColor Green

# Step 4: Start backend
Write-Host "`n⚡ Starting FastAPI backend..." -ForegroundColor Yellow
docker compose up -d backend celery_worker
Write-Host "✅ Backend starting at http://localhost:8000" -ForegroundColor Green
Write-Host "   API Docs: http://localhost:8000/docs" -ForegroundColor Gray

# Step 5: Trigger initial news ingestion
Write-Host "`n📰 Triggering initial news ingestion..." -ForegroundColor Yellow
Start-Sleep -Seconds 10
try {
    Invoke-WebRequest -Uri "http://localhost:8000/admin/ingest?source=all" -Method POST -ErrorAction Stop | Out-Null
    Write-Host "✅ News ingestion started" -ForegroundColor Green
} catch {
    Write-Host "⚠️  Backend not ready yet — ingestion will run on schedule" -ForegroundColor Yellow
}

# Step 6: Start frontend
Write-Host "`n🌐 Starting Next.js frontend..." -ForegroundColor Yellow
docker compose up -d frontend
Write-Host "✅ Frontend starting at http://localhost:3000" -ForegroundColor Green

Write-Host @"

╔══════════════════════════════════════════════════════════════╗
║                    🎉 Platform is Live!                      ║
╠══════════════════════════════════════════════════════════════╣
║  Frontend:   http://localhost:3000                           ║
║  Backend:    http://localhost:8000                           ║
║  API Docs:   http://localhost:8000/docs                      ║
║  Ollama:     http://localhost:11434                          ║
╠══════════════════════════════════════════════════════════════╣
║  Useful commands:                                            ║
║  docker compose logs -f backend   (backend logs)            ║
║  docker compose logs -f frontend  (frontend logs)           ║
║  docker compose down              (stop everything)         ║
╚══════════════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan
