# Section 2: Complete System Architecture — ArthaSense AI

## 2.1 Overall Architecture

ArthaSense AI utilizes a decoupled, modern multi-tier architecture engineered for resilience, data transparency, and security. The architecture cleanly separates user presentation, server-side data fetching/caching, secure gateway proxying, econometric and machine-learning intelligence computation, and persistent relational storage.

```mermaid
graph TD
    User([End User / Browser])

    subgraph Client_Layer ["Client Tier (Browser)"]
        UI["Next.js React 19 UI<br/>(Tailwind, Framer Motion, Recharts)"]
        Providers["IndicatorDataProvider & SettingsProvider<br/>(Local Storage Snapshot & Polling)"]
    end

    subgraph Next_Server_Layer ["Next.js Server Tier (Port 3000)"]
        Next_API["Next.js Route Handlers<br/>(/api/gdp, /api/cpi, /api/wpi, /api/iip, /api/summary)"]
        MCP_Client["MCP Protocol Client (src/lib/mcp-client.ts)<br/>SSE + JSON-RPC 2.0 Parser"]
        MCP_Cache["In-Memory Cache (src/lib/mcp-cache.ts)<br/>6-Hour TTL with STALE Fallback"]
        Ingest_Bridge["Intelligence Ingest Gateway<br/>(/api/intelligence/ingest)"]
        Proxy_Routes["Proxy Route Handlers<br/>(/api/forecasts, /api/anomalies, /api/research/*, /api/decisions/*)"]
    end

    subgraph External_MoSPI ["Upstream Official Government Data"]
        MoSPI_Server["MoSPI MCP Server<br/>(https://mcp.mospi.gov.in/)<br/>National Statistical Office"]
    end

    subgraph Python_Intelligence_Tier ["Python Intelligence Service (FastAPI - Port 8000)"]
        FastAPI_App["FastAPI REST Application (app/main.py)"]
        Auth_Middleware["Bearer Auth & Session Token Guard<br/>(HMAC Constant-Time Verification)"]
        
        subgraph Compute_Engines ["Computational Subsystems"]
            Forecast_Engine["Forecasting Engine (app/forecasting.py)<br/>ARIMA, SARIMA, RF, XGBoost"]
            Anomaly_Engine["Anomaly Detection Engine (app/anomaly_detection.py)<br/>Z-Score, Isolation Forest, Seasonal Decompose"]
            Trend_Engine["Trend & Correlation Engine (app/trend_analysis.py)"]
            Decision_Engine["Decision Support & Simulator (app/decision_support.py)<br/>OLS Transmission Matrix"]
            State_Engine["State Economic Engine (app/state_forecasting.py)<br/>Theil-Sen Robust Slope"]
            Research_Engine["Research Assistant Engine (app/research_assistant.py)<br/>Hybrid RAG & Grounded Verification"]
        end
    end

    subgraph External_AI_Services ["External Services & LLM Providers"]
        Ollama_Local["Local Ollama Instance<br/>(qwen2.5:7b on :11434)"]
        OpenAI_Remote["OpenAI / Compatible API<br/>(Embeddings & Chat)"]
        Live_APIs["Open Exchange Rates API & wttr.in & Google News RSS"]
    end

    subgraph Storage_Tier ["Database Storage Tier (PostgreSQL 18 - Port 55432/5432)"]
        PG_Pool["psycopg3 Connection Pool & DictRow Factory"]
        PG_Tables[("PostgreSQL 18 Application Database<br/>• economic_observations<br/>• model_registry & forecasts<br/>• anomaly_detections<br/>• research_documents & chunks<br/>• economic_scenarios<br/>• state_economic_observations")]
    end

    %% User Interaction
    User -->|Interacts via Browser| UI
    UI <--> Providers
    Providers <-->|Client Fetch| Next_API
    Providers <-->|Client Fetch| Proxy_Routes

    %% Next.js Server to MoSPI
    Next_API <--> MCP_Cache
    MCP_Cache <--> MCP_Client
    MCP_Client <-->|SSE / JSON-RPC 2.0| MoSPI_Server

    %% Next.js to Python Service
    Ingest_Bridge -->|POST /v1/ingest (Bearer Token)| FastAPI_App
    Proxy_Routes -->|Proxied Requests (Bearer Token + Session Cookie)| FastAPI_App

    %% Python Internal Routing
    FastAPI_App --> Auth_Middleware
    Auth_Middleware --> Compute_Engines

    %% Computational Interactions
    Compute_Engines <--> PG_Pool
    PG_Pool <--> PG_Tables

    Research_Engine <-->|Local Inference| Ollama_Local
    Research_Engine <-->|Cloud Inference| OpenAI_Remote
    Research_Engine <-->|Live Context| Live_APIs
```

