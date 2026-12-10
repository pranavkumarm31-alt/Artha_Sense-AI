# Section 5: Backend Analysis — ArthaSense AI

ArthaSense AI features a sophisticated, two-tier backend architecture:
1. **Next.js 15 Server-Side Backend-for-Frontend (BFF):** Implemented in TypeScript under `src/app/api/` and `src/lib/`.
2. **Python FastAPI Intelligence Service:** Implemented in Python 3.11 under `python-service/app/`.

This section provides an in-depth code audit of both backends, detailing entry points, controllers, business logic services, middleware, validation rules, and error handling mechanics.

---

## 5.1 Next.js BFF Backend Layer

### 1. Application Entry Points and API Routes
The Next.js backend uses file-system routing under `src/app/api/`. Every folder with a `route.ts` file defines an API endpoint:

| API Route | HTTP Method | Implementation File | Primary Responsibility |
|---|---|---|---|
| `/api/gdp` | `GET` | `src/app/api/gdp/route.ts` | Serves quarterly Real GDP & GVA sectoral data. |
| `/api/cpi` | `GET` | `src/app/api/cpi/route.ts` | Serves monthly Consumer Price Index & retail inflation. |
| `/api/wpi` | `GET` | `src/app/api/wpi/route.ts` | Serves monthly Wholesale Price Index across major commodity groups. |
| `/api/iip` | `GET` | `src/app/api/iip/route.ts` | Serves monthly Index of Industrial Production volume series. |
| `/api/summary` | `GET` | `src/app/api/summary/route.ts` | Synthesizes current indicator values, trends, and RBI stance. |
| `/api/intelligence/ingest` | `POST` | `src/app/api/intelligence/ingest/route.ts` | Refreshes all 4 MoSPI datasets and pushes validated records to Python service. |
| `/api/forecasts` | `GET`, `POST` | `src/app/api/forecasts/route.ts` | Proxies forecast generation and query requests to FastAPI. |
| `/api/anomalies` | `GET`, `POST` | `src/app/api/anomalies/route.ts` | Proxies statistical anomaly queries and trigger runs. |
| `/api/research/chat` | `POST` | `src/app/api/research/chat/route.ts` | Proxies grounded RAG chat queries with session cookie management. |
| `/api/research/history` | `GET` | `src/app/api/research/history/route.ts` | Returns owner-scoped conversational history. |
| `/api/decisions/*` | Multiple | `src/app/api/decisions/**/route.ts` | Proxies scenario simulation, sensitivity, sectoral risk, and state endpoints. |

### 2. Upstream MoSPI Protocol Client (`src/lib/mcp-client.ts`)
The MoSPI National Statistical Office server (`https://mcp.mospi.gov.in/`) serves data over the **Model Context Protocol (MCP)** using Server-Sent Events (SSE) and JSON-RPC 2.0.

- **`initSession()`:** Initiates an MCP session with protocol version `2025-03-26`. Extracts and tracks the `mcp-session-id` header across subsequent requests.
- **`callTool(sessionId, name, arguments)`:** Dispatches JSON-RPC `tools/call` requests.
- **`parseSSEResponse(raw)`:** Robustly parses raw SSE event stream blocks (`data: { ... }\n\n`), extracts JSON payloads, handles `[DONE]` stream terminators, and bubbles explicit MCP errors.
- **Mandatory 4-Step Call Sequence:**
  MoSPI requires tool calls in strict chronological order:
  1. `1_know_about_mospi_api`: Handshake establishing available catalog schemas.
  2. `2_get_indicators`: Discovers available indicator codes.
  3. `3_get_metadata`: Resolves valid temporal periods and precise filter codes.
  4. `4_get_data`: Fetches the actual observation rows using exact metadata filter codes.

### 3. Server-Side Caching Engine (`src/lib/mcp-cache.ts`)
- Implements an in-memory TTL cache with a default 6-hour lifespan (`DEFAULT_TTL_MS = 21_600_000` / 6 hours).
- **Cache Invalidation & Fallback:**
  - `getOrFetchCachedResult<T>()`: Checks if valid cached data exists.
  - If fresh $\rightarrow$ returns cached data with status `LIVE`.
  - If expired $\rightarrow$ executes upstream fetch.
  - If upstream fetch fails but stale cache exists $\rightarrow$ gracefully returns stale data marked as `STALE`, preventing user-facing service disruptions during MoSPI downtime.

