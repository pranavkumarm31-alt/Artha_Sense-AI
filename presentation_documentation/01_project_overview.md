# Section 1: Project Overview — ArthaSense AI

## 1.1 Problem Statement

India is one of the world's fastest-growing major economies, yet policymakers, financial analysts, enterprise leaders, and academic researchers face significant structural bottlenecks when accessing and interpreting official macroeconomic data:

1. **Data Fragmentation and Inaccessibility:** Official macroeconomic datasets in India are distributed across multiple government bodies—including the **Ministry of Statistics and Programme Implementation (MoSPI)**, the **Office of the Economic Adviser (Department for Promotion of Industry and Internal Trade - DPIIT)**, and the **Reserve Bank of India (RBI)**. Historically, these data releases have been locked in static PDF press releases, tabular web pages, or disparate portal downloads without a unified programmatic API.
2. **Frequency Mismatch and Calendar-Fiscal Discrepancies:** Indian macroeconomic indicators operate on differing temporal cycles and calendar standards:
   - **Gross Domestic Product (GDP)** and **Gross Value Added (GVA)** are published on a **Quarterly** basis following the Indian Fiscal Year cycle (April to March: Q1 = Apr–Jun, Q2 = Jul–Sep, Q3 = Oct–Dec, Q4 = Jan–Mar).
   - **Consumer Price Index (CPI)**, **Wholesale Price Index (WPI)**, and **Index of Industrial Production (IIP)** are published **Monthly** using calendar months.
   - Comparing cross-frequency series (e.g., quarterly GDP growth versus monthly IIP manufacturing or monthly CPI) often leads to naive errors, incorrect temporal alignment, or fabricated interpolation.
3. **Black-Box AI Hallucinations in Financial Research:** Modern Large Language Models (LLMs) frequently hallucinate macroeconomic figures, misquote policy interest rates, mix up base years (such as confusing the CPI 2012 base series with the official 2024 revised series), or attribute fabricated numbers to official sources. High-stakes financial and economic policy decisions cannot rely on ungrounded generative AI.
4. **Lack of Automated Econometric Validation:** Raw indicator numbers lack contextual interpretation. Non-expert users cannot readily identify whether a 7.2% GDP growth rate or a 5.1% CPI inflation rate represents a statistically significant anomaly, whether inflation is breaching the RBI's statutory **4.0% ± 2.0%** tolerance band, or how an oil price shock transmits across primary wholesale commodities to retail consumer baskets.
5. **Absence of State-Level Disaggregation:** Macroeconomic analyses typically focus solely on national aggregates. However, India's economic growth is heavily concentrated across powerhouse state economies (such as Maharashtra, Gujarat, Karnataka, Tamil Nadu, and Uttar Pradesh), each exhibiting divergent industrial structures, growth trajectories, and fiscal profiles.

---

## 1.2 Motivation

The Government of India's National Statistical Office (NSO) within MoSPI introduced the **eSankhyiki Model Context Protocol (MCP)** server (`https://mcp.mospi.gov.in/`), making official government statistical indicators accessible through the open standard **Model Context Protocol (MCP)**. 

**ArthaSense AI** was motivated by the imperative to transform this raw, machine-readable official data stream into an **institutional-grade, interactive, and transparent Economic Intelligence and Decision Support Platform**. The core philosophy guiding ArthaSense AI is **absolute data integrity**:
- **Never fabricate or interpolate official government statistics.**
- **Acknowledge data gaps honestly** (marking datasets as `LIVE`, `UPDATING`, `STALE`, or `OFFLINE`).
- **Ground all AI outputs with verifiable mathematical proofs, explicit citations, and statistical bounds.**
- **Provide transparent econometric modeling** (ARIMA, SARIMA, Random Forest, XGBoost, Isolation Forests, and OLS transmission matrices) with chronological out-of-sample backtesting rather than opaque black-box claims.

---

## 1.3 Objectives

The primary academic and engineering objectives of ArthaSense AI are:

1. **Direct MCP Protocol Integration:** Establish an official server-side client adhering to the MoSPI MCP four-step tool invocation pipeline (`1_know_about_mospi_api` $\rightarrow$ `2_get_indicators` $\rightarrow$ `3_get_metadata` $\rightarrow$ `4_get_data`) with in-memory caching to prevent upstream server exhaustion.
2. **Comprehensive National Indicator Tracking:** Provide deep, multi-dimensional tracking of India's core macroeconomic pillars:
   - **GDP / GVA:** Real GDP growth, GVA sectoral growth (Agriculture, Industry, Services), and nominal GDP.
   - **CPI Retail Inflation:** Headline CPI combined, group-level indices (Food, Fuel, Housing, Clothing), official vs. calculated inflation tracking against the RBI Flexible Inflation Targeting (FIT) band.
   - **WPI Wholesale Inflation:** Major commodity groups (Primary Articles, Fuel & Power, Manufactured Products) with exact same-month prior-year YoY calculations.
   - **IIP Industrial Production:** Sectoral output volume (Mining, Manufacturing, Electricity) and growth rates.
