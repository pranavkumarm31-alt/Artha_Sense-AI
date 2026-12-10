# Section 11: Project Status, Limitations & Gaps — ArthaSense AI

This section provides an honest, rigorous audit distinguishing fully implemented features from partially implemented features, planned capabilities, known technical limitations, and future improvements. Adhering to strict academic standards, no non-functional or mock implementation is concealed.

---

## 11.1 Detailed Feature Implementation Matrix

| Module / Capability | Implementation Status | Ground Truth Implementation Details |
|---|---|---|
| **MoSPI MCP Integration** | **Fully Implemented** | Full SSE and JSON-RPC 2.0 client (`mcp-client.ts`), 4-step tool orchestration (`1_know` to `4_get_data`), automatic retry and error parsing. |
| **Server-Side In-Memory Cache** | **Fully Implemented** | 6-hour TTL cache (`mcp-cache.ts`) with fallback to stale observations if upstream MoSPI is down. |
| **National GDP & GVA Tracking** | **Fully Implemented** | Real GDP growth, constant vs current prices, sectoral GVA breakdown (Agriculture, Industry, Services), YoY table. |
| **CPI Inflation & RBI Band** | **Fully Implemented** | Headline retail inflation evaluated deterministically against RBI 4.0% ± 2.0% statutory band, official vs calculated inflation detection, 2024 revised base year. |
| **WPI Wholesale Inflation** | **Fully Implemented** | Major group tracking (Primary, Fuel, Manufactured), same-month prior-year YoY calculations. |
| **IIP Industrial Production** | **Fully Implemented** | Volume tracking across Mining, Manufacturing, and Electricity with sectoral weights. |
| **Econometric & ML Forecasting** | **Fully Implemented** | 6 models (Naive, Seasonal Naive, ARIMA, SARIMA, Random Forest, XGBoost), rolling-origin validation with MAE, RMSE, sMAPE metrics, and confidence intervals. |
| **Statistical Anomaly Detection** | **Fully Implemented** | 4 algorithms (Historical Z-score, Rolling Z-score, Scikit-Learn Isolation Forest, Seasonal Residuals), severity scoring (`low`, `medium`, `high`). |
| **Trend & Correlation Engine** | **Fully Implemented** | 3/6/12 moving averages, rolling volatility, Pearson correlation with fiscal-quarter resampling. |
| **Macroeconomic Impact Simulator** | **Fully Implemented** | Parameter sliders, OLS beta transmission matrix, scenario persistence in PostgreSQL (`economic_scenarios`), sensitivity analysis. |
| **State-Level GSDP Intelligence** | **Partially Implemented (Coverage Limited)** | Real historical GSDP and Theil-Sen robust forecasting implemented, but strictly limited to 5 powerhouse states (MH, GJ, KA, TN, UP). The other 23 states and 8 Union Territories show neutral boundary rendering with explicit "state data unavailable" status. |
| **AI Research Assistant (RAG)** | **Fully Implemented** | Hybrid evidence retrieval, strict citation validation `[S1]`, number extraction audit, session isolation, and deterministic rule-based briefing fallback. |
| **Document Upload & Ingestion** | **Partially Implemented (Admin CLI Only)** | PDF/text text extraction (`pypdf`), SHA-256 deduplication, and `.gov.in`/`.nic.in`/RBI domain checks are fully functional via the backend endpoint (`POST /v1/research/documents/ingest`), but **there is no public drag-and-drop web UI** for document uploads. |
| **User Authentication / Accounts** | **Planned / Deliberately Excluded** | No user registration or login system exists. Conversational state uses pseudonymous HttpOnly session cookies (`arthasense_research_session`). |
| **Automated Data Ingestion Daemon** | **Partially Implemented** | Ingestion pipeline exists (`/api/intelligence/ingest`), but requires manual HTTP trigger or an external cron runner; no built-in cron/celery scheduler process exists inside the application. |
| **Optical Character Recognition (OCR)**| **Not Implemented / Non-Functional** | Uploaded PDFs must contain an extractable digital text layer. Scanned document images or raster PDFs cannot be read (OCR engines like Tesseract are not integrated). |

---

## 11.2 Incomplete & Partially Implemented Features Explained

### 1. State Coverage Limitation (5 Covered vs. 31 Uncovered)
- **Reality:** Full GSDP time-series data from DES / RBI Handbooks is populated for Maharashtra (`MH`), Gujarat (`GJ`), Karnataka (`KA`), Tamil Nadu (`TN`), and Uttar Pradesh (`UP`).
- **Limitation:** National MoSPI releases do not serve real-time monthly CPI or IIP disaggregated at the state level through the current MCP catalog. Consequently, selecting non-covered states in `/states` explicitly renders an informative message: *"State-level disaggregated observations for this state are not yet available in the official catalog."* The system does not fabricate placeholder data.

### 2. Document Ingestion Web UI Absence
- **Reality:** The backend endpoint `POST /v1/research/documents/ingest` is fully functional and tested.
- **Limitation:** To prevent arbitrary malicious uploads from public visitors, the web interface intentionally does not provide a public "Upload Document" form. Document ingestion must be conducted via administrative cURL/PowerShell requests passing the secret `RESEARCH_INGEST_TOKEN`.

### 3. Local LLM Dependency
- **Reality:** If neither Ollama nor an OpenAI-compatible API key is active, the AI Research Assistant gracefully switches to its built-in rule synthesizer (`synthesize_intelligent_grounded_answer`).
- **Limitation:** While the rule synthesizer produces structured comparisons for IIP sectors, CPI trends, and GDP GVA, it cannot answer arbitrary free-form non-macroeconomic questions without a live LLM endpoint.

---

## 11.3 Known Technical Limitations

1. **Non-Real-Time Data Publishing Frequency:**
   - Official macroeconomic indicators in India are published with a time lag (e.g., CPI inflation for a month is published around the 12th of the subsequent month; GDP is published approximately 60 days after the quarter closes).
   - The dashboard reflects the *latest available official release*, not a live tick-by-tick market feed.
2. **In-Memory Cache Volatility:**
   - Next.js server-side cache resides in Node.js process memory. Restarting the Next.js process purges the in-memory cache, requiring a fresh handshake with MoSPI upon the first inbound request.
3. **No Vector Index Extension (pgvector) in PostgreSQL:**
   - Embeddings are stored as native PostgreSQL `JSONB` arrays, and cosine similarity is computed in Python memory. While fast for datasets under 10,000 document chunks, scaling to millions of chunks would necessitate adding the `pgvector` extension and HNSW indexing.

---

## 11.4 Future Engineering Roadmap

1. **Expansion of Sub-National Series:** Integrate State Directorate of Economics and Statistics (DES) feeds for all 28 states and 8 Union Territories.
2. **Automated Background Ingestion Worker:** Introduce a Celery / APScheduler daemon to automatically poll MoSPI on official release calendar dates (e.g., 12th and 31st of each month).
3. **Deep Learning Forecasting Extensions:** Implement Temporal Fusion Transformers (TFT) and N-BEATS using PyTorch Forecasting once historical sample depth exceeds 100 quarterly observations.
4. **Administrative Web Console:** Develop an authenticated administrative portal with 2FA for operators to upload PDF press releases and monitor system health.
5. **Interactive Policy Optimization:** Implement Reinforcement Learning from Human Feedback (RLHF) or linear programming solvers to recommend optimal policy rate adjustments for target inflation trajectories.
