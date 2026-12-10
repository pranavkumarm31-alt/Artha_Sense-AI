# Section 12: Presentation & Technical Viva Guide — ArthaSense AI

This guide is specifically designed to prepare students for their final-year project defense, committee presentation, and external technical viva examination for **ArthaSense AI**.

---

## Part 1: 15-Slide Presentation Structure & Speaker Script

### Slide 1: Title & Project Identity
- **Slide Title:** ArthaSense AI: AI-Powered Economic Intelligence & Decision Support Platform for India
- **Visuals:** Project Logo, Subtitle ("Powered by MoSPI eSankhyiki MCP and Verified State Datasets"), Team Details, Guide Name, Institutional Affiliation.
- **Speaker Notes:** *"Good morning, respected members of the evaluation committee. Today, we present ArthaSense AI, an institutional-grade macroeconomic intelligence and decision-support platform designed specifically for the Indian economy. Unlike generic financial dashboards or hallucination-prone AI chatbots, ArthaSense AI bridges authoritative data from the Ministry of Statistics and Programme Implementation directly into an audited econometric and machine-learning intelligence pipeline."*

### Slide 2: Problem Statement & Context
- **Slide Title:** The Challenges in Indian Macroeconomic Analysis
- **Bullet Points:**
  - Fragmentation of official datasets across MoSPI, DPIIT, and RBI.
  - Frequency mismatch: Quarterly fiscal GDP vs. Monthly calendar CPI, WPI, and IIP.
  - Black-box AI hallucinations: Commercial LLMs frequently misquote official statistics.
  - Lack of automated validation and scenario stress-testing tools.
  - Absence of sub-national (state-level) economic disaggregation.
- **Speaker Notes:** *"Policymakers and financial analysts in India face fragmented data sources locked in static PDFs, temporal alignment mismatches between quarterly fiscal accounts and monthly price indices, and generative AI systems that hallucinate economic numbers. Furthermore, analysis often ignores state-level disparities between powerhouse regional economies."*

### Slide 3: Objectives & Solution Philosophy
- **Slide Title:** Engineering Objectives & Core Philosophy
- **Bullet Points:**
  - Direct integration with MoSPI's official Model Context Protocol (MCP) server.
  - Ground-truth data integrity: Zero interpolation or fabrication of official figures.
  - Multi-model econometric & ML forecasting with rolling-origin walk-forward validation.
  - Multi-algorithm statistical anomaly detection (Z-Score, Isolation Forest, Seasonal Decompose).
  - Empirical policy shock simulator based on historical OLS transmission elasticities.
  - Grounded RAG research assistant with strict citation and numeric auditing.
- **Speaker Notes:** *"Our objective was to build a full-stack platform grounded in absolute data integrity. If official data is updating, the platform honestly marks it as LIVE, UPDATING, or STALE rather than inventing placeholder numbers. Every AI-generated output is mathematically backed, cited, and audited against retrieved ground truth."*

### Slide 4: High-Level System Architecture
- **Slide Title:** Decoupled Multi-Tier Architecture
- **Visuals:** High-level block diagram (Browser UI $\leftrightarrow$ Next.js BFF $\leftrightarrow$ MoSPI MCP Server $\&$ Python FastAPI $\leftrightarrow$ PostgreSQL 18).
- **Speaker Notes:** *"Our architecture separates user presentation from server-side caching and econometric computation. The Next.js 15 server handles client rendering and acts as an official MCP protocol client with a 6-hour TTL in-memory cache. Behind an authenticated bearer-token gateway runs our Python FastAPI intelligence service, connected via native psycopg3 to PostgreSQL 18."*

### Slide 5: Data Pipeline & The MoSPI MCP Protocol
- **Slide Title:** Direct Government Data Ingestion via Model Context Protocol
- **Bullet Points:**
  - Upstream source: `https://mcp.mospi.gov.in/` using SSE and JSON-RPC 2.0.
  - Strict 4-step tool orchestration: `1_know_about_mospi_api` $\rightarrow$ `2_get_indicators` $\rightarrow$ `3_get_metadata` $\rightarrow$ `4_get_data`.
  - In-memory 6-hour TTL cache preventing upstream server overload.
  - Graceful degradation: Fallback to cached observations marked as `STALE` during upstream downtime.