---

## 2.2 Frontend Architecture

The frontend is constructed using the **Next.js 15 App Router** leveraging **React 19 Server and Client Components**.

### 1. Component Hierarchy and Layout Architecture
The application shell follows an institutional data-dashboard layout:
- **`src/app/layout.tsx` (Root Layout):** 
  - Injects a synchronous, blocking script in `<head>` to read `localStorage.getItem("arthasense-theme")` before the initial DOM paint. This guarantees zero light/dark mode flash (FOUC).
  - Mounts global providers: `ThemeProvider` and `Toaster` (`sonner`).
- **`src/components/layout/app-shell.tsx`:** 
  - Wraps all views with a two-column responsive shell.
  - Hosts the collapsible `Sidebar` (`src/components/layout/sidebar.tsx`), providing route groupings (Overview, Analytics, Decision Support, Knowledge).
  - Hosts the `TopBar` (`src/components/layout/top-bar.tsx`), providing breadcrumbs, global dataset status pills (`LIVE`, `STALE`, `OFFLINE`), manual refresh trigger with spinning animation, Python backend health indicator, quick research shortcut (`Ctrl+K` / `Cmd+K`), and theme toggle.
- **Provider Layer:**
  - **`IndicatorDataProvider` (`src/components/providers/indicator-data-provider.tsx`):** Serves as the central data distribution hub for official MoSPI datasets. It handles initial parallel fetching, periodic polling (`15m`, `60m`, `360m`), browser `localStorage` caching (`STORAGE_KEY = "artha-sense-mospi-dashboard-v3"`), and optimistic UI synchronization.
  - **`SettingsProvider` (`src/components/providers/settings-provider.tsx`):** Manages user display density (`comfortable` vs `compact`), reduced motion toggle, and auto-refresh intervals.

### 2. Client-Side Rendering Strategy
- Pages utilize the `"use client"` directive because they coordinate rich interactive charting (Recharts), dynamic SVG geometry (d3-geo for India state maps), animated tab switches (Framer Motion), and local state filters (date range presets `1Y`, `3Y`, `All`).
- Heavy charting components are lazy-rendered with skeleton fallbacks (`src/components/skeletons.tsx`) to guarantee instant layout stabilization.

---

## 2.3 Backend Architecture

ArthaSense AI features a **dual-backend design**:

### 1. Next.js Server-Side API Layer (BFF - Backend for Frontend)
Located in `src/app/api/`, these Node.js server routes act as:
1. **Direct MoSPI MCP Clients:**
   - `src/app/api/gdp/route.ts`: Fetches National Accounts Statistics.
   - `src/app/api/cpi/route.ts`: Fetches Consumer Price Index data.
   - `src/app/api/wpi/route.ts`: Fetches Wholesale Price Index data.
   - `src/app/api/iip/route.ts`: Fetches Index of Industrial Production data.
   - `src/app/api/summary/route.ts`: Computes executive summary metrics across all four datasets.
2. **Reverse Proxy & Gateway Guards:**
   - Routes under `src/app/api/decisions/*`, `src/app/api/research/*`, `src/app/api/forecasts/route.ts`, and `src/app/api/anomalies/route.ts` securely intercept frontend calls, attach the secret `INTELLIGENCE_API_TOKEN` server-side, map client cookies (`arthasense_research_session`) to `X-Research-Owner` headers, and forward calls to the Python service.
   - Browser code **never receives or sees** the internal API tokens or database connection strings.