### 4. Dataset Processing & Normalization (`src/lib/data-fetchers.ts`)
Each dataset has custom normalization routines:
- **`fetchGDPData()`:** Resolves quarterly NAS records. Extracts constant-price Real GDP Growth (indicator 22), GVA Growth (indicator 21), and Nominal GDP (indicator 5). Formats quarters into standard Indian Fiscal Year format (`Q2 FY 2025-26`).
- **`fetchCPIData()`:** Targets the official revised series with base year `2024`. Extracts Headline Combined General CPI, Food, Fuel, Housing, and Clothing. Identifies whether inflation was reported officially or must be calculated against the prior-year index.
- **`fetchWPIData()`:** Filters major group codes (`1000000000` All, `1100000000` Primary, `1200000000` Fuel, `1300000000` Manufactured). Calculates year-on-year inflation by pairing identical calendar months one year apart.
- **`fetchIIPData()`:** Pulls 2011-12 base volume indices across General, Mining, Manufacturing, and Electricity categories using `month_code`.

---

## 5.2 Python FastAPI Intelligence Backend

### 1. Application Entry Point (`python-service/app/main.py`)
- **FastAPI Instantiation:**
  ```python
  app = FastAPI(
      title="ArthaSense Intelligence Service",
      version="1.0.0",
      description="Optional persistence and validated economic-intelligence services.",
  )
  ```
- **Logging & Configuration:** Configures structured logging via standard Python `logging.getLogger("arthasense.intelligence")`. Loads environment variables in cascade from `.env.local`, `.env`, and OS environment variables.

### 2. Security Middleware & Authentication Dependency Injection
Authentication is enforced at the route level via FastAPI's `Depends` system:
- **`require_service_token(authorization)`:** Validates the incoming HTTP `Authorization: Bearer <TOKEN>` header using constant-time string comparison (`hmac.compare_digest`) against `INTELLIGENCE_API_TOKEN`. Prevents timing attacks.
- **`require_research_owner(owner)`:** Inspects the `X-Research-Owner` header and validates that it represents a valid UUID. Prevents cross-session chat pollution.
- **`require_document_ingest_token(ingestion_token)`:** Requires a separate high-entropy `RESEARCH_INGEST_TOKEN` passed in `X-Research-Ingest-Token` before permitting document ingestion.

### 3. Business Logic Controllers & Services

#### A. Econometric & ML Forecasting (`app/forecasting.py`)
- **Endpoint:** `POST /v1/forecasts/generate`
- **Controller Function:** `generate_model_forecast()`
- **Supported Models:**
  1. `naive`: Repeats the last historical observation forward.
  2. `seasonal_naive`: Repeats the seasonal cycle (period 4 for quarterly GDP, 12 for monthly CPI/WPI/IIP).
  3. `arima`: Fits `statsmodels.tsa.arima.model.ARIMA(order=(1, 1, 0), trend="t")`.
  4. `sarima`: Fits `statsmodels.tsa.statespace.sarimax.SARIMAX(order=(1, 1, 0), seasonal_order=(1, 0, 0, s))`.
  5. `random_forest`: `sklearn.ensemble.RandomForestRegressor(n_estimators=300, min_samples_leaf=2, random_state=42)` trained on multi-period lag windows.
  6. `xgboost`: `xgboost.XGBRegressor(n_estimators=150, max_depth=3, learning_rate=0.05, objective="reg:squarederror")`.
- **Validation Routine:** `walk_forward_validation()` executes rolling-origin walk-forward evaluation with one-step retraining across historical splits. Computes MAE, RMSE, sMAPE, and directional accuracy.
- **Confidence Intervals:** Generated via ARIMA/SARIMA variance estimates or empirical residual quantiles (10th and 90th percentiles).

#### B. Statistical Anomaly Detection (`app/anomaly_detection.py`)
- **Endpoint:** `POST /v1/anomalies/detect`
- **Supported Methods:**
  1. `zscore`: Computes historical baseline mean and standard deviation; flags points where $|Z| \ge \text{threshold}$ (default: 2.5).
  2. `rolling`: Computes rolling-window moving mean and standard deviation (window: 4 for quarterly, 6 for monthly).
  3. `isolation_forest`: Multi-feature anomaly isolation (`sklearn.ensemble.IsolationForest`) using $[y_t, y_{t-1}, \mu_{\text{roll}}, \sigma_{\text{roll}}]$. Scores points via `decision_function`.
  4. `seasonal_residual`: Decomposes series via `statsmodels.tsa.seasonal.seasonal_decompose(model="additive")`; flags points where residual deviations exceed threshold multiples.
- **Severity Classification:** Points are triaged into `low`, `medium`, or `high` severity based on deviation multiples.