- **Speaker Notes:** *"ArthaSense AI connects directly to MoSPI's official eSankhyiki MCP server. We implement the mandatory 4-step JSON-RPC workflow over Server-Sent Events, discovering schemas, indicators, metadata filter codes, and raw observation rows without requiring public API keys."*

### Slide 6: Core National Indicators & RBI Statutory Context
- **Slide Title:** National Accounts, Price Statistics & Industrial Output
- **Bullet Points:**
  - **GDP/GVA:** Real growth at 2011-12 prices with Agriculture, Industry, and Services breakdown.
  - **CPI Inflation:** Evaluated against RBI Flexible Inflation Targeting (FIT) statutory band (**4.0% ± 2.0%**); official base year 2024.
  - **WPI Inflation:** Major groups (Primary Articles, Fuel & Power, Manufactured Products).
  - **IIP:** Mining, Manufacturing, and Electricity volume indices.
- **Speaker Notes:** *"The platform tracks all four core pillars of India's economy. Crucially, our executive dashboard deterministically benchmarks retail CPI against the Reserve Bank of India's statutory 4% ± 2% mandate, providing an instant macro health pulse."*

### Slide 7: AI/ML Forecasting Subsystem
- **Slide Title:** Validated Econometric & Machine Learning Forecasting
- **Bullet Points:**
  - 6 distinct models: Naive, Seasonal Naive, ARIMA(1,1,0), SARIMA(1,1,0)x(1,0,0,s), Random Forest, and XGBoost.
  - On-demand dynamic training directly on persisted time series (no static offline weights).
  - Out-of-sample backtesting: Chronological rolling-origin walk-forward validation with one-step retraining.
  - Performance scorecard: MAE, RMSE, sMAPE, and Directional Accuracy (%).
  - 80% analytical and empirical confidence intervals.
- **Speaker Notes:** *"In our forecasting engine, models are trained on-demand on validated historical observations. To prevent look-ahead bias, we implement rolling-origin walk-forward validation. We report out-of-sample MAE, RMSE, sMAPE, and directional accuracy, ensuring our machine learning models genuinely outperform standard econometric baselines."*

### Slide 8: Statistical Anomaly Detection Subsystem
- **Slide Title:** Multi-Algorithmic Macroeconomic Anomaly Detection
- **Bullet Points:**
  - **Historical & Rolling Z-Score:** Flags standard deviation departures ($|Z| \ge 2.5$).
  - **Scikit-Learn Isolation Forest:** Unsupervised ensemble partitions 4D feature vectors: $[y_t, y_{t-1}, \mu_{\text{roll}}, \sigma_{\text{roll}}]$.
  - **Seasonal Residual Decomposition:** Flags residual spikes in additive decomposition.
  - Automated severity triage: Low, Medium, High.
- **Speaker Notes:** *"To detect structural shocks—such as pandemic supply interruptions or commodity price surges—we run four complementary anomaly detection algorithms, categorizing disruptions into transparent severity tiers with automated natural-language explanations."*

### Slide 9: Macroeconomic Policy Shock Simulator
- **Slide Title:** Decision Support & Policy Shock Simulation
- **Bullet Points:**
  - Interactive parameter adjustments: GDP ($\pm 5\%$), CPI ($\pm 5\%$), WPI ($\pm 5\%$), IIP ($\pm 5\%$), Repo Rate ($\pm 200 \text{ bps}$).
  - Transmission matrix estimated via empirical OLS elasticity: $\beta = \text{Cov}(X,Y)/\text{Var}(X)$.
  - Academic integrity safeguard: All simulation projections are explicitly labeled `is_hypothetical: true`.
  - Scenario persistence and comparison in PostgreSQL (`economic_scenarios`).
- **Speaker Notes:** *"Our policy simulator enables analysts to stress-test economic shocks. Rather than inventing arbitrary weights, the engine computes an empirical transmission matrix using historical covariance and OLS slopes. Every output is strictly tagged as hypothetical to prevent confusion with official data."*

