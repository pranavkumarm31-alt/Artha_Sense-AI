# First-time setup: ArthaSense

This guide explains how to run the project on a new Windows, macOS, or Linux laptop. The core dashboard needs only Node.js, Bun, and internet access. The Python intelligence features are optional and require PostgreSQL.

## 1. Install prerequisites

### Required for the dashboard

- Git
- Node.js 18.18 or newer (Node.js 20 LTS is recommended)
- Bun 1.0 or newer
- Internet access to retrieve official data from MoSPI

Install Git from [git-scm.com](https://git-scm.com/downloads), Node.js from [nodejs.org](https://nodejs.org/), and Bun using the instructions at [bun.sh](https://bun.sh/).

Open a new terminal after installing and confirm the commands are available:

```text
git --version
node --version
bun --version
```

### Only for optional Python features

To enable stored observations, forecasts, analyses, anomalies, and the research assistant, also install:

- Python 3.11
- Docker Desktop (Windows/macOS) or Docker Engine (Linux), to run PostgreSQL 18 locally

The research assistant's generated answers and semantic search additionally require an OpenAI-compatible provider and credentials.

## 2. Download the project

If you have not already downloaded the repository:

```bash
git clone https://github.com/pranavkumarm31-alt/Artha_Sense-AI.git
cd Artha_Sense-AI
```

If you already have the project folder, open a terminal there instead.

## 3. Install and start the dashboard

From the project root:

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). Keep the terminal running while you use the app; press `Ctrl+C` to stop it.

No `.env.local` file, database, or API key is required for the dashboard. It retrieves official data from MoSPI server-side and caches successful responses in memory for six hours by default.

### If Bun is not available

Bun is the package manager used by this project. If you cannot install it, Node.js/npm can be used as an alternative:

```bash
npm install
npm run dev
```

## 4. Optional: enable the Python intelligence service

The dashboard works without this service. These steps enable database-backed features in the navigation. Run the commands from the project root unless noted otherwise.

### 4.1 Start PostgreSQL

Make sure Docker is running, then start a local PostgreSQL 18 container:

```bash
docker run --detach --name arthasense-postgres \
  --restart unless-stopped \
  --publish 127.0.0.1:55432:5432 \
  --volume arthasense-postgres-data:/var/lib/postgresql \
  --env POSTGRES_DB=arthasense \
  --env POSTGRES_USER=arthasense \
  --env POSTGRES_PASSWORD=replace-with-a-local-password \
  postgres:18-alpine
```

Replace the sample password with a private local password and use the same value in `DATABASE_URL` below. Port 55432 avoids the common conflict with a locally installed PostgreSQL server on port 5432. If 55432 is already in use, choose another available port and change the URL to match.

### 4.2 Create the Python environment

**Windows PowerShell:**

```powershell
py -3.11 -m venv python-service\.venv
python-service\.venv\Scripts\python.exe -m pip install -r python-service\requirements-dev.txt
```

**macOS/Linux:**

```bash
python3.11 -m venv python-service/.venv
python-service/.venv/bin/python -m pip install -r python-service/requirements-dev.txt
```

### 4.3 Configure and start the Python API

Create a long random service token. Use the same token for the Python service and Next.js app. The commands below generate and print one locally; do not share or commit it.

**Windows PowerShell:**

```powershell
$env:DATABASE_URL = "postgresql://arthasense:replace-with-a-local-password@127.0.0.1:55432/arthasense"
$env:INTELLIGENCE_API_TOKEN = (py -3.11 -c "import secrets; print(secrets.token_urlsafe(32))")
Write-Host "Copy this token into .env.local: $env:INTELLIGENCE_API_TOKEN"
Set-Location python-service
.\.venv\Scripts\python.exe -m app.migrate
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**macOS/Linux:**

```bash
export DATABASE_URL="postgresql://arthasense:replace-with-a-local-password@127.0.0.1:55432/arthasense"
export INTELLIGENCE_API_TOKEN="$(python3.11 -c 'import secrets; print(secrets.token_urlsafe(32))')"
printf 'Copy this token into .env.local: %s\n' "$INTELLIGENCE_API_TOKEN"
cd python-service
.venv/bin/python -m app.migrate
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Keep this terminal open. The API health check is at [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health).