3. **Multi-Model Econometric and Machine Learning Forecasting:** Implement six distinct forecasting models (`naive`, `seasonal_naive`, `arima`, `sarima`, `random_forest`, `xgboost`) with rolling-origin walk-forward cross-validation, reporting out-of-sample validation metrics (MAE, RMSE, sMAPE, directional accuracy) and confidence/prediction intervals.
4. **Statistical Anomaly Detection:** Implement unsupervised statistical and machine learning anomaly detection routines (Historical Z-Score, Rolling Z-Score, Scikit-Learn Isolation Forest, and Seasonal Residual Decomposition) to detect structural breaks and extreme volatility.
5. **Macroeconomic Impact Simulation & Policy Decision Support:** Build an empirical macroeconomic shock simulator using historical covariance and OLS elasticity matrices ($\beta = \text{Cov}(X,Y)/\text{Var}(X)$) to model how exogenous changes in GDP, inflation, or interest rates transmit across indicators.
6. **State-Level Economic Intelligence:** Ingest verified Gross State Domestic Product (GSDP) historical data for India's top state economies (MH, GJ, KA, TN, UP) with Theil-Sen outlier-robust trend forecasting and interactive Survey of India SVG boundary mapping.
7. **Grounded AI Economic Research Assistant:** Develop a Retrieval-Augmented Generation (RAG) agent that retrieves structured database evidence and versioned official document chunks, enforcing sentence-level citation mapping (`[S1]`, `[S2]`) and numeric verification against retrieved context, backed by a deterministic briefing fallback when external LLM endpoints are unreachable.

---

## 1.4 Proposed Solution

ArthaSense AI delivers a full-stack, dual-engine architecture:

```
[ MoSPI MCP Server ] (mcp.mospi.gov.in)
        │ (SSE / JSON-RPC 2.0)
        ▼
[ Next.js 15 Server (App Router) ] ── (In-Memory 6h TTL Cache)
   ├── Web UI (React 19, Tailwind CSS, Recharts, Framer Motion)
   ├── Public Indicator APIs (/api/gdp, /api/cpi, /api/wpi, /api/iip, /api/summary)
   └── Secure Internal Gateway (Bearer Token / Cookie Session Management)
        │
        ▼ (HTTP REST / Bearer Auth)
[ FastAPI Intelligence Service (Python 3.11) ]
   ├── Econometric & ML Engine (Statsmodels, Scikit-Learn, XGBoost)
   ├── RAG Engine (PDF Chunking, Embeddings, Cosine Ranking, LLM Provider)
   └── Empirical Decision Support & Anomaly Engine
        │
        ▼ (Native psycopg3 Connection Pool)
[ PostgreSQL 18 Database (Docker / Bare Metal) ]
   ├── Versioned Migrations (001 - 008)
   ├── Historical Economic Observations & Provenance Logs
   ├── Model Registry & Backtest Metrics
   ├── Anomaly Detections & Scenarios
   └── Document Chunks & Research Conversations
```

The system operates in two flexible tiers:
- **Tier 1 (Core Dashboard):** Fully autonomous Next.js application that fetches, validates, calculates, and visualizes live MoSPI data without requiring a database or external API keys.
- **Tier 2 (Intelligence Platform):** Optional Python FastAPI service and PostgreSQL 18 database that unlock persistent time-series archiving, ML forecasting, statistical anomaly detection, scenario stress-testing, state economic modeling, and grounded research assistance.

---

## 1.5 Target Users

1. **Economic Policy Analysts & Government Advisors:** To monitor national and sub-national economic health, verify inflation alignment with RBI statutory mandates, and model hypothetical policy shocks.
2. **Financial Analysts, Fund Managers & Equity Researchers:** To evaluate macro headwinds, sector-specific industrial output trends (mining, manufacturing, electricity), and producer-to-consumer price transmission dynamics.
3. **Academic Researchers & Economists:** To access verified historical time series, inspect out-of-sample forecast accuracy metrics, review statistical anomaly logs, and query official reports with exact citation provenance.
4. **Corporate Strategy Executives:** To stress-test business plans against inflation scenarios, evaluate state-level GSDP growth trajectories, and anticipate supply-chain/cost pressures.
5. **Journalists & Public Policy Students:** To explore India's macroeconomic data through an accessible, institutional-grade visual interface with clear explanatory tooltips and zero black-box bias.