#### C. Trend, Volatility & Correlation Analysis (`app/trend_analysis.py`, `app/correlation_analysis.py`)
- **Endpoints:** `/v1/analysis/trends/{code}`, `/v1/analysis/growth/{code}`, `/v1/analysis/volatility/{code}`, `/v1/analysis/correlations`
- **Functions:**
  - `trend_summary()`: Evaluates 3, 6, and 12-period moving averages, identifying direction (`upward`, `downward`, `stable`) and momentum (`accelerating`, `decelerating`).
  - `rolling_volatility()`: Calculates rolling sample standard deviation ($ddof=1$).
  - `pearson_correlation()`: Computes bivariate Pearson correlation $r = \frac{\sum (x - \bar{x})(y - \bar{y})}{\sqrt{\sum (x - \bar{x})^2 \sum (y - \bar{y})^2}}$. When pairing monthly CPI/WPI/IIP with quarterly GDP, it resamples monthly observations into April-March fiscal quarter averages without fabricating observations.

#### D. Macroeconomic Decision Support & Shock Simulator (`app/decision_support.py`)
- **Endpoint:** `POST /v1/scenarios/simulate`
- **Function:** `simulate_economic_impact()`
- **Mathematical Business Logic:**
  - Computes empirical transmission elasticities ($\beta$) between indicators using historical covariance:
    $$\beta = \frac{\text{Cov}(X, Y)}{\text{Var}(X)} = r_{XY} \cdot \frac{\sigma_Y}{\sigma_X}$$
  - Applies user-specified shocks (e.g., $+1.5\%$ GDP shock, $+100 \text{ bps}$ repo rate shock) across the transmission matrix to project transmitted impacts on CPI, WPI, and IIP.
  - Sets `is_hypothetical: true` on all simulation outputs to guarantee clear academic and regulatory distinction from official statistics.

#### E. Grounded AI Research Assistant & RAG (`app/research_assistant.py`, `app/retrieval_service.py`)
- **Endpoints:** `POST /v1/research/chat`, `POST /v1/research/retrieve`, `POST /v1/research/documents/ingest`
- **Pipeline:**
  1. **Intent & Indicator Extraction:** Parses user queries with regex and indicator keyword dictionaries to extract target indicator codes.
  2. **Structured DB Retrieval:** Queries latest actual observations, forecasts, and anomaly records directly from PostgreSQL.
  3. **Document Semantic Retrieval:** Encodes query using `text-embedding-3-small` or local Ollama; calculates cosine similarity against stored chunk embeddings in `research_document_chunks`.
  4. **Evidence Packing:** Compiles a ranked evidence pack where each item is assigned a citation key: `[S1]`, `[S2]`, etc.
  5. **Inference / Deterministic Fallback:** Calls OpenAI/Ollama if configured. If offline or unconfigured, triggers `synthesize_intelligent_grounded_answer()`—a deterministic briefing generator that crafts structured comparisons with verifiable citations.
  6. **Grounded Output Verification:** Scans generated answers to ensure all cited keys exist in the evidence pack and all extracted numeric tokens exist in the source context. Unverifiable responses are rejected with HTTP 502.

---

## 5.3 Input Validation & Data Schemas (`python-service/app/schemas.py`)

All payloads are validated using **Pydantic v2**:
- **`IngestRequest`:** Enforces ISO dates, valid fiscal year formats, permitted frequencies (`monthly`, `quarterly`), and observation value types (`official`, `calculated`).
- **`ForecastGenerateRequest`:** Validates supported indicators (`gdp_real_growth`, `cpi_inflation`, `wpi_inflation`, `iip_growth`), model names, and maximum horizon bounds (12 months or 4 quarters).
- **`ScenarioAssumptions`:** Restricts simulation adjustments to realistic macroeconomic limits (e.g., GDP changes bounded within $\pm 10.0\%$, interest rates within $\pm 500 \text{ bps}$).

---

## 5.4 Backend Error Handling Architecture

1. **Explicit HTTP Status Codes:**
   - `400 Bad Request`: Malformed parameters, invalid UUIDs, or unsupported indicator codes.
   - `401 Unauthorized`: Missing or incorrect Bearer token or Ingestion token.
   - `404 Not Found`: Requesting a non-existent indicator, document, or scenario.
   - `502 Bad Gateway`: Output grounding verification failure (hallucinated numbers detected).
   - `503 Service Unavailable`: PostgreSQL connection failure or missing environment secrets.
2. **Never Return Mock Replacements on Error:**
   If a database query or model fit fails due to insufficient data, the backend returns `{"status": "insufficient_data", "warning": "At least 12 observations required"}` instead of generating artificial fallback predictions.
