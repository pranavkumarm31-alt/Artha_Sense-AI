# Section 3: Technology Stack — ArthaSense AI

Every technology in the ArthaSense AI platform was selected to satisfy institutional performance, mathematical accuracy, security, and developer ergonomics. Below is the comprehensive breakdown of every language, library, database, protocol, and tool used across the project.

---

## 3.1 Core Languages & Runtime Environments

### 1. TypeScript (v5.7.2)
- **What it is:** A strongly typed programming language that builds on JavaScript by adding static type definitions.
- **Why it is used:** Macroeconomic time-series datasets involve complex schemas, differing frequency keys, and optional fields. TypeScript eliminates entire classes of runtime errors (such as accessing undefined fiscal quarters or null index values) during build time.
- **Where it is used:** Across the entire frontend and Next.js server tier (`src/**/*.ts`, `src/**/*.tsx`).
- **Specific responsibility:** Enforces strict domain typing for data points (`GDPDataPoint`, `CPIDataPoint`, `WPIDataPoint`, `IIPDataPoint`), MCP protocol payloads, and React component props.

### 2. Node.js (v20+ / v24.11.1) & Bun (v1.0+)
- **What it is:** Node.js is the asynchronous event-driven JavaScript runtime; Bun is an ultra-fast JavaScript package manager, bundler, and runtime.
- **Why it is used:** Bun provides sub-second dependency installation, rapid script execution, and seamless TypeScript compatibility. Node.js powers the underlying server execution environment.
- **Where it is used:** Project root runtime environment (`package.json`, `bun.lock`).
- **Specific responsibility:** Managing project packages, executing development servers (`next dev --turbopack`), and building production bundles (`next build`).

### 3. Python (v3.11.9)
- **What it is:** A high-level, interpreted programming language renowned for numerical computing, data science, and machine learning.
- **Why it is used:** Python offers the gold-standard ecosystem for econometrics (Statsmodels), machine learning (Scikit-Learn, XGBoost), numerical array manipulation (NumPy, Pandas), and modern asynchronous web APIs (FastAPI).
- **Where it is used:** The entire intelligence and analytics service (`python-service/**/*.py`).
- **Specific responsibility:** Executing time-series forecasting, statistical anomaly detection, correlation analysis, document ingestion, and RAG retrieval pipelines.

---

## 3.2 Frontend Framework & UI Libraries

### 4. Next.js 15 (v15.1.0 - App Router with Turbopack)
- **What it is:** The leading React framework for production full-stack web applications, offering server components, streaming SSR, and serverless API route handlers.
- **Why it is used:** App Router provides robust file-system routing, server-side data fetching without exposing upstream APIs to the browser, and Turbopack for near-instantaneous development feedback.
- **Where it is used:** `src/app/`, `src/app/api/`.
- **Specific responsibility:** Rendering the dashboard views, managing server-side caching, and operating as a secure Backend-for-Frontend (BFF) proxy to MoSPI and the Python API.

### 5. React 19 (v19.0.0)
- **What it is:** The premier component-based UI library for declarative user interfaces.
- **Why it is used:** React 19 introduces modernized hook management (`useActionState`, `useOptimistic`, improved `Suspense` hydration), and seamless integration with Next.js 15.
- **Where it is used:** All interactive client components across `src/components/` and `src/app/`.
- **Specific responsibility:** Managing reactive view states, tabs, interactive tooltips, data table sorting, and form controls.

### 6. Tailwind CSS (v3.4.16)
- **What it is:** A utility-first CSS framework for rapid, composable UI styling.
- **Why it is used:** Enables consistent design systems via tokenized CSS variables (institutional Bloomberg/Linear aesthetic: `surface-1`, `surface-2`, `surface-3`, `brand`, `positive`, `negative`, `warning`) without bloated stylesheet bundles.
- **Where it is used:** `tailwind.config.ts`, `src/app/globals.css`, and throughout all JSX components via `className`.
- **Specific responsibility:** Implementing dark/light surface tokens, tabular number formatting (`font-mono tabular-nums`), responsive flex/grid layouts, and accessibility focus rings.