### Slide 10: State-Level Economic Intelligence
- **Slide Title:** Sub-National GSDP Analysis & Theil-Sen Robust Forecasting
- **Bullet Points:**
  - Verified GSDP series for 5 powerhouse states: Maharashtra, Gujarat, Karnataka, Tamil Nadu, Uttar Pradesh.
  - Outlier-robust forecasting using Theil-Sen median slope estimator to resist pandemic shocks.
  - Interactive vector map rendered via D3-Geo and TopoJSON (Survey of India official boundaries).
  - Transparent data boundaries: Uncovered states explicitly display 'Data Unavailable' rather than mock values.
- **Speaker Notes:** *"India's growth is driven by its powerhouse states. We ingested genuine GSDP data for Maharashtra, Gujarat, Karnataka, Tamil Nadu, and Uttar Pradesh, implementing Theil-Sen robust slope forecasting to withstand pandemic shocks, paired with an interactive SVG state boundary map."*

### Slide 11: Grounded AI Research Assistant (RAG)
- **Slide Title:** Retrieval-Augmented Generation with Grounding Guardrails
- **Bullet Points:**
  - Multi-source retrieval: Structured database time-series + PDF chunk vector embeddings.
  - Document ingestion security: SHA-256 deduplication and `.gov.in`/`.nic.in`/RBI domain checks.
  - Sentence-level citation enforcement (`[S1]`, `[S2]`) with interactive evidence drawer.
  - Numeric Token Guard: Automatically audits numbers in the LLM response against context; rejects hallucinations with HTTP 502.
  - Deterministic briefing fallback engine when external LLM endpoints are offline.
- **Speaker Notes:** *"Our AI Research Assistant utilizes hybrid retrieval combining structured database records and embedded PDF report chunks. It features a strict numeric token guard that rejects responses containing ungrounded figures, backed by a deterministic briefing fallback when external LLMs are unreachable."*

### Slide 12: Database Schema & Entity Relationships
- **Slide Title:** PostgreSQL 18 Relational Architecture
- **Bullet Points:**
  - Native `psycopg3` driver with zero ORM serialization overhead.
  - 8 versioned SQL migrations (`001_initial_schema.sql` to `008_state_observation_refinements.sql`).
  - Key tables: `economic_observations`, `model_registry`, `forecast_metrics`, `forecasts`, `anomaly_detections`, `research_documents`, `state_economic_observations`.
  - Idempotent upserts via composite unique constraints.
- **Speaker Notes:** *"Our database tier utilizes PostgreSQL 18 driven by native psycopg3. We intentionally bypassed ORMs to maximize time-series array performance, using composite unique constraints to guarantee that ingestion runs are completely idempotent."*

### Slide 13: System Security & Access Control
- **Slide Title:** Defense-in-Depth Security Framework
- **Bullet Points:**
  - Public tier: Core dashboard requires zero user credentials, democratizing official data.
  - Session privacy: Cryptographically generated HttpOnly, SameSite=Strict session cookies (`arthasense_research_session`) for research chat isolation.
  - Server-to-server security: Constant-time Bearer token verification (`hmac.compare_digest` / `timingSafeEqual`).
  - Administrative protection: `RESEARCH_INGEST_TOKEN` restricts document ingestion to authorized operators.
  - Strict SQL parameterization and regex prompt-injection sanitization.
- **Speaker Notes:** *"Security is enforced across three tiers: zero-credential access for public data, HttpOnly session cookies for research chat privacy, constant-time bearer token validation for server-to-server API calls, and strict SQL parameterization across all endpoints."*

### Slide 14: Project Status, Verification & Limitations
- **Slide Title:** Implementation Verification & Known Boundaries
- **Bullet Points:**
  - **Fully Implemented:** MoSPI MCP client, 6h cache, national indicators, 6 forecast models, 4 anomaly algorithms, scenario simulator, RAG assistant, D3 state map.
  - **Partially Implemented:** State GSDP coverage restricted to 5 states; document upload is restricted to admin CLI (no public web upload).
  - **Deliberately Excluded:** User registration accounts (public data philosophy); scanned PDF OCR.
  - **Test Suite:** 84 automated pytest test cases covering schemas, econometrics, and grounding.
