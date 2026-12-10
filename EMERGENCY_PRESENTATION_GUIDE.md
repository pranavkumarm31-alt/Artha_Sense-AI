# EMERGENCY PRESENTATION GUIDE: ARTHASENSE AI
**An Accurate, End-to-End Technical Explanation for Project Defense and Viva Examination**

---

## EXECUTIVE SUMMARY & QUICK DEFENSE CARD

| Dimension | Ground Truth Project Fact |
| :--- | :--- |
| **Project Name** | **ArthaSense AI** (Macroeconomic Intelligence & Decision Support Platform for India) |
| **Primary Data Source** | **Ministry of Statistics and Programme Implementation (MoSPI)** via the official **Model Context Protocol (MCP)** server (`https://mcp.mospi.gov.in/`). |
| **Core National Indicators** | 1. **GDP / GVA** (Quarterly, Constant 2011-12 prices)<br>2. **CPI Inflation** (Monthly, Base 2024, evaluated against RBI 4% ± 2% band)<br>3. **WPI Inflation** (Monthly, Base 2022-23/Official Groups, YoY calculation)<br>4. **IIP Output** (Monthly, Base 2011-12, Mining/Manufacturing/Electricity) |
| **Primary Architecture** | **Decoupled Two-Tier Architecture**:<br>• **Tier 1 (Core Dashboard)**: Next.js 15 (App Router, Turbopack, React 19, TypeScript), In-memory 6h cache. Zero database needed.<br>• **Tier 2 (Intelligence Service)**: Python 3.11 (FastAPI, Uvicorn, psycopg3) + PostgreSQL 18. |
| **AI / ML Forecasters** | Six models: `naive`, `seasonal_naive`, `arima` (1,1,0), `sarima` (1,1,0)x(1,0,0,s), `random_forest` (300 trees), `xgboost` (150 trees). Evaluated via rolling-origin walk-forward validation (MAE, RMSE, sMAPE, Directional Accuracy). |
| **Model Training Reality** | **No static offline weights (.pkl/.h5) stored in repo.** Models are **trained dynamically on-demand** directly on verified official time-series data with strict out-of-sample backtesting. |
| **Anomaly Detection** | 4 algorithms: Historical Z-Score, Rolling Z-Score, Scikit-Learn Isolation Forest, Seasonal Residual Decomposition (Additive model). Triaged into Low, Medium, High severity. |
| **Decision Support** | Policy shock simulator using empirical Ordinary Least Squares (OLS) elasticity transmission matrix ($\beta = \text{Cov}(X,Y)/\text{Var}(X)$). Output flagged with `is_hypothetical: true`. |
| **State Intelligence** | Disaggregated GSDP for 5 powerhouse states (MH, GJ, KA, TN, UP) with Theil-Sen robust slope forecasting and interactive Survey of India SVG vector mapping (`d3-geo`). |
| **AI Research Assistant** | Grounded Retrieval-Augmented Generation (RAG) with sentence-level citations (`[S1]`, `[S2]`), cryptographic SHA-256 PDF ingestion, JSONB vector cosine ranking, numeric token validation, and a deterministic briefing fallback. |

---

## 1. PROJECT OVERVIEW

### 1.1 What Exactly Does ArthaSense AI Do?
**ArthaSense AI** is an institutional-grade, full-stack economic intelligence and decision-support platform designed specifically for the Indian macroeconomic landscape. 

At its core, ArthaSense AI automatically connects to the Government of India's official statistical servers, retrieves verified macroeconomic indicators, caches and normalizes them, and runs advanced statistical, econometric, and machine learning models on top of this verified data. 

Rather than presenting raw, dry numbers or static tables, ArthaSense AI provides:
1. **Live Macroeconomic Tracking:** Real-time visualization of India's Gross Domestic Product (GDP), Gross Value Added (GVA), Consumer Price Index (CPI) retail inflation, Wholesale Price Index (WPI) inflation, and Index of Industrial Production (IIP).
2. **Deterministic Monetary Policy Evaluation:** Continuous benchmarking of retail inflation against the Reserve Bank of India's (RBI) statutory Flexible Inflation Targeting band of **4.0% ± 2.0%** (2% to 6%).
3. **Multi-Model Econometric & ML Forecasting:** 1 to 12-month forward predictive projections across six distinct algorithms with chronological backtesting error scorecards.
4. **Statistical Anomaly Detection:** Automated detection and severity classification of macroeconomic shocks (such as supply disruptions or commodity price spikes) without human subjectivity.
5. **Policy Shock Simulation:** An interactive decision-support workbench where analysts can test hypothetical macroeconomic shocks (e.g., *"+100 bps repo rate hike"* or *"+1.5% GDP acceleration"*) and observe empirical transmission effects across other indicators.
6. **Sub-National (State-Level) Intelligence:** Granular Gross State Domestic Product (GSDP) tracking and robust trend forecasting for India's largest state economies (Maharashtra, Gujarat, Karnataka, Tamil Nadu, Uttar Pradesh).
7. **Grounded AI Economic Research Assistant:** A conversational assistant that answers complex macroeconomic queries with sentence-level citations (`[S1]`, `[S2]`) grounded in official database observations and versioned government policy reports, rejecting hallucinations at the protocol level.

---

### 1.2 What Problem Does It Solve?
India is among the fastest-growing major economies globally, yet individuals analyzing its economy face severe practical challenges:

1. **Severe Data Fragmentation:** Official statistics are scattered across multiple disparate ministries and agencies—the Ministry of Statistics and Programme Implementation (MoSPI), the Office of the Economic Adviser (DPIIT), and the Reserve Bank of India (RBI). Historically, data was released in static press PDFs, HTML tables, and Excel sheets without unified programmatic APIs.
2. **Frequency and Calendar Mismatches:** Indian macroeconomic series do not share identical time formats:
   - **GDP/GVA** is published **Quarterly** following the Indian Financial Year (April to March: Q1 = Apr–Jun, Q2 = Jul–Sep, Q3 = Oct–Dec, Q4 = Jan–Mar).
   - **CPI, WPI, and IIP** are published **Monthly** following standard calendar months.
   - Naive systems often improperly align or interpolate these series, introducing mathematical errors.
3. **Black-Box AI Hallucinations:** When asked about Indian macroeconomic data, generic commercial Large Language Models (ChatGPT, Claude, etc.) regularly hallucinate statistics, mix up base years (confusing the older 2012 CPI series with the revised 2024 series), or cite fabricated numbers. High-stakes financial and policy decisions cannot tolerate ungrounded text.
4. **Lack of Automated Econometric Validation:** Raw indicator numbers lack contextual interpretation. A non-economist cannot immediately assess whether a 7.2% GDP growth figure or a 5.4% inflation rate represents an anomalous departure from historical trends, or how an oil price spike transmits from wholesale energy into retail food baskets.
5. **Absence of State-Level Disaggregation:** Macroeconomic discussions typically treat India as a single homogeneous unit, ignoring that state economies like Maharashtra ($>\$400\text{B}$) or Tamil Nadu have divergent industrial structures and distinct growth trajectories.

---

### 1.3 Who Are Its Target Users?
1. **Economic Policy Analysts & Government Advisors:** To track national and sub-national economic health, verify inflation alignment with statutory RBI targets, and stress-test policy rate adjustments.
2. **Financial Analysts, Fund Managers & Equity Researchers:** To evaluate sectoral macro trends (mining, manufacturing, electricity), forecast inflationary pressures, and anticipate corporate margin headwinds.
3. **Corporate Strategy Executives:** To stress-test annual business plans against interest rate and inflation scenarios, and plan state-level capital expenditures.
4. **Academic Economists & University Researchers:** To access verified historical time series, inspect out-of-sample forecast accuracy metrics, review statistical anomaly logs, and query official reports with exact citation provenance.
5. **Journalists & Students of Public Policy:** To explore India's macroeconomic data through an accessible, institutional-grade visual interface with clear explanatory tooltips and zero black-box bias.

---

### 1.4 What Are Its Major Features?
- **Official MoSPI MCP Client:** Connects directly to `mcp.mospi.gov.in` over Server-Sent Events (SSE) and JSON-RPC 2.0.
- **Server-Side In-Memory Cache:** 6-hour default Time-To-Live (TTL) cache with transparent data freshness indicators (`LIVE`, `UPDATING`, `STALE`, `OFFLINE`).
- **Interactive Recharts Visualizations:** Time-series charts with hover tooltips, zoom states, and time presets (`1Y`, `3Y`, `All`).
- **Dynamic Econometric Forecaster:** 6 models (`naive`, `seasonal_naive`, `arima`, `sarima`, `random_forest`, `xgboost`) with rolling-origin walk-forward cross-validation.
- **Unsupervised Anomaly Detector:** Historical Z-score, Rolling Z-score, Scikit-Learn Isolation Forest, and Seasonal Decomposition with low/medium/high severity triage.
- **Empirical Policy Shock Simulator:** Estimates an Ordinary Least Squares (OLS) elasticity matrix to project the impact of hypothetical policy shocks across indicators.
- **Interactive State Map:** Survey of India official boundary vector map rendered using `d3-geo` and `topojson-client`, featuring Theil-Sen median-slope forecasting for major state economies.
- **Grounded AI Research Assistant:** Hybrid retrieval combining structured PostgreSQL observations with vectorized PDF report chunks, enforcing sentence-level citation chips and numeric token validation.
- **Zero-Flash Theme Architecture:** Dark/light surface system with a blocking header script that eliminates flash of unstyled content (FOUC).