### 7. Framer Motion (v12.33.0)
- **What it is:** A production-ready motion library for React that simplifies animations and gesture handling.
- **Why it is used:** Provides smooth, GPU-accelerated micro-interactions (collapsible sidebar transitions, skeleton fades, modal dialog slide-ins) while respecting user accessibility settings (`prefers-reduced-motion`).
- **Where it is used:** `src/components/layout/sidebar.tsx`, `src/components/summary-cards.tsx`, `src/components/research-assistant.tsx`.
- **Specific responsibility:** Animating drawer transitions, tab indicator slides, and layout state shifts.

### 8. Recharts (v2.15.0)
- **What it is:** A composable charting library built on React components and D3.
- **Why it is used:** Enables declarative rendering of interactive time-series charts (LineChart, AreaChart, BarChart, RadarChart) with responsive containers, custom SVG axes, and hover tooltips.
- **Where it is used:** `src/components/charts/*` (`gdp-chart.tsx`, `cpi-chart.tsx`, `wpi-chart.tsx`, `iip-chart.tsx`) and `src/components/decision-support/*`.
- **Specific responsibility:** Rendering GDP quarterly growth bars, CPI inflation lines against the RBI 4% ± 2% target band, WPI multi-group trends, IIP sectoral volume trends, and forecast confidence intervals.

### 9. Radix UI Primitives (`@radix-ui/react-*`)
- **What it is:** Unstyled, accessible UI primitive components (Dialog, DropdownMenu, Popover, Select, Tabs, Tooltip, Switch, ScrollArea).
- **Why it is used:** Guarantees strict WAI-ARIA accessibility compliance, complete keyboard navigation, focus trapping, and screen-reader friendliness without imposing styling constraints.
- **Where it is used:** `src/components/ui/*` (`dialog.tsx`, `select.tsx`, `tabs.tsx`, `tooltip.tsx`, `switch.tsx`).
- **Specific responsibility:** Powering accessible dropdown selectors, scenario management dialogs, parameter sliders, and indicator information tooltips.

### 10. D3-Geo (v3.1.2) & TopoJSON-Client (v3.1.0)
- **What it is:** D3-Geo provides geographic path generators and projections; TopoJSON-Client decodes compact topological geographic data into standard GeoJSON.
- **Why it is used:** Enables lightweight, vector-sharp SVG rendering of official Survey of India sub-national boundaries directly inside the browser without requiring heavy external map tiles (such as Mapbox or Leaflet).
- **Where it is used:** `src/components/data/india-state-map.tsx` and `src/components/decision-support/states-tab.tsx`.
- **Specific responsibility:** Rendering the interactive map of India, highlighting powerhouse state economies (MH, GJ, KA, TN, UP) with sequential color ramps while styling unselected states in subtle neutral tones.

### 11. Lucide React (v1.77.0)
- **What it is:** A clean, consistent open-source icon library.
- **Why it is used:** Replaces informal emojis with crisp, institutional monochrome SVG icons.
- **Where it is used:** Across all UI views and sidebar navigation (`src/components/layout/sidebar.tsx`, `src/components/layout/top-bar.tsx`).
- **Specific responsibility:** Rendering visual iconography for economic indicators, refresh status, warnings, and navigation links.

### 12. Sonner (v2.0.8)
- **What it is:** An opinionated, beautifully styled toast notification component for React.
- **Why it is used:** Provides non-intrusive, stackable visual notifications for background processes (e.g., successful scenario save, data refresh complete, copy citation to clipboard).
- **Where it is used:** `src/app/layout.tsx`, `src/components/decision-support/simulator-tab.tsx`.
- **Specific responsibility:** Dispatching feedback toasts to users upon action completions or network errors.