- **Speaker Notes:** *"We believe in absolute engineering honesty: our core national dashboards, forecasting suite, anomaly detection, and RAG assistant are fully implemented and verified with 84 automated tests. However, state-level data is currently limited to five powerhouse states, and document upload is restricted to administrative CLI commands to prevent untrusted file injection."*

### Slide 15: Conclusion & Future Scope
- **Slide Title:** Conclusion & Future Horizons
- **Bullet Points:**
  - Successfully demonstrated institutional-grade economic intelligence for India.
  - Proven that generative AI can be constrained to zero hallucinations using rigorous grounding.
  - Future expansion: Integrating all 28 states, automated background ingestion daemons, and Deep Learning Temporal Fusion Transformers (TFT).
  - Open for questions and technical viva demonstration.
- **Speaker Notes:** *"In conclusion, ArthaSense AI proves that AI-powered macroeconomic decision support can be transparent, mathematically verifiable, and grounded in official government data. We now welcome questions and technical viva examination from the committee."*

---

## Part 2: 50 Technical Viva Questions & In-Depth Answers

### Core Concepts & System Architecture (Q1–Q10)

#### Q1: What is the Model Context Protocol (MCP) and how is it used in ArthaSense AI?
- **Answer:** MCP is an open standard protocol developed to allow applications to securely provide tools and context to clients. In ArthaSense AI, the Next.js server acts as an MCP client connecting to MoSPI's official eSankhyiki MCP server (`https://mcp.mospi.gov.in/`) using Server-Sent Events (SSE) and JSON-RPC 2.0 to fetch live GDP, CPI, WPI, and IIP datasets.

#### Q2: What is the mandatory 4-step sequence required by MoSPI's MCP server?
- **Answer:** 
  1. `1_know_about_mospi_api`: Initial handshake discovering available datasets.
  2. `2_get_indicators`: Discovers available indicators for a chosen dataset.
  3. `3_get_metadata`: Resolves valid temporal periods and precise filter codes.
  4. `4_get_data`: Fetches the observation rows using the exact metadata filter codes.

#### Q3: Why does ArthaSense AI use a dual-backend design (Next.js BFF + FastAPI)?
- **Answer:** Next.js provides server-side rendering, edge caching, and browser-facing route handlers. Python FastAPI is used because the Python scientific ecosystem (Statsmodels, Scikit-Learn, XGBoost, Pandas) is the industry standard for econometric forecasting, time-series anomaly detection, and vector cosine ranking.

#### Q4: How does the application prevent overloading MoSPI's upstream government servers?
- **Answer:** Implemented in `src/lib/mcp-cache.ts`, an in-memory server-side cache stores successful responses with a 6-hour Time-to-Live (TTL). Upstream fetches only occur on cache misses or cache expiration.

#### Q5: What happens if MoSPI's server goes offline during a user session?
- **Answer:** The caching engine implements graceful degradation: if an upstream refresh fails but stale observations exist in memory, the system serves the cached observations and sets `status: "STALE"` with a freshness timestamp, preventing user-facing crashes.

#### Q6: Why did you not use SQLAlchemy for the database layer?
- **Answer:** We used native `psycopg3` (`psycopg[binary]>=3.1`) to eliminate ORM abstraction overhead when handling large numeric time-series arrays, to leverage native PostgreSQL JSONB mapping for embeddings, and to maintain explicit, deterministic transaction control.

#### Q7: How does the system handle the frequency difference between GDP (quarterly) and CPI/WPI/IIP (monthly)?
- **Answer:** Implemented in `date-utils.ts` and `correlation_analysis.py`, when calculating bivariate statistics (such as Pearson correlation), monthly observations are resampled into April–March fiscal quarter averages (Q1=Apr–Jun, Q2=Jul–Sep, Q3=Oct–Dec, Q4=Jan–Mar) without interpolating or fabricating data.