### 2. Python FastAPI Intelligence Service
Located in `python-service/app/`, this service runs independently on port 8000 (via Uvicorn) and provides:
1. **Stateless HTTP Endpoints:** Implemented in `app/main.py` using FastAPI `Depends` dependency injection for authentication (`require_service_token`, `require_research_owner`, `require_document_ingest_token`).
2. **Modular Service Engines:**
   - `app/forecasting.py`: Time-series forecasting and backtesting.
   - `app/anomaly_detection.py`: Anomaly detection algorithms and timeline aggregation.
   - `app/trend_analysis.py` & `app/correlation_analysis.py`: Statistical decomposition and bivariate correlations.
   - `app/decision_support.py`: Econometric policy impact simulations and sectoral risk matrices.
   - `app/state_data.py` & `app/state_forecasting.py`: State-level GSDP series and robust trend modeling.
   - `app/research_assistant.py` & `app/retrieval_service.py`: Hybrid document/database retrieval and cited synthesis.
   - `app/document_ingestion.py`: Cryptographic document hashing, URL domain validation, and PDF text extraction.

---

## 2.4 Database Architecture

The data tier is powered by **PostgreSQL 18** and orchestrated through native SQL migrations in `python-service/app/migrations/`.

### Key Architectural Characteristics:
1. **Native psycopg3 Driver:** Rather than utilizing an Object-Relational Mapper (ORM) such as SQLAlchemy, the system uses native `psycopg` (v3) connection management with parameterized queries and `dict_row` row factories. This prevents ORM overhead, enables direct PostgreSQL `JSONB` indexing, and allows deterministic transaction control.
2. **Dual-Port Failover:** `python-service/app/database.py` implements an automatic port failover between local port `55432` (standard local Docker port to prevent conflicts) and default port `5432`.
3. **Idempotent Ingestion & Provenance:**
   - Unique constraints on `(indicator_id, observation_period)` ensure that repeated data ingestion updates existing records rather than duplicating them.
   - Separate timestamps are maintained for `last_fetched_at` (when MoSPI was queried) versus `publication_date` (the official release date).
   - Ingestion failures are tracked explicitly in `data_ingestion_logs` without corrupting active series.

---

## 2.5 AI/ML Architecture

```mermaid
flowchart LR
    subgraph Data_Prep ["1. Data Ingestion & Transformation"]
        Obs[("economic_observations")] --> TimeSeries["Cleaned Time-Series Array<br/>(NaN & Inf sanitized)"]
        DocUpload["Official PDF / Text Upload"] --> SHA["SHA-256 Hash & Tokenizer"]
        SHA --> Chunking["Sliding-Window Chunker<br/>(800 tokens, 100 overlap)"]
    end

    subgraph ML_Forecasting ["2. Econometric & ML Forecasting"]
        TimeSeries --> RollingSplit["Rolling-Origin Walk-Forward Split<br/>(One-step retraining)"]
        RollingSplit --> Models["Model Pool:<br/>• Naive & Seasonal Naive<br/>• ARIMA (1,1,0)<br/>• SARIMA (1,1,0)x(1,0,0,s)<br/>• Random Forest (300 trees)<br/>• XGBoost (150 trees)"]
        Models --> Metrics["Backtest Evaluation:<br/>MAE, RMSE, sMAPE, Directional Acc."]
        Models --> Projections["Forward Horizon Projections<br/>(1 to 12 periods + 80% Confidence Bounds)"]
    end

    subgraph Anomaly_Detection ["3. Anomaly Detection Pipeline"]
        TimeSeries --> ZScore["Historical & Rolling Z-Score<br/>(Threshold: 2.5σ)"]
        TimeSeries --> IF["Isolation Forest<br/>(Features: val, lag1, roll_mean, roll_std)"]
        TimeSeries --> Decomp["Seasonal Decompose<br/>(Additive Model Residuals)"]
        ZScore & IF & Decomp --> AnomalyClass["Severity Classifier<br/>(Low, Medium, High)"]
    end

    subgraph Hybrid_RAG ["4. Grounded Research Assistant (RAG)"]
        Query["User Research Question"] --> Intent["Intent Classification<br/>(Indicator & Period Filter)"]
        Intent --> DBQuery["Structured Query<br/>(Latest Observations & Forecasts)"]
        Intent --> Embedding["OpenAI / Ollama Embedding Model"]
        Embedding --> CosineRank["PostgreSQL JSONB Cosine Vector Scoring"]
        Chunking --> CosineRank
        DBQuery & CosineRank --> EvidencePack["Ranked Evidence Pack [S1, S2, ...]"]
        EvidencePack --> LLM["LLM Synthesis / Fallback Rule Briefing"]
        LLM --> CitationGuard["Citation Verification & Number Token Audit"]
        CitationGuard --> CitedAnswer["Cited Final Briefing"]
    end
```