### 13. React-Markdown (v10.1.0) & Remark-GFM (v4.0.1)
- **What it is:** React component to render Markdown text securely, paired with GitHub Flavored Markdown (tables, task lists, strikethrough).
- **Why it is used:** The AI Research Assistant returns cited analyses and briefings formatted in rich markdown with data tables.
- **Where it is used:** `src/components/research-assistant.tsx`.
- **Specific responsibility:** Parsing and safely rendering LLM responses, tables, bulleted takeaways, and interactive `[S1]` citation chips.

---

## 3.3 Backend & API Frameworks

### 14. FastAPI (v0.110+)
- **What it is:** A high-performance, modern Python web framework for building APIs based on standard Python type hints and ASGI.
- **Why it is used:** Delivers automatic OpenAPI documentation, lightning-fast asynchronous request handling via Starlette, and dependency-injection-based authentication.
- **Where it is used:** `python-service/app/main.py`.
- **Specific responsibility:** Exposing REST endpoints for forecasting, anomaly detection, scenario simulation, RAG research chat, and state intelligence.

### 15. Uvicorn (v0.27+)
- **What it is:** A lightning-fast ASGI web server implementation for Python based on uvloop and httptools.
- **Why it is used:** Serves the asynchronous FastAPI application with minimal latency and high concurrency.
- **Where it is used:** `python-service/app/main.py` entry point (`python -m uvicorn app.main:app --port 8000`).
- **Specific responsibility:** Handling incoming HTTP connections from the Next.js BFF server.

### 16. Pydantic (v2.6+)
- **What it is:** The most widely used data validation and serialization library for Python, powered by a compiled Rust core.
- **Why it is used:** Enforces strict payload contracts, automatic type coercion, and immediate descriptive errors for malformed inputs.
- **Where it is used:** `python-service/app/schemas.py`.
- **Specific responsibility:** Validating observation ingestion payloads, forecast request parameters, scenario assumptions, and research queries.

### 17. HTTPX (v0.27+)
- **What it is:** A fully featured HTTP client for Python 3 supporting synchronous and asynchronous APIs.
- **Why it is used:** Used for non-blocking asynchronous outbound HTTP calls to local Ollama endpoints, OpenAI APIs, and live contextual services.
- **Where it is used:** `python-service/app/llm_provider.py`, `python-service/app/embedding_service.py`, `python-service/app/web_search_service.py`.
- **Specific responsibility:** Communicating with LLM providers and fetching live currency exchange rates, weather, and news RSS feeds.

---

## 3.4 Database & Persistence

### 18. PostgreSQL 18
- **What it is:** An enterprise-grade, highly extensible open-source object-relational database system.
- **Why it is used:** Provides ACID transaction guarantees, robust JSONB support for semi-structured metadata and vector embeddings, advanced indexing (B-Tree, GIN), and check constraints.
- **Where it is used:** Application persistence layer, containerized via Docker (`postgres:18-alpine`) or hosted directly.
- **Specific responsibility:** Storing official time-series observations, model training runs, validation metrics, anomaly logs, research documents, and user scenarios.

### 19. psycopg3 (`psycopg[binary]>=3.1,<4`)
- **What it is:** The modern, redesigned PostgreSQL database adapter for Python.
- **Why it is used:** Provides native connection pooling, binary protocol speeds, automatic Python `dict` to PostgreSQL `JSONB` conversion, and explicit transaction control without the overhead of an ORM.
- **Where it is used:** `python-service/app/database.py`, `python-service/app/state_data.py`.
- **Specific responsibility:** Executing parameterized SQL queries, managing database connections, and running migration scripts.

---

## 3.5 Machine Learning & Econometric Libraries