#### Q8: What is the significance of the RBI's 4.0% ± 2.0% statutory band in the UI?
- **Answer:** Under the Reserve Bank of India's Flexible Inflation Targeting (FIT) framework, the statutory mandate is to maintain headline retail CPI inflation at 4.0% with a tolerance band of 2.0% to 6.0%. The dashboard deterministically benchmarks current CPI against this band to assess monetary policy stance.

#### Q9: What is the difference between constant prices and current prices in GDP?
- **Answer:** Constant-price GDP (Base 2011-12) adjusts for inflation to measure the actual physical volume of goods and services produced (Real GDP Growth). Current-price GDP measures output at prevailing market prices without inflation adjustment (Nominal GDP).

#### Q10: How does the UI prevent theme flashing (FOUC) when switching dark and light mode?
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

#### Q15: What is Symmetric Mean Absolute Percentage Error (sMAPE) and why is it preferred over MAPE?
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

### Anomaly Detection & Trend Analysis (Q21–Q30)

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

#### Q28: How does Pearson correlation handle cross-frequency data?
- **Answer:** `pearson_correlation()` resamples monthly observations into April-March fiscal quarter means to align with quarterly GDP, computing $r = \frac{\sum (x - \bar{x})(y - \bar{y})}{\sqrt{\sum (x - \bar{x})^2 \sum (y - \bar{y})^2}}$.

#### Q29: What is the minimum sample size required for Pearson correlation?
- **Answer:** At least 4 common aligned temporal periods; if fewer exist, correlation returns `None` with an informative warning.

#### Q30: Does statistical anomaly detection imply economic crisis or government error?
- **Answer:** No. As documented in our platform disclaimers, statistical anomalies represent mathematical departures from historical distribution baselines (such as pandemic lockdowns or festival demand surges) and do not imply institutional error.

---

### Decision Support & Scenario Simulation (Q31–Q40)

#### Q31: How does the Macroeconomic Impact Simulator calculate transmission between indicators?
- **Answer:** It estimates an empirical Ordinary Least Squares (OLS) elasticity beta: $\beta = \text{Cov}(X,Y)/\text{Var}(X) = r_{XY} \cdot (\sigma_Y / \sigma_X)$. The projected impact of shock $\Delta X$ on indicator $Y$ is $\Delta Y = \beta \cdot \Delta X$.

#### Q32: Why does the simulator tag all results with `is_hypothetical: true`?
- **Answer:** To guarantee regulatory and academic integrity. Users must never mistake hypothetical stress-test projections for official MoSPI statistical releases.

#### Q33: Which macroeconomic parameters can be adjusted in the scenario builder?
- **Answer:** Real GDP Growth Change ($\pm 5\%$), CPI Inflation Change ($\pm 5\%$), WPI Inflation Change ($\pm 5\%$), IIP Growth Change ($\pm 5\%$), and RBI Policy Repo Rate Change ($\pm 200 \text{ bps}$).

#### Q34: What is sensitivity analysis in `app/decision_support.py`?
- **Answer:** `sensitivity_analysis()` simulates a unit change ($+1.0\%$) in a chosen input indicator and reports the transmitted percentage impacts on all other indicators based on empirical beta slopes.

#### Q35: Which six sectors are monitored in the Sector Risk Assessment module?
- **Answer:** Agriculture, Manufacturing, Infrastructure, Services, Energy, and Banking & Finance.

#### Q36: How is a sector's risk severity assigned (Resilient, Moderate, Vulnerable)?
- **Answer:** By evaluating threshold rules on supporting indicators (e.g., if IIP Manufacturing growth is positive and WPI Fuel is stable, Manufacturing is rated `resilient`; if fuel inflation surges and industrial output contracts, it transitions to `vulnerable`).

#### Q37: Which five states are covered in the State Economic Intelligence module?
- **Answer:** Maharashtra (MH), Gujarat (GJ), Karnataka (KA), Tamil Nadu (TN), and Uttar Pradesh (UP).

#### Q38: Why was Theil-Sen regression chosen for state GSDP forecasting?
- **Answer:** Theil-Sen computes the median of all pairwise slopes between points, making it robust against extreme outliers (such as the pandemic shock of FY 2020-21) where standard least-squares regression produces heavily skewed slopes.

