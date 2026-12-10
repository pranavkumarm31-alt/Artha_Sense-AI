# Section 8: Complete User Workflows — ArthaSense AI

This section traces five major end-to-end user operations across the platform, following the exact code execution path from browser interactions to database queries and UI updates.

---

## Workflow 1: Initial Dashboard Loading & Real-Time Macroeconomic Pulse Evaluation

```mermaid
sequenceDiagram
    autonumber
    actor User as End User
    participant Browser as Browser Client
    participant Provider as IndicatorDataProvider
    participant NextAPI as Next.js API (/api/cpi & /api/summary)
    participant Cache as MCP In-Memory Cache
    participant MoSPI as MoSPI MCP Server

    User->>Browser: Opens http://localhost:3000
    Browser->>Provider: Mounts DashboardOverviewPage (src/app/page.tsx)
    Provider->>Provider: Reads local cache (STORAGE_KEY) -> Instant Render
    Provider->>NextAPI: GET /api/cpi & GET /api/summary
    NextAPI->>Cache: getOrFetchCachedResult("cpi-v5", ...)
    alt Cache Hit (Within 6-hour TTL)
        Cache-->>NextAPI: Returns cached CPIDataPoint[]
    else Cache Miss / Expired
        Cache->>MoSPI: Handshake & Tool Calls (1_know -> 4_get_data)
        MoSPI-->>Cache: Returns raw SSE/JSON-RPC rows
        Cache->>Cache: Normalizes & stores with 6h TTL
        Cache-->>NextAPI: Returns fresh CPIDataPoint[]
    end
    NextAPI-->>Provider: HTTP 200 { data: CPIDataPoint[], status: "LIVE" }
    Provider->>Browser: Updates data.summary & data.cpi state
    Browser->>User: Renders KPI Cards & Evaluates RBI 4% ± 2% Target Band
```

1. **User Action:** The user navigates to `http://localhost:3000` or clicks "Dashboard" in the navigation sidebar.
2. **Frontend Component:** `DashboardOverviewPage` (`src/app/page.tsx`) renders inside `AppShell`. It triggers `loadData()` within `IndicatorDataProvider` (`src/components/providers/indicator-data-provider.tsx`).
3. **API Request:** Parallel client-side `fetch` requests are dispatched:
   - `GET /api/gdp`
   - `GET /api/cpi`
   - `GET /api/wpi`
   - `GET /api/iip`
   - `GET /api/summary`
4. **Backend Route:** Next.js route handlers in `src/app/api/cpi/route.ts` and `src/app/api/summary/route.ts` invoke `serveDataset()` from `src/lib/api-route.ts`.
5. **Business Logic:**
   - `fetchCPIData()` in `src/lib/data-fetchers.ts` calls `getOrFetchCachedResult()`.
   - If cache is valid, it retrieves in-memory observations. If expired, `src/lib/mcp-client.ts` executes the 4-step MCP workflow against `https://mcp.mospi.gov.in/`.
   - `buildSummaryStats()` in `src/lib/summary-stats.ts` extracts the latest valid values and computes 2-period trend momentum (`up`, `down`, `stable`).
6. **Database Interaction:** None required for Tier-1 core dashboard operation (reads from in-memory cache and MoSPI SSE stream).
7. **Response:** Returns JSON:
   ```json
   {
     "data": [ ... ],
     "status": "LIVE",
     "lastSuccessfulFetch": "2026-11-22T16:00:00.000Z",
     "source": "Ministry of Statistics and Programme Implementation"
   }
   ```
8. **Frontend Update:** 
   - `SummaryCards` (`src/components/summary-cards.tsx`) mounts 4 KPI cards.
   - `src/app/page.tsx` evaluates `cpiVal >= 2.0 && cpiVal <= 6.0`, rendering the **Macroeconomic Pulse & Policy Stance** card with green indicator styling confirming retail inflation is anchored inside the RBI statutory band.

---