### 20. Statsmodels (v0.14+)
- **What it is:** A leading Python module providing classes and functions for the estimation of statistical models, econometric tests, and statistical data exploration.
- **Why it is used:** Offers mathematically sound implementations of classical time-series models (ARIMA, SARIMA) and seasonal decomposition.
- **Where it is used:** `python-service/app/forecasting.py`, `python-service/app/anomaly_detection.py`.
- **Specific responsibility:** Fitting ARIMA/SARIMAX models, generating confidence intervals, and executing additive seasonal time-series decomposition.

### 21. Scikit-Learn (v1.4+)
- **What it is:** The premier Python machine learning library built on NumPy, SciPy, and matplotlib.
- **Why it is used:** Provides robust, optimized implementations of Random Forest Regressors, Isolation Forests, and feature transformers.
- **Where it is used:** `python-service/app/forecasting.py`, `python-service/app/anomaly_detection.py`.
- **Specific responsibility:** Training Random Forest multi-lag time-series forecasters and isolating unsupervised anomalies via `IsolationForest`.

### 22. XGBoost (v2.0+)
- **What it is:** An optimized distributed gradient boosting library designed to be highly efficient, flexible, and portable.
- **Why it is used:** Delivers cutting-edge regression performance on non-linear tabular time-series features (lags, rolling means, rolling volatility) with regularization to prevent overfitting.
- **Where it is used:** `python-service/app/forecasting.py`.
- **Specific responsibility:** Executing the gradient-boosted time-series regression pipeline (`xgboost_forecast`).

### 23. NumPy (v1.26+) & Pandas (v2.2+)
- **What it is:** NumPy is the fundamental package for scientific computing with multi-dimensional arrays; Pandas provides high-performance data manipulation structures (DataFrames).
- **Why it is used:** Facilitates vector math, moving averages, standard deviation windows, Pearson correlation matrices, and temporal resampling (`to_period('Q-APR')`).
- **Where it is used:** Across all computational modules in `python-service/app/`.
- **Specific responsibility:** Cleaning infinite/NaN values, aligning temporal series, computing rolling statistics, and calculating error metrics (MAE, RMSE, sMAPE).

### 24. PyPDF (v4+)
- **What it is:** A pure-Python PDF library capable of extracting text and metadata from PDF files.
- **Why it is used:** Allows ingesting official government gazettes, MoSPI press releases, and RBI policy reports into the research assistant without external binary dependencies.
- **Where it is used:** `python-service/app/document_ingestion.py`.
- **Specific responsibility:** Extracting text layers page-by-page from uploaded official PDF reports for sliding-window chunking.

---

## 3.6 Data Protocols, Quality & Tooling

### 25. Model Context Protocol (MCP) — MoSPI eSankhyiki
- **What it is:** An open protocol developed by Anthropic that standardizes how applications provide context and tools to agents and servers.
- **Why it is used:** Adopted officially by India's National Statistical Office (NSO) to serve macroeconomic datasets programmatically.
- **Where it is used:** `src/lib/mcp-client.ts`, `src/lib/data-fetchers.ts`.
- **Specific responsibility:** Establishing SSE sessions and executing JSON-RPC 2.0 tool calls (`1_know_about_mospi_api` through `4_get_data`) to fetch authoritative data.

### 26. Biome (v1.9.4)
- **What it is:** A high-performance, unified toolchain for web projects written in Rust, replacing ESLint and Prettier.
- **Why it is used:** Formats and lints the entire TypeScript codebase in milliseconds (`bun run lint`).
- **Where it is used:** `biome.json`, `package.json`.
- **Specific responsibility:** Enforcing code style, syntax correctness, import ordering, and static safety checks across the Next.js repository.

### 27. Pytest (v9.2.0)
- **What it is:** A mature, full-featured Python testing framework.
- **Why it is used:** Enables fixture-driven unit and integration testing of econometric functions, API schemas, and database transactions.
- **Where it is used:** `python-service/tests/*`.
- **Specific responsibility:** Running 84 automated regression tests covering forecasting accuracy, anomaly triage, schema contracts, and grounding validation.
