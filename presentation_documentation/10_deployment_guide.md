# Section 10: Deployment & Execution Guide — ArthaSense AI

This guide documents the complete deployment, environment configuration, database setup, and operational management of ArthaSense AI across local development and production environments.

---

## 10.1 Deployment Topologies

ArthaSense AI supports two distinct deployment tiers:

### Tier 1: Standalone Core Dashboard (Zero-Database Mode)
- **Use Case:** Rapid demonstration, lightweight cloud hosting (e.g., Vercel, Netlify), or client laptops without Docker.
- **Components:** Next.js 15 Application Server only.
- **Dependencies:** Node.js 20+ or Bun 1.0+. Internet connection to reach `https://mcp.mospi.gov.in/`.
- **Infrastructure Footprint:** Zero database instances, zero background workers, zero environment secrets required.

### Tier 2: Full Institutional Intelligence Platform
- **Use Case:** Full production deployment with machine learning forecasting, historical archiving, anomaly detection, scenario simulation, and grounded RAG research.
- **Components:**
  1. Next.js 15 Frontend / BFF (Port 3000)
  2. Python FastAPI Intelligence Service (Port 8000)
  3. PostgreSQL 18 Database (Port 55432 / 5432)
  4. Optional: Local Ollama instance (Port 11434) or external OpenAI API

---

## 10.2 Environment Variable Configuration

### 1. Next.js Application Environment (`.env.local` in project root)
```dotenv
# Port where Next.js runs (default: 3000)
PORT=3000

# Cache TTL for upstream MoSPI responses in milliseconds (default: 6 hours)
MOSPI_CACHE_TTL_MS=21600000

# Secret token shared with the Python service (min 32 random characters)
INTELLIGENCE_API_TOKEN=your-generated-high-entropy-service-token

# Internal URL to the Python FastAPI backend
INTELLIGENCE_SERVICE_URL=http://127.0.0.1:8000
```

### 2. Python Intelligence Service Environment (`python-service/.env` or shell export)
```dotenv
# PostgreSQL connection string
DATABASE_URL=postgresql://arthasense:your-secure-password@127.0.0.1:55432/arthasense

# Connection timeout in seconds
DATABASE_CONNECT_TIMEOUT_SECONDS=5

# Must match the token configured in Next.js .env.local
INTELLIGENCE_API_TOKEN=your-generated-high-entropy-service-token

# Separate secret required to ingest official PDF/text documents
RESEARCH_INGEST_TOKEN=your-generated-ingest-token

# (Optional) Cloud LLM Provider Configuration
OPENAI_API_KEY=sk-your-openai-or-compatible-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_CHAT_MODEL=gpt-4o-mini
OPENAI_EMBEDDING_MODEL=text-embedding-3-small

# (Optional) Local LLM Provider Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen2.5:7b
LLM_TIMEOUT=120.0

# Logging Level (DEBUG, INFO, WARNING, ERROR)
LOG_LEVEL=INFO
```

---

## 10.3 Step-by-Step Local Deployment & Startup

### Step 1: Start PostgreSQL Database Container
Run a PostgreSQL 18 container using Docker Desktop or Docker Engine:
```bash
docker run --detach --name arthasense-postgres \
  --restart unless-stopped \
  --publish 127.0.0.1:55432:5432 \
  --volume arthasense-postgres-data:/var/lib/postgresql \
  --env POSTGRES_DB=arthasense \
  --env POSTGRES_USER=arthasense \
  --env POSTGRES_PASSWORD=your-secure-password \
  postgres:18-alpine
```
*Port `55432` maps the container to avoid conflicts with any locally installed PostgreSQL instance on port `5432`.*

### Step 2: Setup Python Virtual Environment & Run Migrations
From the repository root:

**Windows PowerShell:**
```powershell
py -3.11 -m venv python-service\.venv
python-service\.venv\Scripts\python.exe -m pip install -r python-service\requirements-dev.txt

# Set temporary environment variables for the shell session
$env:DATABASE_URL = "postgresql://arthasense:your-secure-password@127.0.0.1:55432/arthasense"
$env:INTELLIGENCE_API_TOKEN = (py -3.11 -c "import secrets; print(secrets.token_urlsafe(32))")

# Apply database migrations (001 through 008)
Set-Location python-service
.\.venv\Scripts\python.exe -m app.migrate

# Start the FastAPI Uvicorn Server
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Linux / macOS:**
```bash
python3.11 -m venv python-service/.venv
python-service/.venv/bin/python -m pip install -r python-service/requirements-dev.txt

export DATABASE_URL="postgresql://arthasense:your-secure-password@127.0.0.1:55432/arthasense"
export INTELLIGENCE_API_TOKEN="$(python3.11 -c 'import secrets; print(secrets.token_urlsafe(32))')"

cd python-service
.venv/bin/python -m app.migrate

# Start the FastAPI Uvicorn Server
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
*Verify health check at: `http://127.0.0.1:8000/health`*

### Step 3: Install & Start Next.js Frontend
In a separate terminal, from the project root:
```bash
# Install dependencies
bun install   # or npm install

# Start development server with Turbopack
bun run dev   # or npm run dev
```
*Access the application at: `http://localhost:3000`*

### Step 4: Initial Data Ingestion Run
With both servers running, trigger the initial data archival from MoSPI into PostgreSQL:

**Windows PowerShell:**
```powershell
curl.exe -X POST http://localhost:3000/api/intelligence/ingest `
  -H "Authorization: Bearer $env:INTELLIGENCE_API_TOKEN"
```

**Linux / macOS:**
```bash
curl -X POST http://localhost:3000/api/intelligence/ingest \
  -H "Authorization: Bearer $INTELLIGENCE_API_TOKEN"
```
*The endpoint queries MoSPI, normalizes observations, and archives them into the database.*

---

## 10.4 Production Deployment Architecture

In a production enterprise deployment, the components are orchestrated using containerization or cloud services:

```mermaid
graph TD
    ClientBrowser([Client Web Browsers])

    subgraph CDN_Edge ["Edge / CDN (Vercel / Cloudflare)"]
        ReverseProxy["Reverse Proxy / SSL Termination<br/>(TLS 1.3 / Custom Domain)"]
    end

    subgraph App_Cluster ["Application Cluster (Docker / Kubernetes / VMs)"]
        NextContainer["Next.js Production Container<br/>(Node 20 Alpine / Standalone Build)<br/>Port 3000"]
        FastAPIContainer["FastAPI Production Container<br/>(Uvicorn 4 Workers)<br/>Port 8000"]
    end

    subgraph Managed_DB ["Database Tier (AWS RDS / Supabase / Self-Hosted)"]
        PostgresDB[("PostgreSQL 18 HA Cluster<br/>Connection Pooling (PgBouncer)")]
    end

    ClientBrowser -->|HTTPS (443)| ReverseProxy
    ReverseProxy -->|Internal Proxy| NextContainer
    NextContainer -->|Internal Network Call| FastAPIContainer
    FastAPIContainer -->|Internal TCP (5432)| PostgresDB
```

### Production Build Commands:
1. **Next.js Production Build:**
   ```bash
   bun run build
   bun run start
   ```
2. **FastAPI Multi-Worker Startup:**
   ```bash
   python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
   ```