## Workflow 2: On-Demand Machine Learning Forecast Generation & Model Comparison

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Analyst
    participant UI as ForecastDashboard (UI)
    participant NextRoute as Next.js (/api/forecasts)
    participant FastAPI as FastAPI (/v1/forecasts/generate)
    participant Forecaster as app/forecasting.py
    participant DB as PostgreSQL 18

    User->>UI: Selects "CPI Inflation", "XGBoost", Horizon=6 -> Clicks "Generate Forecast"
    UI->>NextRoute: POST /api/forecasts { indicator: "cpi_inflation", model: "xgboost", horizon: 6 }
    NextRoute->>FastAPI: POST /v1/forecasts/generate (Authorization: Bearer <TOKEN>)
    FastAPI->>DB: SELECT * FROM economic_observations WHERE indicator_id=2 ORDER BY observation_start ASC
    DB-->>FastAPI: Returns 36 historical monthly observations
    FastAPI->>Forecaster: walk_forward_validation() & xgboost_forecast()
    Forecaster->>Forecaster: Trains 150 gradient-boosted trees; computes MAE, RMSE, sMAPE
    FastAPI->>DB: INSERT INTO model_training_runs, forecast_metrics, forecasts
    DB-->>FastAPI: Transaction Committed
    FastAPI-->>NextRoute: HTTP 200 { model: "xgboost", metrics: { mae: 0.38, rmse: 0.49 }, forecasts: [ ... ] }
    NextRoute-->>UI: HTTP 200 JSON Payload
    UI->>User: Updates Recharts AreaChart with Violet Forecast Curve & Error Metrics
```

1. **User Action:** The user navigates to `/forecasting`, selects **CPI Inflation**, chooses **XGBoost Regressor**, adjusts the horizon slider to **6 Months**, and clicks **"Generate Forecast"**.
2. **Frontend Component:** `ForecastDashboard` (`src/components/forecast-dashboard.tsx`). Sets loading state with a spinner.
3. **API Request:** Dispatches `POST /api/forecasts` with JSON body:
   ```json
   {
     "indicator": "cpi_inflation",
     "model": "xgboost",
     "horizon": 6
   }
   ```
4. **Backend Route:** 
   - `src/app/api/forecasts/route.ts` attaches `Authorization: Bearer ${process.env.INTELLIGENCE_API_TOKEN}`.
   - Forwards request to `http://127.0.0.1:8000/v1/forecasts/generate`.
5. **Business Logic (`python-service/app/forecasting.py`):**
   - `require_service_token()` authenticates the request using `hmac.compare_digest`.
   - `generate_model_forecast()` fetches historical time-series points via `database.get_history("cpi_inflation")`.
   - Checks minimum observation constraint ($N \ge 24$).
   - Calls `walk_forward_validation()` with one-step retraining, evaluating out-of-sample MAE, RMSE, sMAPE, and directional accuracy.
   - Calls `xgboost_forecast()`, fitting an `XGBRegressor(n_estimators=150, max_depth=3, learning_rate=0.05)` on multi-lag historical windows, predicting 6 steps forward with autoregressive buffer updates.
   - Computes empirical residual bounds (10th and 90th percentiles).
6. **Database Interaction (`python-service/app/database.py`):**
   - `INSERT INTO model_training_runs` $\rightarrow$ records run status, observation count, and training duration.
   - `INSERT INTO forecast_metrics` $\rightarrow$ records out-of-sample MAE, RMSE, and sMAPE.
   - `INSERT INTO forecasts` $\rightarrow$ upserts 6 forecast points with `observation_period`, `forecast_value`, `lower_bound`, `upper_bound`.
7. **Response:** FastAPI returns `ForecastGenerateResponse` serialized as JSON with HTTP 200.
8. **Frontend Update:** `ForecastDashboard` updates its local state. The Recharts canvas renders the historical CPI line transitioning into a violet forecast line (`#8B5CF6`) with a shaded confidence interval band, alongside the out-of-sample backtest scorecard.

---

## Workflow 3: Macroeconomic Policy Shock Simulation

```mermaid
sequenceDiagram
    autonumber
    actor User as Policy Analyst
    participant UI as SimulatorTab (UI)
    participant NextRoute as Next.js (/api/decisions/simulate)
    participant FastAPI as FastAPI (/v1/scenarios/simulate)
    participant SimEngine as app/decision_support.py
    participant DB as PostgreSQL 18

    User->>UI: Adjusts Repo Rate slider (+100 bps) & GDP shock (+1.5%) -> Clicks "Run Simulation"
    UI->>NextRoute: POST /api/decisions/simulate { assumptions: { interest_rate_change: 1.0, gdp_growth_change: 1.5 } }
    NextRoute->>FastAPI: POST /v1/scenarios/simulate (Bearer Token)
    FastAPI->>SimEngine: simulate_economic_impact(assumptions)
    SimEngine->>DB: get_history() for GDP, CPI, WPI, IIP
    DB-->>SimEngine: Returns historical series
    SimEngine->>SimEngine: Computes OLS Beta Elasticity Matrix Cov(X,Y)/Var(X)
    SimEngine->>SimEngine: Applies transmission shocks; flags is_hypothetical=True
    FastAPI-->>NextRoute: HTTP 200 { impacts: [ ... ], caveats: [ ... ], methodology: "..." }
    NextRoute-->>UI: HTTP 200 JSON Payload
    UI->>User: Renders 4 Impact Cards with Transmission Vectors & Methodology Badges
```