---

## 2. TECHNOLOGY STACK

Every programming language, framework, library, and development tool in the ArthaSense AI repository has been verified directly from `package.json`, `python-service/requirements.txt`, and source import statements:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          ARTHASENSE AI TECH STACK                       │
├────────────────────────────────┬───────────────────────────────────────┤
│ Frontend Framework             │ Next.js 15.1.0 (App Router, Turbopack)│
│ Core UI Library                │ React 19.0.0                          │
│ Type Safety                    │ TypeScript 5.7.2                      │
│ Styling & Design Tokens        │ Tailwind CSS 3.4.16                   │
│ Micro-Interactions & Motion    │ Framer Motion 12.33.0                 │
│ Time-Series Data Charting      │ Recharts 2.15.0                       │
│ Accessible UI Primitives       │ Radix UI Primitives (@radix-ui/*)     │
│ Geographic SVG Projections     │ D3-Geo 3.1.2 & TopoJSON-Client 3.1.0  │
│ Markdown Rendering             │ React-Markdown 10.1.0 & Remark-GFM 4.0│
│ Toast Notifications            │ Sonner 2.0.8                          │
│ Icons                          │ Lucide-React 1.77.0                   │
├────────────────────────────────┼───────────────────────────────────────┤
│ Backend Service Framework      │ FastAPI 0.110+ (Python 3.11)          │
│ ASGI Web Server                │ Uvicorn 0.27+ [standard]              │
│ Schema & Contract Validation   │ Pydantic 2.6+                         │
│ HTTP Client (Outbound)         │ HTTPX 0.27+                           │
│ Database Management System     │ PostgreSQL 18 (Docker / Bare Metal)   │
│ Database Driver & Pooling      │ psycopg 3.1+ (Native binary C-driver) │
├────────────────────────────────┼───────────────────────────────────────┤
│ Econometric Modeling           │ Statsmodels 0.14+ (ARIMA, SARIMA)     │
│ Machine Learning Regressors    │ Scikit-Learn 1.4+ (RF, IsolationForest│
│ Gradient Boosted Regressors    │ XGBoost 2.0+ (XGBRegressor)           │
│ Scientific Array Computing     │ NumPy 1.26+ & Pandas 2.2+             │
│ Document Text Extraction       │ PyPDF 4.0+                            │
├────────────────────────────────┼───────────────────────────────────────┤
│ Upstream Data Protocol         │ Model Context Protocol (MCP)          │
│ Package Managers               │ Bun 1.0+ / Node.js 20+ (Frontend)     │
│                                │ pip / venv (Python Backend)           │
│ Linter & Code Formatter        │ Biome 1.9.4 (Rust-based)              │
│ Automated Testing Suite        │ Pytest 9.2+ (84 passing tests)        │
│ Containerization               │ Docker Desktop / Docker Engine        │
└────────────────────────────────┴───────────────────────────────────────┘
```

---

## 3. SYSTEM ARCHITECTURE

ArthaSense AI is built as a **decoupled, dual-tier architecture**. 

### 3.1 Architecture Diagram

```
                              [ End-User Web Browser ]
                                         │
                                         ▼ (HTTP / Port 3000)
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ NEXT.JS 15 APPLICATION SERVER (PORT 3000)                                              │
│                                                                                        │
│  ┌────────────────────────┐   ┌───────────────────────────┐   ┌─────────────────────┐  │
│  │ React 19 App Router UI │◄──┤ IndicatorDataProvider.tsx │◄──┤ In-Memory Cache     │  │
│  │ (Tailwind, Recharts)   │   │ (Local Storage Hydration) │   │ (mcp-cache.ts - 6h) │  │
│  └────────────────────────┘   └─────────────┬─────────────┘   └──────────┬──────────┘  │
│                                             │                            │             │
│                                             ▼                            ▼             │
│                                  [ Route Handlers: /api/* ] ────► [ MCP Client ]       │
│                                  (gdp, cpi, wpi, iip, summary)    (mcp-client.ts)      │
└─────────────────────────────────────────────┬────────────────────────────┬─────────────┘
                                              │ (Internal Bearer Auth)     │ (SSE / RPC)
                                              ▼                            ▼
                      ┌────────────────────────────────┐    ┌───────────────────────────┐
                      │ PYTHON FASTAPI BACKEND (:8000) │    │ Upstream MoSPI MCP Server │
                      │ (app/main.py - Python 3.11)    │    │ (https://mcp.mospi.gov.in)│
                      └───────────────┬────────────────┘    └───────────────────────────┘
                                      │
              ┌───────────────────────┼────────────────────────┐
              ▼                       ▼                        ▼
    ┌───────────────────┐   ┌───────────────────┐    ┌────────────────────┐
    │ Econometric & ML  │   │ Anomaly Detection │    │ Grounded RAG &     │
    │ Forecasting       │   │ Engine            │    │ Decision Engine    │
    │ (forecasting.py)  │   │ (anomaly_detect)  │    │ (research/decision)│
    └─────────┬─────────┘   └─────────┬─────────┘    └──────────┬─────────┘
              │                       │                         │
              └───────────────────────┼─────────────────────────┘
                                      ▼ (psycopg3 Native Driver / DictRow)
                      ┌────────────────────────────────┐
                      │ POSTGRESQL 18 DATABASE (:55432)│
                      │ (economic_observations, models,│
                      │ forecasts, anomalies, research)│
                      └────────────────────────────────┘
```

---

### 3.2 Tier-by-Tier Explanation

#### 1. Tier 1: Standalone Core Dashboard (Next.js 15 Server Tier)
- **Primary Role:** Serves the user interface, renders interactive charts, and connects directly to MoSPI's official MCP server.
- **Self-Sufficiency:** **Can run completely without Python or PostgreSQL.** If a user runs only `bun run dev`, the entire national overview dashboard, GDP, CPI, WPI, and IIP analytics pages work seamlessly.
- **Server-Side Protocol Client:** Implemented in `src/lib/mcp-client.ts`. The browser **never** contacts MoSPI directly. The Next.js Node.js server establishes the SSE session, executes JSON-RPC 2.0 tool calls, and extracts observations.
- **In-Memory Caching:** Implemented in `src/lib/mcp-cache.ts`. Upstream responses are cached in process memory for 6 hours (`MOSPI_CACHE_TTL_MS = 21600000`). If MoSPI experiences temporary downtime, the cache returns the last successful observations marked as `STALE`.

#### 2. Tier 2: Intelligence & Decision Support Platform (Python FastAPI Tier)
- **Primary Role:** Provides time-series archival, statistical anomaly detection, dynamic econometric forecasting, policy shock simulations, state-level analysis, and grounded RAG research.
- **Entry Point:** `python-service/app/main.py`. Runs on port 8000 via Uvicorn.
- **Security Boundary:** All endpoints (except `/health`) require an HTTP header `Authorization: Bearer <INTELLIGENCE_API_TOKEN>`. The Next.js BFF server attaches this token server-side, preventing credentials from leaking to browser network inspectors.

#### 3. Database Architecture (PostgreSQL 18 Tier)
- **Primary Role:** Stores historical observations, model training runs, out-of-sample evaluation metrics, forward projections, anomaly detections, and vector embeddings for documents.
- **Native psycopg3 Driver:** Does **not** use SQLAlchemy. Employs `psycopg[binary]>=3.1` with native parameterized queries and `dict_row` factories.
- **Dual-Port Auto-Failover:** Built into `python-service/app/database.py`. If Docker runs on port `55432` (to avoid local conflicts) or default port `5432`, the driver automatically tries the fallback port before raising an exception.

#### 4. AI & Grounding Architecture
- **In-Memory Vector Search:** Document chunk embeddings are stored as native PostgreSQL `JSONB` arrays. The retrieval service computes dot-product cosine similarity in Python memory, eliminating external C-extension dependencies like `pgvector`.
- **Numeric Verification Guard:** Implemented in `python-service/app/research_assistant.py` (`_numeric_values()`). Every number generated by the LLM is audited against the retrieved source evidence context; if an ungrounded number is detected, the response is rejected with HTTP 502.

---

## 4. FRONTEND ANALYSIS

The frontend is implemented under `src/app/` and `src/components/` using Next.js 15 App Router and React 19 Client Components.

### 4.1 Routing Structure

| Route | File Path | Description |
| :--- | :--- | :--- |
| `/` | `src/app/page.tsx` | **Executive Macro Dashboard**: KPI cards, deterministic RBI policy pulse, multi-indicator charts. |
| `/indicators/gdp` | `src/app/indicators/[indicator]/page.tsx` | **GDP & GVA Analytics**: Real growth, sectoral GVA (Agriculture, Industry, Services), constant vs current prices. |
| `/indicators/cpi` | `src/app/indicators/[indicator]/page.tsx` | **CPI Inflation Tracker**: Headline inflation, RBI 4% ± 2% reference lines, group breakdowns (Food, Fuel, Housing, Clothing). |
| `/indicators/wpi` | `src/app/indicators/[indicator]/page.tsx` | **WPI Inflation Tracker**: Wholesale price index across Primary Articles, Fuel & Power, and Manufactured Products. |
| `/indicators/iip` | `src/app/indicators/[indicator]/page.tsx` | **Industrial Production**: Physical output indices across Mining, Manufacturing, and Electricity. |
| `/analysis` | `src/app/analysis/page.tsx` | **Economic Trend Analysis**: Moving averages (3/6/12), rolling volatility, and fiscal-quarter Pearson correlation. |
| `/forecasting` | `src/app/forecasting/page.tsx` | **Forecasting Suite**: Multi-model projections (Naive to XGBoost), backtest scorecards, and multi-horizon predictions. |
| `/anomalies` | `src/app/anomalies/page.tsx` | **Anomaly Detection**: Timeline scatter visualizer, severity counters, and plain-language explanation drawer. |
| `/states` | `src/app/states/page.tsx` | **State Economic Intelligence**: Survey of India SVG map (`d3-geo`), GSDP comparison, and Theil-Sen robust forecasting. |
| `/simulator` | `src/app/simulator/page.tsx` | **Macroeconomic Impact Simulator**: Parameter shock sliders, empirical OLS transmission matrix, and scenario saving. |
| `/risk` | `src/app/risk/page.tsx` | **Sectoral Risk Intelligence**: Vulnerability ratings across 6 key economic sectors. |
| `/insights` | `src/app/insights/page.tsx` | **AI Decision Insights**: Deterministic cross-indicator briefings with evidence tags. |
| `/research` | `src/app/research/page.tsx` | **Grounded AI Research Assistant**: Interactive chat interface with sentence-level citation chips and evidence drawer. |
| `/settings` | `src/app/settings/page.tsx` | **User Preferences**: Theme selection, auto-refresh intervals, display density, and reduced-motion toggle. |

---

### 4.2 State Management Architecture
ArthaSense AI avoids cumbersome global state libraries like Redux or Zustand, relying instead on clean, native React patterns:

1. **`IndicatorDataProvider` (`src/components/providers/indicator-data-provider.tsx`):**
   - **Hydration:** On component mount, it reads cached observations from `localStorage.getItem("artha-sense-mospi-dashboard-v3")`. This provides instant visual rendering with zero blank loading screens.
   - **Background Synchronization:** Simultaneously fires parallel `fetch` calls across `/api/gdp`, `/api/cpi`, `/api/wpi`, `/api/iip`, and `/api/summary`.
   - **Auto-Refresh Interval:** Sets up an interval timer (default: 6 hours) that automatically re-fetches data in the background.
2. **`SettingsProvider` (`src/components/providers/settings-provider.tsx`):**
   - Manages client-side preferences (theme, display density: comfortable vs. compact, auto-refresh frequency) synchronized with browser `localStorage`.
3. **Localized Interactive State:**
   - Sliders in the Simulator, model selection in the Forecasting suite, and chat message arrays in the Research Assistant are isolated within local `useState` hooks to prevent unnecessary re-rendering of sibling components.

---

### 4.3 Key UI Components

- **`src/components/layout/app-shell.tsx`:** Master responsive shell managing sidebar collapse states and top bar actions.
- **`src/components/layout/sidebar.tsx`:** Navigation sidebar categorized into Overview, Indicators, Analytics, Decision Support, and System.
- **`src/components/layout/top-bar.tsx`:** Displays real-time dataset freshness badges (`LIVE`, `STALE`), backend connectivity status, manual refresh trigger, and theme toggle.
- **`src/components/summary-cards.tsx`:** Renders the 4 primary macroeconomic KPI cards with value, period, YoY change, sparkline, and polarity indicators.
- **`src/components/data/india-state-map.tsx`:** Custom SVG map of India powered by `d3-geo` path generators. Accurately highlights covered states (MH, GJ, KA, TN, UP) while rendering unselected states in neutral tones.
- **`src/components/research-assistant.tsx`:** Markdown-rendered conversational interface supporting interactive `[S1]`, `[S2]` citation badges that open an evidence drawer.

---

## 5. BACKEND ANALYSIS

### 5.1 Next.js Backend-For-Frontend (BFF) Layer

The Next.js server acts as an intermediary (BFF) between the browser, MoSPI, and the Python service:

#### Key API Routes (`src/app/api/`)
1. **`/api/gdp` (`src/app/api/gdp/route.ts`):** Calls `fetchGDPData()`. Queries MoSPI National Accounts Statistics (NAS) for Real GDP Growth (indicator 22), GVA Growth (indicator 21), and Nominal GDP (indicator 5).
2. **`/api/cpi` (`src/app/api/cpi/route.ts`):** Calls `fetchCPIData()`. Queries MoSPI Price Statistics Division (PSD) for the revised 2024 series combined general CPI and subgroup indices.
3. **`/api/wpi` (`src/app/api/wpi/route.ts`):** Calls `fetchWPIData()`. Queries wholesale price indices for All Commodities, Primary Articles, Fuel & Power, and Manufactured Products, computing YoY inflation against the prior year's same month.
4. **`/api/iip` (`src/app/api/iip/route.ts`):** Calls `fetchIIPData()`. Queries industrial production indices for Mining, Manufacturing, and Electricity.
5. **`/api/summary` (`src/app/api/summary/route.ts`):** Calls `buildSummaryStats()` in `src/lib/summary-stats.ts`. Synthesizes the latest available metrics, computes momentum, and evaluates the inflation status.
6. **`/api/intelligence/ingest` (`src/app/api/intelligence/ingest/route.ts`):** Secure endpoint protected by constant-time bearer token validation (`crypto.timingSafeEqual`). Fetches fresh MoSPI data with cache bypass and pushes it to Python's `/v1/ingest`.
7. **Proxy Gateways (`/api/forecasts`, `/api/anomalies`, `/api/decisions/*`, `/api/research/*`):** These routes intercept frontend requests, attach the internal `INTELLIGENCE_API_TOKEN` server-side, map the user's `arthasense_research_session` cookie to `X-Research-Owner`, and forward the request to FastAPI.

#### Upstream MoSPI Protocol Client (`src/lib/mcp-client.ts`)
MoSPI's eSankhyiki server requires a strict 4-step tool invocation pipeline over Server-Sent Events (SSE) and JSON-RPC 2.0:
1. `initSession()`: Establishes session handshake with protocol version `2025-03-26` and captures `mcp-session-id`.
2. `1_know_about_mospi_api`: Discovers catalog schemas.
3. `2_get_indicators`: Discovers indicators for the selected dataset.
4. `3_get_metadata`: Resolves valid time periods and filter codes.
5. `4_get_data`: Fetches the actual raw data rows using exact filter codes from step 3.

---

### 5.2 Python FastAPI Intelligence Backend

Located in `python-service/app/main.py`, providing high-performance analytical endpoints:

#### Authentication Dependencies (`app/main.py`)
- **`require_service_token(authorization)`:** Validates incoming `Authorization: Bearer <TOKEN>` using constant-time comparison (`hmac.compare_digest`) against `INTELLIGENCE_API_TOKEN`.
- **`require_research_owner(owner)`:** Validates that the `X-Research-Owner` header is a valid UUID, ensuring conversation privacy.
- **`require_document_ingest_token(ingestion_token)`:** Checks the `X-Research-Ingest-Token` header against `RESEARCH_INGEST_TOKEN` before allowing document uploads.

#### Python Service Endpoints (`app/main.py`)

| Endpoint | Method | Service Module | Function |
| :--- | :--- | :--- | :--- |
| `/health` | `GET` | `app/main.py` | Health check verifying database and token configuration. |
| `/v1/ingest` | `POST` | `app/database.py` | Idempotently upserts MoSPI observations into PostgreSQL. |
| `/v1/history/{metric_code}` | `GET` | `app/database.py` | Returns historical observation series for a given indicator. |
| `/v1/forecasts/generate` | `POST` | `app/forecasting.py` | Trains chosen model, runs walk-forward backtest, returns forecasts and metrics. |
| `/v1/forecasts/{indicator}/compare` | `GET` | `app/database.py` | Compares out-of-sample error metrics across all 6 models. |
| `/v1/analysis/trends/{indicator}` | `GET` | `app/trend_analysis.py` | Computes 3/6/12 moving averages and classifies trend direction. |
| `/v1/analysis/correlations` | `GET` | `app/correlation_analysis.py` | Computes Pearson correlation with fiscal-quarter alignment. |
| `/v1/anomalies/detect` | `POST` | `app/anomaly_detection.py` | Runs Z-score, Isolation Forest, and Seasonal Residual anomaly routines. |
| `/v1/scenarios/simulate` | `POST` | `app/decision_support.py` | Computes empirical OLS transmission matrix and applies policy shocks. |
| `/v1/states` | `GET` | `app/state_data.py` | Lists verified GSDP data for covered powerhouse states. |
| `/v1/states/{code}/forecast` | `POST` | `app/state_forecasting.py` | Executes Theil-Sen robust slope forecasting for state GSDP. |
| `/v1/research/chat` | `POST` | `app/research_assistant.py` | RAG query pipeline with hybrid retrieval, citation chips, and token guards. |
| `/v1/research/documents/ingest` | `POST` | `app/document_ingestion.py` | Validates official domains, extracts text with `pypdf`, chunks, and embeds. |

---

## 6. DATABASE ARCHITECTURE

The persistent storage layer uses **PostgreSQL 18** managed via native `psycopg3` scripts. 

### 6.1 Database Migration History (`python-service/app/migrations/`)
Database versioning is managed by a custom migration runner (`python-service/app/migrate.py`) that reads raw SQL migration files in numerical order and records them in the `schema_migrations` table:

1. **`001_initial_schema.sql`:** Core data architecture (`data_sources`, `economic_indicators`, `economic_observations`, `data_ingestion_logs`, `model_registry`, `model_training_runs`, `forecast_metrics`, `forecasts`).
2. **`002_forecast_integrity.sql`:** Added `model_name` to `forecasts`, check constraints on bounds (`lower_bound <= upper_bound`), unique constraint `(indicator_id, model_name, observation_period)`.
3. **`003_analysis_results.sql`:** Analytical tables (`trend_analysis_results`, `growth_series`, `volatility_series`, `correlation_results`, `economic_insights`).
4. **`004_anomaly_detection.sql`:** Anomaly management (`anomaly_detection_runs`, `anomaly_detections`).
5. **`005_research_assistant.sql`:** RAG infrastructure (`research_documents`, `research_document_chunks`, `research_conversations`, `research_messages`).
6. **`006_decision_support.sql`:** Policy simulation (`economic_scenarios`, `scenario_comparisons`).
7. **`007_state_economic_data.sql`:** Sub-national series (`state_economic_observations`, `state_forecasts`).
8. **`008_state_observation_refinements.sql`:** Added `observation_type` to state observations and `interval_type` to state forecasts.

---

### 6.2 Key Tables and Column Structures

#### 1. `economic_observations` (Core Time-Series Storage)
- `id` (BIGSERIAL, PRIMARY KEY)
- `indicator_id` (BIGINT, FOREIGN KEY $\rightarrow$ `economic_indicators.id`)
- `observation_period` (TEXT, NOT NULL, e.g., `'Q2 FY 2025-26'`, `'Oct 2026'`)
- `observation_start` (DATE, NOT NULL, first calendar day of the observation)
- `fiscal_year` (TEXT, e.g., `'2025-26'`)
- `quarter` (TEXT, CHECK `quarter IN ('Q1', 'Q2', 'Q3', 'Q4')`)
- `month` (SMALLINT, CHECK `month BETWEEN 1 AND 12`)
- `value` (NUMERIC, NOT NULL, the actual measurement)
- `value_type` (TEXT, CHECK `value_type IN ('official', 'calculated', 'forecast', 'scenario')`)
- `source_id` (BIGINT, FOREIGN KEY $\rightarrow$ `data_sources.id`)
- `source_status` (TEXT, CHECK `source_status IN ('LIVE', 'STALE')`)
- `last_fetched_at` (TIMESTAMPTZ, NOT NULL, timestamp of MoSPI fetch)
- `publication_date` (DATE, official release date)
- **Composite Unique Constraint:** `UNIQUE (indicator_id, observation_period)` $\rightarrow$ guarantees completely idempotent upserts.

#### 2. `model_training_runs` & `forecast_metrics` (Out-of-Sample Scorecards)
- `model_training_runs`: `id` (PK), `model_id` (FK), `indicator_id` (FK), `observations_used`, `validation_method` (`'rolling_origin_walk_forward'`), `status`.
- `forecast_metrics`: `id` (PK), `training_run_id` (FK), `metric_name` (`'mae'`, `'rmse'`, `'smape'`, `'directional_accuracy'`), `metric_value` (NUMERIC), `test_observations` (INT).

#### 3. `forecasts` (Projected Observations)
- `id` (PK), `indicator_id` (FK), `model_name` (TEXT), `observation_period` (TEXT), `horizon` (INT $\ge 1$), `forecast_value` (NUMERIC), `lower_bound` (NUMERIC), `upper_bound` (NUMERIC).
- **Check Constraint:** `lower_bound <= upper_bound`.
- **Composite Unique Constraint:** `UNIQUE (indicator_id, model_name, observation_period)`.

#### 4. `anomaly_detections` (Statistical Outliers)
- `id` (PK), `run_id` (FK), `observation_id` (FK), `actual_value` (NUMERIC), `expected_value` (NUMERIC), `anomaly_score` (NUMERIC), `severity` (CHECK `IN ('low', 'medium', 'high')`), `detection_method` (TEXT), `explanation` (TEXT).

#### 5. `research_documents` & `research_document_chunks` (RAG Knowledge Base)
- `research_documents`: `id` (UUID, PK), `title` (TEXT), `source_url` (TEXT with regex constraint matching `.gov.in`, `.nic.in`, `rbi.org.in`), `content_sha256` (TEXT, 64-char hex), `file_bytes` (INT).
- `research_document_chunks`: `id` (PK), `document_id` (UUID, FK), `chunk_index` (INT), `content` (TEXT), `embedding` (JSONB).

#### 6. `economic_scenarios` (Policy Simulation Storage)
- `id` (UUID, PK), `owner_id` (UUID), `name` (TEXT), `scenario_type` (CHECK `IN ('optimistic', 'baseline', 'pessimistic', 'custom')`), `assumptions` (JSONB), `results` (JSONB).

---

## 7. AI / ML ARCHITECTURE & GROUND TRUTH

### 7.1 Ground Truth Audit: What Was Trained vs. What Was Not
To ensure complete academic honesty during your viva examination:

1. **NO Static Pre-Trained Deep Learning Weights:** The repository does not contain `.pkl`, `.onnx`, or `.pt` deep learning model weight files. 
2. **YES, Dynamic On-Demand Econometric & ML Training:** When the user or system triggers `POST /v1/forecasts/generate`, models (`ARIMA`, `SARIMA`, `RandomForestRegressor`, `XGBRegressor`) are **trained dynamically on-demand** directly on verified official observations stored in PostgreSQL.
3. **YES, Multi-Step Chronological Backtesting:** Every forecast run executes out-of-sample walk-forward cross-validation before persisting forward projections.
4. **YES, Mathematical Unsupervised Training:** Isolation Forest trees are fitted dynamically on lag and rolling volatility features during anomaly detection runs. The transmission matrix estimates dynamic OLS beta slopes from empirical covariance.
5. **YES, RAG Embedding & Verification Engine:** Document chunks are vectorized and ranked via dot-product cosine similarity over PostgreSQL JSONB, followed by strict numeric token verification.

---

### 7.2 The Six Forecasting Models (`python-service/app/forecasting.py`)

1. **Naive Benchmark (`naive_forecast`):**
   - Formulation: $\hat{y}_{T+h} = y_T$. Projects the latest historical observation forward. Serves as the baseline threshold; any advanced ML model that cannot beat Naive MAE is considered ineffective.
2. **Seasonal Naive (`seasonal_naive_forecast`):**
   - Formulation: $\hat{y}_{T+h} = y_{T+h - s \cdot \lceil h/s \rceil}$ where $s=4$ (quarterly GDP) or $s=12$ (monthly series). Accounts for repeating annual seasonality.
3. **ARIMA(1, 1, 0) with Drift (`arima_forecast`):**
   - Library: `statsmodels.tsa.arima.model.ARIMA`.
   - Formulation: $\Delta y_t = c + \phi_1 \Delta y_{t-1} + \epsilon_t$, where $\Delta y_t = y_t - y_{t-1}$. First-differencing ensures stationarity; computes 80% analytical confidence bounds: $\hat{y} \pm 1.28 \cdot \sigma_h$.
4. **SARIMA(1, 1, 0) $\times$ (1, 0, 0, $s$) (`sarima_forecast`):**
   - Library: `statsmodels.tsa.statespace.sarimax.SARIMAX`.
   - Formulation: $(1 - \phi_1 B)(1 - \Phi_1 B^s)(1 - B) y_t = c + \epsilon_t$. Requires at least 2 full seasonal cycles ($2 \times s$).
5. **Random Forest Regressor (`forest_forecast`):**
   - Library: `sklearn.ensemble.RandomForestRegressor(n_estimators=300, min_samples_leaf=2, random_state=42)`.
   - Feature Engineering: Autoregressive lag matrix $[y_{t-L} \dots y_{t-1}]$ ($L \le 12$). Multi-step projections use an autoregressive rolling buffer.
6. **XGBoost Regressor (`xgboost_forecast`):**
   - Library: `xgboost.XGBRegressor(n_estimators=150, max_depth=3, learning_rate=0.05, objective="reg:squarederror")`.
   - Sequentially trains gradient-boosted decision stumps to capture non-linear momentum while regularizing against overfitting.

---

### 7.3 Training & Validation Procedure (`walk_forward_validation()`)
To prevent data leakage and look-ahead bias, cross-validation strictly maintains chronological order:

```
Split 1: [ Historical Observations: t_1 ... t_k ] ──► Forecast t_{k+1} vs Actual y_{k+1}
Split 2: [ Historical Observations: t_1 ... t_{k+1} ] ──► Forecast t_{k+2} vs Actual y_{k+2}
...
Split N: [ Historical Observations: t_1 ... t_{T-1} ] ──► Forecast t_T vs Actual y_T
```

**Evaluation Metrics (`calculate_metrics()`):**
- **Mean Absolute Error (MAE):** $\frac{1}{N} \sum |y_i - \hat{y}_i|$
- **Root Mean Squared Error (RMSE):** $\sqrt{\frac{1}{N} \sum (y_i - \hat{y}_i)^2}$
- **Symmetric MAPE (sMAPE):** $\frac{100\%}{N} \sum \frac{|\hat{y}_i - y_i|}{(|y_i| + |\hat{y}_i|)/2}$ (bounds errors between 0% and 200%).
- **Directional Accuracy (%):** Percentage of times the model correctly predicted the sign of change: $\text{sign}(y_t - y_{t-1}) == \text{sign}(\hat{y}_t - y_{t-1})$.

---

### 7.4 Anomaly Detection Engine (`python-service/app/anomaly_detection.py`)
1. **Historical Z-Score:** $Z_t = (y_t - \mu) / \sigma$ evaluated against the entire prior historical baseline. Flags points where $|Z_t| \ge 2.5$.
2. **Rolling Z-Score:** Computes $\mu$ and $\sigma$ over a local window (4 quarters or 6 months). Adapts to shifting baseline levels.
3. **Scikit-Learn Isolation Forest:** Multi-feature tree isolation on 4D vectors: $[y_t, \; y_{t-1}, \; \mu_{\text{roll}}, \; \sigma_{\text{roll}}]$. Isolates anomalous spikes in fewer random partitions.
4. **Seasonal Residual Decomposition:** Decomposes series additively via `statsmodels`: $y_t = T_t + S_t + R_t$. Flags points where residual noise $|R_t| > 2.5 \cdot \sigma_R$.
5. **Severity Triage:** $|Z| \ge 3.75 \rightarrow \mathbf{High}$; $3.125 \le |Z| < 3.75 \rightarrow \mathbf{Medium}$; $2.5 \le |Z| < 3.125 \rightarrow \mathbf{Low}$.

---

### 7.5 AI Research Assistant & Grounded RAG (`app/research_assistant.py`)
- **Document Chunking:** 800 words per chunk with 100-word sliding overlap, recording SHA-256 file hashes.
- **Vector Retrieval:** 1536-dimensional embeddings (OpenAI `text-embedding-3-small` or local Ollama) stored as JSONB. Cosine similarity is computed in Python memory.
- **Evidence Packaging:** Combines structured database observations with top-ranked text chunks into an evidence bundle (`[S1]`, `[S2]`, etc.).
- **Deterministic Fallback Engine:** If external LLMs are offline, `synthesize_intelligent_grounded_answer()` executes a deterministic rule engine that parses indicator data (e.g., comparing IIP Mining, Manufacturing, Electricity) and outputs structured briefings with exact citation IDs.
- **Numeric Verification Guard:** Scans generated text with regex to ensure every numerical value exists verbatim in the cited context, rejecting ungrounded responses with HTTP 502 Bad Gateway.

---

## 8. FIVE COMPLETE WORKFLOWS

### Workflow 1: Initial Dashboard Loading & Real-Time Macro Pulse Evaluation
1. **User Action:** User navigates to `http://localhost:3000`.
2. **Frontend:** `DashboardOverviewPage` (`src/app/page.tsx`) mounts. `IndicatorDataProvider` immediately reads `localStorage.getItem("artha-sense-mospi-dashboard-v3")` for instant hydration.
3. **API Dispatch:** Browser triggers parallel requests: `GET /api/gdp`, `/api/cpi`, `/api/wpi`, `/api/iip`, `/api/summary`.
4. **Backend Fetching & Caching:** `src/app/api/cpi/route.ts` calls `fetchCPIData()`. `mcp-cache.ts` checks the in-memory cache:
   - *Cache Hit:* Returns cached `CPIDataPoint[]` with `status: "LIVE"`.
   - *Cache Miss:* `mcp-client.ts` executes the 4-step MCP handshake with `https://mcp.mospi.gov.in/` and caches the response for 6 hours.
5. **Macroeconomic Pulse Evaluation:** `src/app/page.tsx` inspects the latest CPI value. If $2.0\% \le \text{CPI} \le 6.0\%$, it renders the **Macroeconomic Pulse & Policy Stance** card with green styling, confirming inflation is anchored within the RBI statutory target band.

---

### Workflow 2: On-Demand Machine Learning Forecast Generation
1. **User Action:** On `/forecasting`, the user selects **CPI Inflation**, chooses **XGBoost Regressor**, sets horizon to **6 Months**, and clicks **"Generate Forecast"**.
2. **Frontend:** `ForecastDashboard` (`src/components/forecast-dashboard.tsx`) displays a loading shimmer. Dispatches `POST /api/forecasts`.
3. **Next.js Gateway:** Attaches `Authorization: Bearer <INTELLIGENCE_API_TOKEN>` and forwards request to FastAPI `/v1/forecasts/generate`.
4. **Python Engine:**
   - Authenticates request via `require_service_token()`.
   - Retrieves historical series via `database.get_history("cpi_inflation")`.
   - Executes `walk_forward_validation()` with one-step retraining, computing MAE, RMSE, sMAPE, and Directional Accuracy.
   - Fits `XGBRegressor(n_estimators=150, max_depth=3, learning_rate=0.05)` on multi-lag windows and forecasts 6 steps forward with empirical quantile intervals.
5. **Database Archival:** Persists run metadata to `model_training_runs`, backtest metrics to `forecast_metrics`, and projected points to `forecasts`.
6. **Frontend Update:** Recharts renders the historical series transitioning into a violet forecast curve (`#8B5CF6`) with shaded confidence interval bands and backtest scores.

---

### Workflow 3: Macroeconomic Policy Shock Simulation
1. **User Action:** On `/simulator`, the user drags the **RBI Policy Repo Rate** slider to `+100 bps (+1.0%)` and **Real GDP Change** to `+1.5%`, then clicks **"Simulate Impact"**.
2. **Frontend:** `SimulatorTab` (`src/components/decision-support/simulator-tab.tsx`) dispatches `POST /api/decisions/simulate`.
3. **Backend Execution:** FastAPI endpoint `/v1/scenarios/simulate` invokes `simulate_economic_impact()`.
4. **Mathematical Modeling:**
   - Computes baseline empirical elasticity slopes: $\beta = r_{XY} \cdot (\sigma_Y / \sigma_X)$.
   - Applies the shocks across the transmission matrix to estimate projected shifts for CPI, WPI, and IIP.
   - Tags every output object with `is_hypothetical: true` and appends methodological notes.
5. **Frontend Update:** Renders 4 impact cards displaying projected changes, directional vectors, and empirical elasticity ratings.

---

### Workflow 4: Grounded AI Economic Research Query
1. **User Action:** On `/research`, user enters: *"Compare industrial sector performance across Mining, Manufacturing, and Electricity"*.
2. **Frontend:** `ResearchAssistant` (`src/components/research-assistant.tsx`) renders user bubble and streaming placeholder. Dispatches `POST /api/research/chat`.
3. **Next.js Gateway:** Reads or generates the `arthasense_research_session` HttpOnly cookie and forwards it as `X-Research-Owner: <UUID>` to FastAPI `/v1/research/chat`.
4. **Python RAG Pipeline:**
   - `retrieve_evidence()` identifies indicator keywords and queries latest IIP observations and relevant document chunks via cosine similarity.
   - Bundles evidence items with citation tags (`[S1]`, `[S2]`).
   - If Ollama/OpenAI is offline, runs the deterministic synthesis engine `synthesize_intelligent_grounded_answer()`.
   - `_numeric_values()` audits all numerical tokens in the output against the evidence context.
   - Persists user and assistant messages into `research_messages`.
5. **Frontend Update:** Renders markdown text with interactive `[S1]` citation chips. Clicking a chip opens the slide-over Evidence Drawer displaying the exact official MoSPI document excerpt.

---

### Workflow 5: Official MoSPI Data Ingestion to PostgreSQL
1. **User Action:** An administrator or automated cron job triggers data archival via CLI:
   ```powershell
   curl.exe -X POST http://localhost:3000/api/intelligence/ingest -H "Authorization: Bearer $env:INTELLIGENCE_API_TOKEN"
   ```
2. **Next.js Verification:** `src/app/api/intelligence/ingest/route.ts` verifies the Bearer token using constant-time `crypto.timingSafeEqual()`.
3. **Upstream Ingestion:** Calls `fetchGDPData(true)`, `fetchCPIData(true)`, `fetchWPIData(true)`, and `fetchIIPData(true)` with cache bypass.
4. **Payload Normalization:** `buildIngestionPayload()` converts observations into strict schema formats.
5. **Database Upsert:** Dispatches payload to FastAPI `/v1/ingest`. `database.ingest()` executes parameterized SQL upserts (`ON CONFLICT (indicator_id, observation_period) DO UPDATE`) inside a database transaction, logging status to `data_ingestion_logs`.
6. **Response:** Returns JSON confirmation with the count of upserted observations (e.g., `{"status": "success", "observations_upserted": 142}`).

---

## 9. SECURITY ARCHITECTURE

ArthaSense AI enforces a multi-layered defense-in-depth model:

### 1. Authentication & Authorization Tiers
- **Public Core Tier:** Access to official MoSPI data, charts, and calculations requires zero login. Official government statistics are public information; omitting login forms democratizes access.
- **Session Privacy (`arthasense_research_session`):** The research assistant uses cryptographically random UUIDs stored in an **HttpOnly, SameSite=Strict, Secure** browser cookie. This prevents cross-site request forgery (CSRF) and cross-site scripting (XSS) session theft without tracking personally identifiable information (PII).
- **Service-to-Service Bearer Auth:** Communication between Next.js and FastAPI requires `INTELLIGENCE_API_TOKEN`. Tokens are verified using constant-time string comparisons (`crypto.timingSafeEqual` in Node.js, `hmac.compare_digest` in Python) to prevent timing side-channel attacks.
- **Administrative Ingestion Secret:** Ingesting official PDF/text documents (`/v1/research/documents/ingest`) requires a separate high-entropy secret (`RESEARCH_INGEST_TOKEN`) passed in `X-Research-Ingest-Token`.

### 2. Input Validation & Injection Defenses
- **SQL Injection Prevention:** Uses native `psycopg3` parameterized queries (`%s` placeholders). Raw string interpolation into SQL commands is prohibited.
- **Contract Enforcement via Pydantic v2:** Inbound JSON is validated against strict Pydantic models. Malformed payloads or out-of-bound numbers are rejected with HTTP 422.
- **Official Domain Whitelisting:** When uploading research documents, `app/document_ingestion.py` enforces regex domain verification:
  ```python
  re.compile(r"^https://[a-zA-Z0-9.-]+\.(gov\.in|nic\.in|rbi\.org\.in)(/.*)?$", re.IGNORECASE)
  ```
  Uploads claiming provenance from unverified external domains are rejected.
- **Prompt Injection Sanitization:** Web data feeds (news RSS, weather) pass through `sanitize_web_content()`, stripping HTML tags and redacting prompt injection tokens like `ignore previous instructions` or `<|im_start|>`.

### 3. Secrets Hygiene & Network Isolation
- All secrets (`INTELLIGENCE_API_TOKEN`, `DATABASE_URL`, `OPENAI_API_KEY`) reside in server-side `.env.local` and Python environment variables. **No secret uses the `NEXT_PUBLIC_*` prefix**, preventing client bundle leaks.
- In Docker deployments, PostgreSQL binds exclusively to `127.0.0.1:55432`, preventing external network access.

---

## 10. DEPLOYMENT & EXECUTION GUIDE

### 10.1 Two Deployment Modes

#### Mode 1: Core Dashboard (Zero-Database Mode)
- **Requirements:** Node.js 20+ or Bun 1.0+. Internet access to reach `mcp.mospi.gov.in`.
- **Command:**
  ```bash
  bun install
  bun run dev
  ```
- **Access:** `http://localhost:3000`. Fully functional national overview, indicators, charts, and summary statistics.

#### Mode 2: Full Intelligence Platform (With Python & PostgreSQL)
- **Requirements:** Docker Desktop (for PostgreSQL 18), Python 3.11, Bun/Node.js.

---

### 10.2 Step-by-Step Startup Commands

#### Step 1: Start PostgreSQL 18 Container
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

#### Step 2: Configure & Start Python Intelligence Service
From repository root in **Terminal 1**:

**Windows PowerShell:**
```powershell
py -3.11 -m venv python-service\.venv
python-service\.venv\Scripts\python.exe -m pip install -r python-service\requirements-dev.txt

$env:DATABASE_URL = "postgresql://arthasense:your-secure-password@127.0.0.1:55432/arthasense"
$env:INTELLIGENCE_API_TOKEN = (py -3.11 -c "import secrets; print(secrets.token_urlsafe(32))")
Write-Host "Set this in .env.local: INTELLIGENCE_API_TOKEN=$env:INTELLIGENCE_API_TOKEN"

Set-Location python-service
.\.venv\Scripts\python.exe -m app.migrate
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

**Linux / macOS:**
```bash
python3.11 -m venv python-service/.venv
python-service/.venv/bin/python -m pip install -r python-service/requirements-dev.txt

export DATABASE_URL="postgresql://arthasense:your-secure-password@127.0.0.1:55432/arthasense"
export INTELLIGENCE_API_TOKEN="$(python3.11 -c 'import secrets; print(secrets.token_urlsafe(32))')"
echo "Set this in .env.local: INTELLIGENCE_API_TOKEN=$INTELLIGENCE_API_TOKEN"

cd python-service
.venv/bin/python -m app.migrate
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
*Health check:* `http://127.0.0.1:8000/health`

#### Step 3: Configure & Start Next.js Frontend
In **Terminal 2** (project root), create `.env.local`:
```dotenv
INTELLIGENCE_API_TOKEN=paste-the-generated-token-here
INTELLIGENCE_SERVICE_URL=http://127.0.0.1:8000
```
Start frontend:
```bash
bun install
bun run dev
```
*Access application:* `http://localhost:3000`

#### Step 4: Archive Initial Observations
In **Terminal 3**, trigger the initial database ingestion:
```powershell
curl.exe -X POST http://localhost:3000/api/intelligence/ingest -H "Authorization: Bearer <INTELLIGENCE_API_TOKEN>"
```

---

## 11. IMPLEMENTATION STATUS AUDIT

To preserve academic honesty during evaluation, here is the verified implementation matrix:

| Feature / Subsystem | Implementation Status | Ground Truth Implementation Details |
| :--- | :--- | :--- |
| **MoSPI MCP Integration** | **Fully Implemented** | Full SSE and JSON-RPC 2.0 client (`mcp-client.ts`), 4-step tool orchestration (`1_know` to `4_get_data`), automatic retry. |
| **Server-Side In-Memory Cache** | **Fully Implemented** | 6-hour TTL cache (`mcp-cache.ts`) with graceful fallback to cached data marked as `STALE`. |
| **National GDP & GVA Tracking** | **Fully Implemented** | Real GDP growth, constant vs current prices, sectoral GVA breakdown (Agriculture, Industry, Services), YoY table. |
| **CPI Inflation & RBI Band** | **Fully Implemented** | Headline retail inflation evaluated deterministically against RBI 4.0% ± 2.0% statutory band, official vs calculated inflation detection, 2024 revised base year. |
| **WPI Wholesale Inflation** | **Fully Implemented** | Major group tracking (Primary, Fuel, Manufactured), same-month prior-year YoY calculations. |
| **IIP Industrial Production** | **Fully Implemented** | Volume tracking across Mining, Manufacturing, and Electricity with sectoral weights. |
| **Econometric & ML Forecasting** | **Fully Implemented** | 6 models (Naive, Seasonal Naive, ARIMA, SARIMA, Random Forest, XGBoost), rolling-origin validation with MAE, RMSE, sMAPE metrics, and confidence intervals. |
| **Statistical Anomaly Detection** | **Fully Implemented** | 4 algorithms (Historical Z-score, Rolling Z-score, Scikit-Learn Isolation Forest, Seasonal Residuals), severity scoring (`low`, `medium`, `high`). |
| **Trend & Correlation Engine** | **Fully Implemented** | 3/6/12 moving averages, rolling volatility, Pearson correlation with fiscal-quarter resampling. |
| **Policy Shock Simulator** | **Fully Implemented** | Parameter sliders, OLS beta transmission matrix, scenario persistence in PostgreSQL (`economic_scenarios`), sensitivity analysis. |
| **State GSDP Intelligence** | **Partially Implemented (Coverage Limited)** | Verified GSDP data and Theil-Sen robust forecasting implemented, but strictly limited to 5 powerhouse states (MH, GJ, KA, TN, UP). The other 23 states show neutral boundary rendering with explicit "state data unavailable" notifications. |
| **AI Research Assistant (RAG)** | **Fully Implemented** | Hybrid evidence retrieval, strict citation validation `[S1]`, number extraction audit, session isolation, and deterministic rule-based briefing fallback. |
| **Document Upload & Ingestion** | **Partially Implemented (Admin CLI Only)** | Text extraction (`pypdf`), SHA-256 deduplication, and `.gov.in`/`.nic.in`/RBI domain checks are fully functional via `POST /v1/research/documents/ingest`, but **there is no public web drag-and-drop UI** for uploads. |
| **User Authentication / Accounts** | **Planned / Deliberately Excluded** | No user registration or password system exists. Conversational state uses pseudonymous HttpOnly session cookies (`arthasense_research_session`). |
| **Optical Character Recognition (OCR)**| **Not Implemented / Non-Functional** | Uploaded PDFs must contain an extractable digital text layer. Scanned images or raster PDFs cannot be read (OCR engines like Tesseract are not integrated). |

---

## 12. VIVA PREPARATION: 40 QUESTIONS WITH DETAILED ANSWERS

### Core Architecture & System Concepts (Q1–Q10)

#### Q1: What is the Model Context Protocol (MCP) and how does ArthaSense AI use it?
- **Answer:** The Model Context Protocol (MCP) is an open standard that allows applications to expose data tools and context to clients over standardized transports. In ArthaSense AI, the Next.js server acts as an MCP client connecting to MoSPI's official server (`https://mcp.mospi.gov.in/`) using Server-Sent Events (SSE) and JSON-RPC 2.0 to fetch live GDP, CPI, WPI, and IIP datasets.

#### Q2: What is the mandatory 4-step sequence required by MoSPI's MCP server?
- **Answer:** 
  1. `1_know_about_mospi_api`: Handshake establishing catalog schemas.
  2. `2_get_indicators`: Discovers indicators for the chosen dataset.
  3. `3_get_metadata`: Resolves valid temporal periods and precise filter codes.
  4. `4_get_data`: Fetches observation rows using the exact metadata filter codes.

#### Q3: Why does ArthaSense AI use a dual-backend architecture (Next.js BFF + FastAPI)?
- **Answer:** Next.js provides server-side rendering, edge caching, and browser-facing route handlers. Python FastAPI is used because Python's scientific ecosystem (Statsmodels, Scikit-Learn, XGBoost, Pandas) is the industry standard for econometric forecasting, time-series anomaly detection, and array-based vector cosine ranking.

#### Q4: How does the application prevent overloading MoSPI's government servers?
- **Answer:** In `src/lib/mcp-cache.ts`, an in-memory cache stores successful responses for 6 hours (`MOSPI_CACHE_TTL_MS = 21600000`). Upstream network requests only execute on cache misses or expirations.

#### Q5: What happens if MoSPI's server experiences downtime while a user is browsing?
- **Answer:** The caching engine implements graceful degradation: if an upstream refresh fails but stale observations exist in memory, the system serves the cached data and marks the status as `STALE` with a freshness timestamp, preventing user-facing crashes.

#### Q6: Why did you choose native `psycopg3` over an ORM like SQLAlchemy?
- **Answer:** We used native `psycopg3` (`psycopg[binary]>=3.1`) to eliminate ORM abstraction overhead when handling large numeric time-series arrays, to leverage native PostgreSQL JSONB mapping for embeddings, and to maintain explicit, deterministic transaction control.

#### Q7: How does the platform resolve frequency mismatches between quarterly GDP and monthly CPI/WPI/IIP?
- **Answer:** In `date-utils.ts` and `correlation_analysis.py`, when calculating bivariate statistics (like Pearson correlation), monthly observations are resampled into April–March fiscal quarter averages (Q1=Apr–Jun, Q2=Jul–Sep, Q3=Oct–Dec, Q4=Jan–Mar) without interpolating or fabricating data.

#### Q8: What is the significance of the RBI's 4.0% ± 2.0% statutory band in the dashboard?
- **Answer:** Under the Reserve Bank of India's Flexible Inflation Targeting (FIT) framework, the statutory mandate is to maintain headline retail CPI inflation at 4.0% with a tolerance band of 2.0% to 6.0%. The dashboard deterministically benchmarks current CPI against this band to assess monetary policy stance.

#### Q9: What is the difference between constant prices and current prices in GDP?
- **Answer:** Constant-price GDP (Base 2011-12) adjusts for inflation to measure the actual physical volume of goods and services produced (Real GDP Growth). Current-price GDP measures output at prevailing market prices without inflation adjustment (Nominal GDP).

#### Q10: How does the user interface prevent theme flashing (FOUC) when switching dark/light mode?
- **Answer:** `src/app/layout.tsx` injects a synchronous, blocking script in `<head>` that reads `localStorage.getItem("arthasense-theme")` and applies the `dark` class to `document.documentElement` before the browser executes its first paint.

---

### Econometric & Machine Learning Forecasting (Q11–Q20)

#### Q11: Which forecasting models are implemented in ArthaSense AI?
- **Answer:** Six models in `python-service/app/forecasting.py`: `naive`, `seasonal_naive`, `arima`, `sarima`, `random_forest`, and `xgboost`.

#### Q12: Why are models trained dynamically on-demand rather than pre-trained offline?
- **Answer:** Official macroeconomic series in India have shifting baselines and frequent revisions. Dynamic on-demand training fits models directly to the latest verified historical series, ensuring projections reflect current official data without distribution drift.

#### Q13: What is Rolling-Origin Walk-Forward Validation and why is it superior to K-Fold cross-validation for time series?
- **Answer:** Standard K-Fold randomly shuffles data, causing future data to leak into past predictions (look-ahead bias). Walk-forward validation respects chronological time order: models are trained on past splits ($t_1 \dots t_k$) and evaluated strictly on subsequent unseen observations ($t_{k+1}$) with one-step retraining.

#### Q14: How is Mean Absolute Error (MAE) calculated?
- **Answer:** $\text{MAE} = \frac{1}{N} \sum_{i=1}^N |y_i - \hat{y}_i|$. It measures the average magnitude of absolute forecast errors in the original indicator's units (% or index points).

#### Q15: What is Symmetric Mean Absolute Percentage Error (sMAPE) and why is it preferred over standard MAPE?
- **Answer:** $\text{sMAPE} = \frac{100\%}{N} \sum_{i=1}^N \frac{|\hat{y}_i - y_i|}{(|y_i| + |\hat{y}_i|) / 2}$. Standard MAPE divides by actual value $y_i$, which blows up to infinity if values approach zero. sMAPE bounds errors between 0% and 200%.

#### Q16: How does the Random Forest model generate multi-step forward forecasts?
- **Answer:** `forest_forecast()` extracts multi-period autoregressive lag features $[y_{t-L} \dots y_{t-1}]$. When predicting forward horizon $H$, it uses an autoregressive recursive window: predicted values are appended to the buffer to compute subsequent feature rows.

#### Q17: What hyperparameters are configured for the XGBoost model?
- **Answer:** Configured in `xgboost_forecast()`: `n_estimators=150`, `max_depth=3`, `learning_rate=0.05`, `subsample=0.9`, `colsample_bytree=0.9`, `objective="reg:squarederror"`, `random_state=42`.

#### Q18: What order is used for ARIMA and why?
- **Answer:** Order $(p=1, d=1, q=0)$ with a linear trend. Macroeconomic series like CPI and GDP typically exhibit non-stationary drift; first-differencing ($d=1$) stabilizes the mean, and an autoregressive lag ($p=1$) captures short-term momentum.

#### Q19: How are forecast confidence intervals generated for machine learning models?
- **Answer:** Via `empirical_interval()`: the model computes out-of-sample backtest residuals ($e_t = \hat{y}_t - y_t$) and applies empirical quantile offsets (10th percentile for lower bound, 90th percentile for upper bound).

#### Q20: What is Directional Accuracy in time-series forecasting?
- **Answer:** It measures the percentage of times the model correctly predicted the qualitative direction of change (expansion vs contraction): $\text{sign}(y_t - y_{t-1}) == \text{sign}(\hat{y}_t - y_{t-1})$.

---

### Anomaly Detection & Trend Analysis (Q21–Q28)

#### Q21: What are the four anomaly detection methods implemented?
- **Answer:** Historical Z-Score, Rolling Z-Score, Isolation Forest, and Seasonal Residual Decomposition.

#### Q22: What features are passed into the Isolation Forest anomaly detector?
- **Answer:** A 4D feature vector: $\mathbf{x}_t = [y_t, \; y_{t-1}, \; \mu_{\text{roll}}(y, W), \; \sigma_{\text{roll}}(y, W)]$, capturing current value, lag, local trend, and local volatility.

#### Q23: How does Seasonal Residual Decomposition detect anomalies?
- **Answer:** Implemented via `statsmodels.tsa.seasonal.seasonal_decompose(series, model="additive")`, it splits $y_t = T_t + S_t + R_t$. Anomalies are points where the irregular residual noise $|R_t| > 2.5 \cdot \sigma_R$, isolating structural shocks from normal seasonal cycles.

#### Q24: How are anomaly severities categorized?
- **Answer:** In `classify_severity()`: $|Z| \ge 3.75 \rightarrow$ High, $3.125 \le |Z| < 3.75 \rightarrow$ Medium, $2.5 \le |Z| < 3.125 \rightarrow$ Low. For Isolation Forest, $|score| \ge 0.15 \rightarrow$ High.

#### Q25: How is rolling volatility calculated in `app/trend_analysis.py`?
- **Answer:** Using the sample standard deviation with Bessel's correction ($ddof=1$) over a sliding window: $\sigma = \sqrt{\frac{1}{W-1} \sum_{i=1}^W (y_i - \bar{y})^2}$.

#### Q26: What moving averages are computed for indicator trends?
- **Answer:** 3-period, 6-period, and 12-period simple moving averages (SMA).

#### Q27: How does `trend_summary()` classify trend direction?
- **Answer:** It compares current moving averages with historical slope thresholds to assign `upward`, `downward`, or `stable`, and classifies momentum as `accelerating` or `decelerating`.

#### Q28: Does statistical anomaly detection imply economic crisis or government error?
- **Answer:** No. Statistical anomalies represent mathematical departures from historical distribution baselines (such as pandemic lockdowns or festival demand surges) and do not imply institutional error or misconduct.

---

### Decision Support, States & AI Research (Q29–Q36)

#### Q29: How does the Macroeconomic Impact Simulator calculate transmission between indicators?
- **Answer:** It estimates an empirical Ordinary Least Squares (OLS) elasticity beta: $\beta = \text{Cov}(X,Y)/\text{Var}(X) = r_{XY} \cdot (\sigma_Y / \sigma_X)$. The projected impact of shock $\Delta X$ on indicator $Y$ is $\Delta Y = \beta \cdot \Delta X$.

#### Q30: Why does the simulator tag all results with `is_hypothetical: true`?
- **Answer:** To guarantee regulatory and academic integrity. Users must never mistake hypothetical stress-test projections for official MoSPI statistical releases.

#### Q31: Which five states are covered in the State Economic Intelligence module?
- **Answer:** Maharashtra (MH), Gujarat (GJ), Karnataka (KA), Tamil Nadu (TN), and Uttar Pradesh (UP).

#### Q32: Why was Theil-Sen regression chosen for state GSDP forecasting?
- **Answer:** Theil-Sen computes the median of all pairwise slopes between points, making it robust against extreme outliers (such as the pandemic shock of FY 2020-21) where standard least-squares regression produces heavily skewed slopes.

#### Q33: How is the state map rendered without external map tile dependencies?
- **Answer:** Using `d3-geo` path generators and `topojson-client` to render official Survey of India boundary coordinates as clean, scalable vector graphics (SVG) directly inside React.

#### Q34: What is Retrieval-Augmented Generation (RAG) and how is it used in the Research Assistant?
- **Answer:** RAG retrieves authoritative external knowledge (structured database records and document chunks) and passes them into the prompt context of a language model to generate factually grounded, verifiable answers.

#### Q35: How does the Research Assistant prevent hallucinations?
- **Answer:** Through three mechanisms:
  1. Sentence-level citation tags (`[S1]`, `[S2]`) mapping to retrieved evidence.
  2. `_numeric_values()` audits every numeric token in the output against source chunks; ungrounded numbers cause HTTP 502 rejection.
  3. Deterministic briefing fallback if external LLMs are unreachable.

#### Q36: How does conversational history maintain privacy without user login accounts?
- **Answer:** Via an HttpOnly, SameSite=Strict session cookie (`arthasense_research_session`) containing a random UUID. The Next.js server forwards this UUID as `X-Research-Owner`, and PostgreSQL scopes conversation queries strictly to that `owner_id`.

---

### Security, Testing & Defense Traps (Q37–Q40)

#### Q37: How do you prevent timing attacks during bearer token authentication?
- **Answer:** We avoid standard equality operators (`==`) which terminate at the first mismatched character. In TypeScript, we use `crypto.timingSafeEqual()`, and in Python, we use `hmac.compare_digest()`, both of which execute in constant time regardless of string match length.

#### Q38: Why store embeddings as JSONB instead of using the pgvector extension?
- **Answer:** In university and evaluation environments, installing external compiled PostgreSQL extensions like `pgvector` introduces OS-level compiler dependencies. Storing vectors as standard JSONB and computing cosine similarity in Python memory provides complete portability, zero external C-dependencies, and sub-10ms retrieval for candidate pools under 10,000 chunks.

#### Q39: What official URL restrictions are enforced during document upload?
- **Answer:** Source URLs must match `^https://[a-zA-Z0-9.-]+\.(gov\.in|nic\.in|rbi\.org\.in)(/.*)?$`, blocking uploads attributed to unverified external domains.

#### Q40: If an external evaluator inspects your codebase, will they find any fake or mocked data endpoints?
- **Answer:** No. Every single endpoint serves data fetched directly from MoSPI's official MCP server, computed dynamically through our statistical engines, or retrieved from our PostgreSQL migrations. When data is absent or unavailable, the system explicitly returns empty states, warnings, or `status: "insufficient_data"`. We strictly prohibit fabricated mock fallback data.

---

## 13. EMERGENCY VIVA DEFENSE TIPS & EVALUATOR QUESTIONS

### How to Answer Difficult Evaluator Questions

#### Trap Question 1: *"Commercial LLMs like ChatGPT already know India's GDP. Why build ArthaSense AI?"*
> **Recommended Answer:**  
> *"Commercial LLMs are trained on historical cutoffs, hallucinate statistics, mix up base years (such as confusing the CPI 2012 base series with the official 2024 revised series), and cannot execute mathematically rigorous econometric backtests or scenario simulations. ArthaSense AI retrieves verified, live data directly from MoSPI's MCP server, ensuring 100% data provenance, zero hallucinations, and reproducible econometric metrics."*

#### Trap Question 2: *"Did you actually train your AI models, or are you just calling external APIs?"*
> **Recommended Answer:**  
> *"We do not use static pre-trained black-box weights. In our forecasting subsystem, models—including Random Forest, XGBoost, ARIMA, and SARIMA—are trained dynamically on-demand directly on verified official time-series observations when the user requests a forecast. Every training run executes chronological rolling-origin walk-forward backtesting, explicitly persisting baseline error metrics (MAE, RMSE, sMAPE) in PostgreSQL. For state forecasting, we implement Theil-Sen median-slope regression. External APIs are used solely for LLM phrasing in the research assistant, which is protected by a numeric token audit guard and a deterministic fallback engine."*

#### Trap Question 3: *"Why does your state map only show data for 5 states?"*
> **Recommended Answer:**  
> *"We adhere strictly to academic and data integrity. Complete, audited historical Gross State Domestic Product (GSDP) series from State Directorates of Economics and Statistics and RBI Handbooks were verified and ingested for Maharashtra, Gujarat, Karnataka, Tamil Nadu, and Uttar Pradesh. Rather than generating fake synthetic data for the remaining 23 states, unselected states display 'Data Unavailable'. This is an honest reflection of official data availability."*

#### Trap Question 4: *"What is the difference between your project's Tier 1 and Tier 2 modes?"*
> **Recommended Answer:**  
> *"Tier 1 is our standalone core dashboard running entirely in Next.js 15. It connects directly to MoSPI's MCP server, caches data in memory for 6 hours, and provides complete national indicator tracking with zero database dependencies. Tier 2 enables our Python FastAPI intelligence service and PostgreSQL 18 database, adding persistent observation storage, ML forecasting, statistical anomaly detection, policy shock simulations, and grounded RAG research."*

---

*End of Emergency Presentation Guide — Best of luck with your defense!*