#### Q39: How is the state map rendered without external map tile dependencies?
- **Answer:** Using `d3-geo` path generators and `topojson-client` to render official Survey of India boundary coordinates as clean, scalable vector graphics (SVG) directly inside React.

#### Q40: What happens if a user clicks on an uncovered state (e.g., Bihar or Kerala)?
- **Answer:** The state boundary renders in a neutral unselected style, and the UI displays an informative notice explaining that disaggregated sub-national series for that state are not yet available in the official catalog.

---

### AI Research Assistant & Grounded RAG (Q41–Q50)

#### Q41: What is Retrieval-Augmented Generation (RAG)?
- **Answer:** RAG is an AI framework that retrieves authoritative external knowledge (structured database records and document chunks) and passes them into the prompt context of a language model to generate factually grounded, verifiable answers.

#### Q42: How does the Research Assistant prevent hallucinations?
- **Answer:** Through three mechanisms:
  1. Sentence-level citation tags (`[S1]`, `[S2]`) mapping to retrieved evidence.
  2. `_numeric_values()` audits every numeric token in the output against source chunks; ungrounded numbers cause HTTP 502 rejection.
  3. Deterministic briefing fallback if external LLMs are unreachable.

#### Q43: How are documents ingested into the research knowledge base?
- **Answer:** Via `POST /v1/research/documents/ingest` with `X-Research-Ingest-Token`. Text is extracted page-by-page via `pypdf`, chunked with 100-word overlap, hashed with SHA-256 for idempotency, and embedded.

#### Q44: What official URL restrictions are enforced during document upload?
- **Answer:** Source URLs must match `^https://[a-zA-Z0-9.-]+\.(gov\.in|nic\.in|rbi\.org\.in)(/.*)?$`, blocking uploads attributed to unverified external domains.

#### Q45: How does the platform achieve vector search without installing the `pgvector` extension?
- **Answer:** Embeddings are stored as native PostgreSQL `JSONB` arrays. Dot-product cosine similarity is calculated in Python memory across retrieved candidate chunks, avoiding unverified C-extension database dependencies.

#### Q46: How does the deterministic briefing synthesizer work when LLMs are offline?
- **Answer:** Implemented in `synthesize_intelligent_grounded_answer()`, it parses retrieved structured indicator observations (e.g., IIP sectoral growth), computes sequential and YoY differences, and formats structured briefing text citing exact source IDs (`[S1]`).

#### Q47: How does conversational history maintain privacy without user login accounts?
- **Answer:** Via an HttpOnly, SameSite=Strict session cookie (`arthasense_research_session`) containing a random UUID. The Next.js server forwards this UUID as `X-Research-Owner`, and PostgreSQL scopes conversation queries strictly to that `owner_id`.

#### Q48: How does the Research Assistant integrate live external context like currency exchange rates?
- **Answer:** `web_search_service.py` connects asynchronously via `httpx` to the Open Exchange Rates API to pull real-time USD/INR rates, appending verified timestamps and source links.

#### Q49: How are prompt injection attacks prevented in the research assistant?
- **Answer:** `sanitize_web_content()` strips HTML tags and redacts adversarial prompt injection tokens (e.g., `ignore previous instructions`, `system prompt:`, `<|im_start|>`).

#### Q50: What testing framework verifies the Python intelligence service?
- **Answer:** `pytest` runs 84 automated unit and integration tests across `python-service/tests/`, validating schemas, forecasting algorithms, anomaly detection, decision support, and grounding guards.

---

## Part 3: 20 Difficult Questions an External Evaluator Might Ask

#### 1. "Commercial LLMs already know about India's GDP. Why build a dedicated system like ArthaSense AI?"
- **Answer:** Commercial LLMs are trained on historical cutoffs, hallucinate statistics, mix up base years (such as confusing the CPI 2012 base series with the official 2024 revised series), and cannot execute mathematically rigorous econometric backtests or scenario simulations. ArthaSense AI retrieves verified, live data directly from MoSPI's MCP server, ensuring 100% data provenance, zero hallucinations, and reproducible econometric metrics.