The AI/ML subsystem does not rely on static pre-trained black-box checkpoints. Instead, it features an **adaptive, verifiable training and evaluation pipeline**:
1. **Dynamic Econometric Training:** Models are trained on-demand directly on persisted official time-series observations.
2. **Honest Validation:** Every forecast run executes out-of-sample walk-forward backtesting, explicitly persisting baseline error metrics in `forecast_metrics` alongside generated predictions.
3. **Multi-Algorithmic Anomaly Detection:** Multiple independent statistical and ML lenses evaluate incoming observations to flag structural disruptions without human bias.
4. **Citation and Grounding Guardrails:** The RAG system audits every generated sentence, verifying that every cited index `[Sn]` matches retrieved evidence and that all numeric tokens exist verbatim in the source context.

---

## 2.6 External APIs and Integrations

| Integration | Endpoint / Domain | Protocol | Authentication | Project Role |
|---|---|---|---|---|
| **MoSPI eSankhyiki MCP** | `https://mcp.mospi.gov.in/` | HTTP POST (SSE + JSON-RPC 2.0) | None required | Authoritative primary source for National Accounts (GDP/GVA), CPI, WPI, and IIP. |
| **Open Exchange Rates** | `https://open.er-api.com/v6/latest/USD` | HTTPS GET (JSON) | Free / Open tier | Live currency exchange rates (USD/INR) for macroeconomic context in research chat. |
| **wttr.in Weather API** | `https://wttr.in/{city}?format=j1` | HTTPS GET (JSON) | None | Live weather conditions for agricultural and monsoon impact context. |
| **Google News RSS** | `https://news.google.com/rss/search?q=...` | HTTPS GET (XML/RSS) | None | Current affairs and economic developments with prompt-injection sanitization. |
| **Local Ollama** | `http://localhost:11434` | HTTP POST (REST) | None | Local open-source LLM inference (`qwen2.5:7b`) for grounded research chat. |
| **OpenAI API** | `https://api.openai.com/v1` | HTTPS POST (REST) | API Key (`Bearer`) | Cloud alternative for text embeddings (`text-embedding-3-small`) and chat. |

---

## 2.7 Component Communication Protocols

1. **Browser to Next.js API Routes:**
   - Standard HTTP GET/POST via `fetch`.
   - Headers: `Content-Type: application/json`.
   - Security: Same-origin cookie `arthasense_research_session` (HttpOnly, SameSite=Strict).
2. **Next.js Server to MoSPI MCP Server:**
   - Model Context Protocol (MCP) version `2025-03-26` over Server-Sent Events (SSE) and JSON-RPC 2.0.
   - Multi-step session handshake: `initialize` $\rightarrow$ `1_know_about_mospi_api` $\rightarrow$ `2_get_indicators` $\rightarrow$ `3_get_metadata` $\rightarrow$ `4_get_data`.
   - Transport timeout: 30 seconds (`AbortSignal.timeout(30_000)`).
3. **Next.js Server to Python Intelligence Service:**
   - RESTful JSON over HTTP (Port 3000 to Port 8000).
   - Authentication: Server-to-server HTTP Header `Authorization: Bearer <INTELLIGENCE_API_TOKEN>`.
   - Session forwarding: Header `X-Research-Owner: <UUID>`.
   - Document Ingestion: Header `X-Research-Ingest-Token: <SECRET>`.
4. **Python Intelligence Service to PostgreSQL Database:**
   - Native TCP connection via `psycopg` (Port 55432 / 5432).
   - Connection Pooling with configurable connection timeout (`DATABASE_CONNECT_TIMEOUT_SECONDS=5`).
   - Binary wire protocol with native JSONB serialization/deserialization.