---

## 1.6 Main Features (At a Glance)

| Feature Module | Verification Status | Primary Technology | Core Capabilities |
|---|---|---|---|
| **Executive Overview** | **Fully Implemented** | Next.js, React 19, Recharts | Macroeconomic KPI cards, deterministic economic pulse against RBI 4% ± 2% band, multi-series trend grid, data freshness pills. |
| **GDP / GVA Analytics** | **Fully Implemented** | Next.js, MoSPI MCP NAD | Real GDP growth, constant vs current prices, sectoral GVA breakdown (Agriculture, Industry, Services), YoY table. |
| **CPI Inflation Tracking** | **Fully Implemented** | Next.js, MoSPI MCP PSD | Monthly CPI headline inflation, official vs calculated badges, group breakdown (Food, Fuel, Housing, Clothing), base year 2024. |
| **WPI Inflation Tracking** | **Fully Implemented** | Next.js, DPIIT / MoSPI | Monthly wholesale price index, major group tracking (Primary, Fuel, Manufactured), YoY inflation computed from prior-year indices. |
| **IIP Industrial Production** | **Fully Implemented** | Next.js, MoSPI MCP ISW | Mining, Manufacturing, Electricity volume indices, sectoral weight breakdown, monthly growth rate tracking. |
| **Econometric Forecasting** | **Fully Implemented** | FastAPI, Statsmodels, Scikit-Learn, XGBoost | 6 models (Naive, Seasonal Naive, ARIMA, SARIMA, Random Forest, XGBoost), rolling-origin validation, MAE/RMSE/sMAPE metrics. |
| **Statistical Anomaly Detection** | **Fully Implemented** | FastAPI, Scikit-Learn, Statsmodels | Historical Z-Score, Rolling Z-Score, Isolation Forest, Seasonal Residual Decomposition, severity triage (Low/Medium/High). |
| **Trend & Correlation Analysis** | **Fully Implemented** | FastAPI, Pandas, NumPy | 3/6/12-period moving averages, rolling volatility, Pearson correlation with fiscal-quarter alignment, deterministic insight generation. |
| **Policy Shock Simulator** | **Fully Implemented** | FastAPI, NumPy, PostgreSQL | Custom macroeconomic scenario builder, empirical elasticity transmission matrix, sensitivity analysis, scenario comparison. |
| **State Economic Intelligence** | **Fully Implemented** | FastAPI, D3-Geo, TopoJSON | Genuine GSDP data for 5 major states (MH, GJ, KA, TN, UP), Theil-Sen robust slope forecasting, interactive SVG state map. |
| **AI Research Assistant** | **Fully Implemented** | FastAPI, RAG, Ollama / OpenAI / Deterministic Engine | Multi-source hybrid retrieval, strict citation verification `[S1]`, numeric token validation, document ingestion, session isolation. |
| **Client Preferences** | **Fully Implemented** | React 19, LocalStorage | Light/Dark theme switching with blocking script flash prevention, auto-refresh intervals (15m, 1h, 6h), comfortable/compact density. |

---

## 1.7 Real-World Applications

1. **Central Banking & Monetary Policy Review:** Evaluating whether core and food inflation dynamics warrant policy repo rate adjustments under the Reserve Bank of India's statutory Flexible Inflation Targeting framework.
2. **Corporate Supply Chain Cost Forecasting:** Combining WPI Primary Articles and Fuel inflation with IIP Manufacturing trends to project quarterly raw material and energy cost inflation for industrial manufacturers.
3. **State Investment Promotion & Fiscal Planning:** Benchmarking state-level GSDP trajectories (e.g., comparing Maharashtra's manufacturing resilience against Tamil Nadu's industrial output) to allocate capital expenditure and evaluate sub-national tax buoyancy.
4. **Institutional Macro Diligence:** Validating corporate earnings growth estimates against sector-level Gross Value Added (GVA) and Industrial Production volume data rather than relying on ungrounded media projections.
5. **Audit-Proof Academic Research:** Utilizing version-controlled, SHA-256 hashed government report citations and reproducible out-of-sample model backtests for peer-reviewed econometric literature.