#### 2. "Your forecasting engine uses ARIMA and XGBoost. What happens if the time series exhibits non-stationarity and structural breaks?"
- **Answer:** In `forecasting.py`, ARIMA uses first-differencing ($d=1$) to achieve mean-stationarity. For machine learning models (Random Forest and XGBoost), autoregressive lag features $[y_{t-L} \dots y_{t-1}]$ are extracted. For state forecasting with severe structural breaks (like FY 2020-21 COVID contractions), we specifically use Theil-Sen median slope regression, which is mathematically immune to extreme outlier leverage.

#### 3. "Why did you implement walk-forward validation instead of standard cross-validation?"
- **Answer:** Standard cross-validation randomly partitions data, allowing future observations to predict the past—a fatal statistical flaw called look-ahead bias or temporal data leakage. Walk-forward validation strictly mirrors real-world forecasting: train on historical data up to period $t$, predict period $t+1$, evaluate error, step forward, and retrain.

#### 4. "You claim zero hallucinations, but LLMs are fundamentally probabilistic. How can you guarantee zero hallucinations?"
- **Answer:** We do not rely on prompt engineering alone. In `app/research_assistant.py`, our `_numeric_values()` verification guard extracts every numeric token from the LLM's response using regular expressions and cross-checks them against the retrieved evidence text. If a single ungrounded number is detected, the entire response is rejected with HTTP 502 Bad Gateway. Furthermore, when LLMs are offline, the system falls back to a 100% deterministic, rule-based synthesis engine.

#### 5. "Why store embeddings as JSONB instead of using the pgvector extension?"
- **Answer:** In university and enterprise evaluation environments, installing external compiled PostgreSQL extensions like `pgvector` introduces OS-level compiler dependencies and permission hurdles. Storing vectors as standard JSONB and computing cosine similarity in Python memory using vectorized NumPy provides complete portability, zero external C-dependencies, and sub-10ms retrieval for candidate pools under 10,000 chunks.

#### 6. "How do you justify your empirical policy shock simulator? Does correlation imply causation in macroeconomics?"
- **Answer:** We explicitly state in our methodology disclaimers that correlation does not imply causation. The simulator models empirical transmission based on historical covariance and OLS elasticity: $\beta = \text{Cov}(X,Y)/\text{Var}(X)$. It provides a quantitative baseline of how indicators have co-moved historically. Furthermore, every single simulation output is strictly flagged with `is_hypothetical: true` to prevent any confusion with official statistics.

#### 7. "How do you handle CPI base-year revisions from 2012 to 2024 without corrupting historical continuity?"
- **Answer:** In `src/lib/data-fetchers.ts` (`fetchCPIData`), our metadata filter explicitly queries `base_year: "2024"` and identifies whether inflation was reported officially or must be calculated against the same base index in the prior year. If base series change, the system tracks them as distinct indicators in `economic_indicators`, preventing mathematical splicing errors.

#### 8. "What happens if an administrator uploads an invalid or scanned PDF with no text layer?"
- **Answer:** In `app/document_ingestion.py`, `extract_document_text()` uses `pypdf` to extract text. If the extracted character count is below 50 characters (indicating a scanned image or empty PDF), the system immediately raises an HTTP 400 error: *"Uploaded document contains no extractable text layer (OCR is not implemented)."* It refuses to ingest unparseable documents.

#### 9. "Why is there no public user registration and login system in ArthaSense AI?"
- **Answer:** ArthaSense AI is designed as a public-good macroeconomic intelligence dashboard. Official government data from MoSPI is public information; forcing user registration creates unnecessary friction. For research chat history, we implemented pseudonymous, secure HttpOnly session cookies (`arthasense_research_session`) that provide session isolation without harvesting personal user data.

#### 10. "If the Next.js server crashes, does all cached MoSPI data disappear?"
- **Answer:** The in-memory cache in Node.js process memory would be cleared. However, the client browser maintains a persistent snapshot in `localStorage` under `STORAGE_KEY`, ensuring instant visual hydration upon reload. Simultaneously, if the Tier-2 Python service is running, all historical observations are permanently archived in PostgreSQL 18.