1. **User Action:** In `/simulator`, the user drags the **RBI Repo Rate Change** slider to `+100 bps (+1.0%)` and **Real GDP Growth Change** to `+1.5%`, then clicks **"Simulate Impact"**.
2. **Frontend Component:** `SimulatorTab` (`src/components/decision-support/simulator-tab.tsx`).
3. **API Request:** Dispatches `POST /api/decisions/simulate` containing user assumptions.
4. **Backend Route:** `src/app/api/decisions/simulate/route.ts` forwards to FastAPI endpoint `/v1/scenarios/simulate`.
5. **Business Logic (`python-service/app/decision_support.py`):**
   - `simulate_economic_impact()` calls `_get_latest_observations()` to establish baseline actual values.
   - Calls `_compute_empirical_elasticity()` between cause and effect indicators.
   - Calculates transmission beta using Pearson correlation and standard deviation ratios:
     $$\beta = r_{XY} \cdot \left(\frac{\sigma_Y}{\sigma_X}\right)$$
   - Computes expected transmission: $\Delta Y = \beta \cdot \Delta X$.
   - Explicitly assigns `is_hypothetical: true` and appends methodological disclaimers.
6. **Database Interaction:** Queries `economic_observations` to calculate rolling variances; if user clicks "Save Scenario", commits a new row to `economic_scenarios`.
7. **Response:** Returns JSON containing projected changes across GDP, CPI, WPI, and IIP with transmission notes.
8. **Frontend Update:** `SimulatorTab` renders 4 impact cards showing the transmitted changes, direction arrows, and empirical elasticity ratings.

---

## Workflow 4: Grounded AI Economic Research Query with Citation Auditing

```mermaid
sequenceDiagram
    autonumber
    actor User as Researcher
    participant UI as ResearchAssistant (UI)
    participant NextRoute as Next.js (/api/research/chat)
    participant FastAPI as FastAPI (/v1/research/chat)
    participant Engine as app/research_assistant.py
    participant RAG as app/retrieval_service.py
    participant DB as PostgreSQL 18
    participant LLM as Ollama / OpenAI / Rule Engine

    User->>UI: Enters "Compare industrial sector performance across Mining, Manufacturing, and Electricity"
    UI->>NextRoute: POST /api/research/chat { question: "..." } (Cookie: arthasense_research_session)
    NextRoute->>FastAPI: POST /v1/research/chat (Bearer Token + X-Research-Owner: <UUID>)
    FastAPI->>Engine: answer_research_question(owner_id, question)
    Engine->>RAG: retrieve_evidence(question)
    RAG->>DB: Query IIP Sectoral Observations & Document Chunks
    DB-->>RAG: Returns Mining, Mfg, Electricity observations & Knowledge Docs
    RAG-->>Engine: Returns Evidence Pack [S1, S2, S3]
    Engine->>LLM: Requests Cited Synthesis with Evidence Pack
    LLM-->>Engine: Returns response with [S1], [S2], [S3] citations
    Engine->>Engine: CitationGuard audits citations and verifies numeric tokens
    Engine->>DB: INSERT INTO research_messages (user & assistant)
    DB-->>Engine: Committed
    FastAPI-->>NextRoute: HTTP 200 { answer: "...", citations: [ ... ] }
    NextRoute-->>UI: HTTP 200 (Sets HttpOnly Session Cookie if new)
    UI->>User: Renders Markdown with Interactive [S1] Citation Badges
```

1. **User Action:** The user navigates to `/research` and submits the prompt: *"Compare industrial sector performance across Mining, Manufacturing, and Electricity"*.
2. **Frontend Component:** `ResearchAssistant` (`src/components/research-assistant.tsx`). Renders user message bubble and streaming skeleton.
3. **API Request:** Dispatches `POST /api/research/chat` with JSON body `{"question": "..."}`.
4. **Backend Route:** `src/app/api/research/chat/route.ts` extracts `arthasense_research_session` cookie (or generates a random UUID), attaches `X-Research-Owner: <UUID>`, and forwards to `POST /v1/research/chat`.
5. **Business Logic (`python-service/app/research_assistant.py`):**
   - `retrieve_evidence()` in `app/retrieval_service.py` extracts indicator keywords (`iip`, `mining`, `manufacturing`, `electricity`).
   - Retrieves latest official sector observations from `economic_observations` and candidate chunks from `research_document_chunks` via embedding cosine similarity.
   - Compiles evidence items with citation tags (`[S1]`, `[S2]`, `[S3]`).
   - Dispatches to LLM (or executes deterministic sector synthesizer `synthesize_intelligent_grounded_answer()` if LLM is offline).
   - Validates that every sentence cites an available evidence tag and checks all numeric tokens against the evidence text.