### 4.4 Connect Next.js to the Python API

In the project root, create or edit `.env.local` and add the token generated above:

```dotenv
INTELLIGENCE_API_TOKEN=paste-the-generated-token-here
INTELLIGENCE_SERVICE_URL=http://127.0.0.1:8000
```

Keep the token private. `.env.local` is for local server configuration; do not use `NEXT_PUBLIC_*` for secrets or commit this file.

Open a **second terminal** in the project root and start Next.js:

```bash
bun run dev
```

Restart Next.js after editing `.env.local`. Both the Python service and Next.js must remain running.

### 4.5 Load observations for the Python features

The Python database starts empty. With both services running, send an authenticated request to archive the observations currently fetched by the dashboard.

**Windows PowerShell** (run from the project root):

```powershell
$tokenLine = Get-Content .env.local | Where-Object { $_ -match '^INTELLIGENCE_API_TOKEN=' } | Select-Object -Last 1
$token = ($tokenLine -split '=', 2)[1].Trim()
curl.exe --noproxy "*" -X POST http://localhost:3000/api/intelligence/ingest `
  -H "Authorization: Bearer $token"
```

**macOS/Linux** (run from the project root):

```bash
set -a
. ./.env.local
set +a
curl -X POST http://localhost:3000/api/intelligence/ingest \
  -H "Authorization: Bearer $INTELLIGENCE_API_TOKEN"
```

The response reports the number of sources and observations saved. This endpoint uses the official MoSPI data fetched by the dashboard; it does not invent replacement observations.

## 5. Optional: configure research chat

Research chat and semantic search require an OpenAI-compatible provider. Set these environment variables in the terminal **before starting Uvicorn**, then restart the Python API:

**Windows PowerShell:**

```powershell
$env:OPENAI_API_KEY = "your-provider-key"
$env:OPENAI_CHAT_MODEL = "your-chat-model"
$env:OPENAI_BASE_URL = "https://api.openai.com/v1"
$env:OPENAI_EMBEDDING_MODEL = "text-embedding-3-small"
```

**macOS/Linux:**

```bash
export OPENAI_API_KEY="your-provider-key"
export OPENAI_CHAT_MODEL="your-chat-model"
export OPENAI_BASE_URL="https://api.openai.com/v1"
export OPENAI_EMBEDDING_MODEL="text-embedding-3-small"
```

`OPENAI_BASE_URL` and `OPENAI_EMBEDDING_MODEL` have defaults; the API key and a compatible chat model are required. Provider credentials belong only in the Python service environment, never in browser-side code. Document uploads additionally require a separate `RESEARCH_INGEST_TOKEN`.

## 6. Useful commands

Run these from the project root:

```bash
bun run build
bun run start
bun run lint
bunx tsc --noEmit
```

To run Python service tests:

**Windows PowerShell:**

```powershell
Set-Location python-service
.\.venv\Scripts\python.exe -m pytest tests
```

**macOS/Linux:**

```bash
cd python-service
.venv/bin/python -m pytest tests
```

Database integration tests require a test database configured with `TEST_DATABASE_URL`.

## Troubleshooting

- **`bun`, `node`, `python`, or `docker` is not recognized:** install the prerequisite, open a new terminal, and retry its version command.
- **Port 3000, 8000, or 55432 is already in use:** stop the conflicting service or select an unused port, then update the matching service URL or port-forward setting.
- **Dashboard data does not load:** check internet access and try again. The dashboard contacts MoSPI directly and does not require the Python service.
- **Python API reports a database error:** confirm Docker is running, verify the `DATABASE_URL` password and port, then rerun `python -m app.migrate` from `python-service`.
- **Python-backed tabs cannot reach the API:** ensure both servers are running and that `INTELLIGENCE_API_TOKEN` matches in the Python process and `.env.local`.
- **Research chat or semantic search is unavailable:** configure the provider key and model in the Python service environment, then restart Uvicorn.
- **Database password contains URL-reserved characters:** percent-encode those characters in `DATABASE_URL`; alternatively, choose a URL-safe password for this local-only database.