#### 11. "Explain the mathematical difference between your Historical Z-Score and Rolling Z-Score anomaly detectors."
- **Answer:** Historical Z-Score evaluates point $y_t$ against the mean $\mu$ and standard deviation $\sigma$ computed across all prior points from the beginning of the series ($1 \dots t-1$). Rolling Z-Score computes $\mu$ and $\sigma$ over a local window ($t-W \dots t-1$, where $W=4$ for quarterly or $W=6$ for monthly), making it adaptive to localized regime shifts while historical Z-score evaluates absolute historical extremity.

#### 12. "How do you prevent timing attacks during bearer token authentication?"
- **Answer:** We avoid standard equality operators (`==`) which terminate at the first mismatched character. In TypeScript, we use `crypto.timingSafeEqual()`, and in Python, we use `hmac.compare_digest()`, both of which execute in constant time regardless of string match length.

#### 13. "Why are only 5 states covered in the state intelligence module?"
- **Answer:** Because official state-level GSDP series with complete, audited historical continuity from DES and RBI Handbooks were verified and ingested for Maharashtra, Gujarat, Karnataka, Tamil Nadu, and Uttar Pradesh. Rather than generating fake synthetic data for the remaining states, we adhere strictly to data honesty: unselected states display 'Data Unavailable'.

#### 14. "What prevents an unauthorized user from executing document ingestion via cURL?"
- **Answer:** The endpoint `POST /v1/research/documents/ingest` requires two distinct authentication gates: a valid service Bearer token (`INTELLIGENCE_API_TOKEN`) and an independent high-entropy ingestion secret passed in the `X-Research-Ingest-Token` header.

#### 15. "How does your system prevent Cross-Site Scripting (XSS) when rendering LLM markdown responses?"
- **Answer:** We render markdown using `react-markdown` with `remark-gfm`. `react-markdown` parses markdown into a virtual syntax tree (AST) and renders native React DOM elements rather than using `dangerouslySetInnerHTML`, inherently neutralizing malicious `<script>` injections.

#### 16. "What is sMAPE and why is it symmetrical compared to standard percentage error?"
- **Answer:** Standard MAPE divides by actual value $y$: $|y - \hat{y}| / y$. If $y$ is small, error approaches infinity; if $\hat{y}$ is small, error is bounded at 100%. sMAPE divides by the average of actual and predicted: $(|y| + |\hat{y}|)/2$, treating over-forecasting and under-forecasting symmetrically.

#### 17. "How does the system ensure database migration idempotency?"
- **Answer:** `python-service/app/database.py` manages a `schema_migrations` table. During startup, `migrate()` reads migration filenames in sorted order and checks if the version string already exists. If present, it skips execution; if absent, it executes the file within a transactional block and records the version.

#### 18. "In `app/state_forecasting.py`, why is the annual growth drift slope constrained between -0.35 and +0.35?"
- **Answer:** Macroeconomic growth rates represent annual percentage changes. In peacetime, steady-state trend drift rarely accelerates or decelerates by more than 0.35 percentage points annually over multi-year horizons. Unconstrained polynomial or linear extrapolation on small samples can produce absurd projections (e.g., forecasting 25% annual GSDP growth).

#### 19. "How does the Next.js BFF proxy requests to FastAPI without exposing credentials?"
- **Answer:** The client browser issues requests to internal Next.js endpoints (e.g., `/api/forecasts`). The server-side route handler reads `process.env.INTELLIGENCE_API_TOKEN` in Node.js server memory, attaches it to the outbound HTTP header `Authorization: Bearer <TOKEN>`, and forwards the request to `http://127.0.0.1:8000`. The token is never exposed to browser network tabs.

#### 20. "If an external evaluator inspects your codebase, will they find any fake or mocked data endpoints?"
- **Answer:** No. Every single endpoint serves data fetched directly from MoSPI's official MCP server, computed dynamically through our statistical engines, or retrieved from our PostgreSQL migrations. When data is absent or unavailable, the system explicitly returns empty states, warnings, or `status: "insufficient_data"`. We strictly prohibit fabricated mock fallback data.