6. **Database Interaction:**
   - Queries `research_conversations` and `research_document_chunks`.
   - Inserts user prompt and assistant response into `research_messages`.
7. **Response:** Returns JSON with `answer`, `citation_ids`, and `evidence` array containing source titles, URLs, and excerpt text.
8. **Frontend Update:** `ResearchAssistant` renders the formatted markdown answer. Clicking `[S1]` opens the slide-over Evidence Drawer displaying the exact official MoSPI document and observation period.

---

## Workflow 5: Official MoSPI Data Ingestion to PostgreSQL

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Operator / Admin
    participant Script as cURL / PowerShell
    participant NextRoute as Next.js (/api/intelligence/ingest)
    participant Fetcher as src/lib/data-fetchers.ts
    participant MoSPI as MoSPI MCP Server
    participant FastAPI as FastAPI (/v1/ingest)
    participant DB as PostgreSQL 18

    Admin->>Script: Runs curl POST /api/intelligence/ingest with Bearer Token
    Script->>NextRoute: POST /api/intelligence/ingest (Authorization: Bearer <TOKEN>)
    NextRoute->>NextRoute: timingSafeEqual() verifies INTELLIGENCE_API_TOKEN
    NextRoute->>Fetcher: fetchGDPData(bypassCache=true), fetchCPI, fetchWPI, fetchIIP
    Fetcher->>MoSPI: Pulls fresh official series
    MoSPI-->>Fetcher: Returns raw datasets
    NextRoute->>NextRoute: buildIngestionPayload() normalizes observations
    NextRoute->>FastAPI: POST /v1/ingest { source_name: "MoSPI", observations: [ ... ] }
    FastAPI->>FastAPI: require_service_token() verifies Bearer Token
    FastAPI->>DB: ingest() transaction: UPSERT data_sources, indicators, observations
    DB-->>FastAPI: Committed (upserted: 142 rows)
    FastAPI-->>NextRoute: HTTP 200 { status: "success", observations_upserted: 142 }
    NextRoute-->>Script: HTTP 200 JSON Response
```

1. **User Action:** An administrator or cron job runs a PowerShell/cURL command:
   ```powershell
   curl.exe -X POST http://localhost:3000/api/intelligence/ingest -H "Authorization: Bearer $env:INTELLIGENCE_API_TOKEN"
   ```
2. **Frontend Component:** Administrative API route (`src/app/api/intelligence/ingest/route.ts`).
3. **API Request:** Inbound HTTP POST with Bearer token.
4. **Backend Route:** Next.js route executes constant-time token verification using `crypto.timingSafeEqual()`.
5. **Business Logic:**
   - Triggers `fetchGDPData(true)`, `fetchCPIData(true)`, `fetchWPIData(true)`, `fetchIIPData(true)` with cache bypass.
   - `buildIngestionPayload()` in `src/lib/intelligence-ingest.ts` validates observation formats, calendar-to-fiscal dates, and value types (`official` vs `calculated`).
   - Forwards the normalized payload to `http://127.0.0.1:8000/v1/ingest`.
6. **Database Interaction (`python-service/app/database.py`):**
   - `ingest()` opens a single database transaction (`with connection.cursor() as cursor:`).
   - Inserts/updates `data_sources` (`ON CONFLICT (source_key) DO UPDATE`).
   - Inserts/updates `economic_indicators`.
   - Executes parameterized upsert into `economic_observations`:
     ```sql
     INSERT INTO economic_observations (...) VALUES (...)
     ON CONFLICT (indicator_id, observation_period) DO UPDATE
     SET value = EXCLUDED.value, source_status = EXCLUDED.source_status, updated_at = now()
     ```
   - Logs the operation status in `data_ingestion_logs`.
7. **Response:** Returns JSON confirmation: `{"status": "success", "observations_upserted": 142, "sources_updated": 4}`.
8. **Frontend Update:** Subsequent user queries to `/forecasting`, `/anomalies`, and `/analysis` now immediately reflect the freshly archived historical observations.
