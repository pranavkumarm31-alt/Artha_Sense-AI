# Section 4: Frontend Analysis — ArthaSense AI

The frontend of ArthaSense AI is built with **Next.js 15 (App Router)** and **React 19**, engineered to deliver an institutional, data-dense, and highly accessible user interface. This section provides an exhaustive analysis of all pages, components, state management workflows, and client-side data pipelines.

---

## 4.1 Routing Architecture

The application adopts the Next.js 15 App Router standard under `src/app/`. Navigation is organized into four logical clusters:
1. **Overview & National Indicators:** `/`, `/indicators/gdp`, `/indicators/cpi`, `/indicators/wpi`, `/indicators/iip`
2. **Analytics Subsystem:** `/analysis`, `/forecasting`, `/anomalies`
3. **Decision Support Subsystem:** `/states`, `/simulator`, `/risk`, `/insights`
4. **Knowledge & Configuration:** `/research`, `/settings`

```
src/app/
├── layout.tsx                     # Root HTML shell, blocking theme script, ThemeProvider, Sonner Toaster
├── globals.css                    # Design tokens, surface variables, tabular-nums utility
├── page.tsx                       # Executive Macro Dashboard (/)
├── indicators/
│   └── [indicator]/
│       └── page.tsx               # Dedicated indicator deep-dive (/indicators/gdp, cpi, wpi, iip)
├── analysis/
│   └── page.tsx                   # Trend decomposition, growth series, and co-movement (/analysis)
├── forecasting/
│   └── page.tsx                   # Multi-model econometric & ML forecasting suite (/forecasting)
├── anomalies/
│   └── page.tsx                   # Statistical anomaly timeline & detail drawer (/anomalies)
├── states/
│   └── page.tsx                   # State-level GSDP intelligence & SVG map (/states)
├── simulator/
│   └── page.tsx                   # Macroeconomic impact simulator & scenario builder (/simulator)
├── risk/
│   └── page.tsx                   # Sectoral risk assessment & vulnerability matrices (/risk)
├── insights/
│   └── page.tsx                   # Cross-indicator policy insights & briefings (/insights)
├── research/
│   └── page.tsx                   # Grounded AI research assistant chat interface (/research)
└── settings/
    └── page.tsx                   # Client preferences, density, and auto-refresh intervals (/settings)
```

---

## 4.2 Detailed Page-by-Page Analysis

### 1. Executive Dashboard (`src/app/page.tsx`)
- **Route:** `/`
- **Purpose:** Central command center delivering a real-time pulse of the Indian economy.
- **Key Visual Elements:**
  - **Macroeconomic KPI Cards:** Displays Real GDP Growth (QoQ/YoY), Headline CPI Inflation, WPI Inflation, and IIP Growth with sparklines and polarity indicators.
  - **Macroeconomic Pulse & Policy Stance:** A deterministic evaluation block that benchmarks current retail inflation against the **Reserve Bank of India (RBI) Flexible Inflation Targeting statutory band (4.0% ± 2.0%)**. It flags whether inflation is safely anchored inside the 2%–6% band, breaching the 6% upper tolerance threshold, or signaling deflationary risks below 2%.
  - **Multi-Series Trend Grid:** Interactive Recharts visualizers for GDP, CPI, WPI, and IIP with shared time-range presets (`1Y`, `3Y`, `All`).
  - **Data Synchronization Banner:** Alerts the user if any individual upstream dataset encountered synchronization errors or is running on cached observations.
- **Data Hook:** Uses `useIndicatorData()` from `IndicatorDataProvider`.

### 2. Dedicated Indicator Deep-Dives (`src/app/indicators/[indicator]/page.tsx`)
- **Route:** `/indicators/gdp`, `/indicators/cpi`, `/indicators/wpi`, `/indicators/iip`
- **Purpose:** Granular inspection of a single official time-series.
- **Parameters:** Dynamic route parameter `[indicator]` resolved via React 19's `use(params)`.
- **Specialized Indicator Features:**
  - **GDP:** Sectoral Gross Value Added (GVA) breakdown at constant 2011-12 prices across Agriculture, Industry, and Services; constant vs. current prices table.
  - **CPI:** Retail inflation with statutory RBI reference line at 4.0% and shaded tolerance band (2%–6%); group breakdown for Food & Beverages, Fuel & Light, Housing, and Clothing & Footwear; official vs. calculated indicator badges.
  - **WPI:** Producer and wholesale price indices across Major Groups: Primary Articles (22.62% weight), Fuel & Power (13.15%), and Manufactured Products (64.23%); YoY calculation footnotes.
  - **IIP:** Physical volume tracking across Mining (14.37%), Manufacturing (77.63%), and Electricity (7.99%); sectoral growth rates.
  - **Tabular Data View:** Full interactive data table (`DataTable`) with sortable columns, sticky headers, and CSV export capabilities.

### 3. Economic Trend Analysis (`src/app/analysis/page.tsx`)
- **Route:** `/analysis`
- **Purpose:** Statistical decomposition of historical series without data interpolation.
- **Key Components:**
  - Moving Average Smoother: Configurable 3-period, 6-period, and 12-period moving averages.
  - Rolling Volatility Visualizer: Standard deviation rolling windows illustrating market turbulence.
  - Correlation Matrix: Bivariate Pearson correlation coefficients aligning monthly and quarterly frequencies via April-March fiscal quarter resampling.

### 4. Macroeconomic Forecasting Suite (`src/app/forecasting/page.tsx`)
- **Route:** `/forecasting`
- **Purpose:** Interactive machine learning and econometric forecasting dashboard.
- **Sub-Tabs:**
  - **Model Forecasts (`ForecastDashboard`):** Allows selecting an indicator and model (`naive`, `seasonal_naive`, `arima`, `sarima`, `random_forest`, `xgboost`) and forecast horizon (1 to 12 periods). Visualizes forward projections alongside historical series and 80%/95% confidence intervals.
  - **Model Comparison Table:** Side-by-side performance benchmarking displaying out-of-sample backtest metrics: Mean Absolute Error (MAE), Root Mean Squared Error (RMSE), symmetric Mean Absolute Percentage Error (sMAPE), and Directional Accuracy.
  - **Predictive Horizons (`DecisionSupportDashboard` with `initialSubTab="predictive"`):** Comprehensive multi-horizon economic projections.

### 5. Statistical Anomaly Detection (`src/app/anomalies/page.tsx`)
- **Route:** `/anomalies`
- **Purpose:** Unsupervised detection and triage of historical macroeconomic anomalies.
- **Key Components (`src/components/anomaly-dashboard.tsx`):**
  - **Summary Metric Counters:** Total anomalies detected, categorized into High, Medium, and Low severity counts.
  - **Interactive Anomaly Timeline:** Scatter/bubble timeline plotting deviations over time.
  - **Detection Algorithm Selector:** Filters anomalies by algorithm: Historical Z-Score, Rolling Z-Score, Isolation Forest, or Seasonal Residual Decomposition.
  - **Anomaly Detail Slide-Over Drawer:** Displays standard deviation distance, percentage deviation, and automated plain-language explanations.

### 6. State-Level Economic Intelligence (`src/app/states/page.tsx`)
- **Route:** `/states`
- **Purpose:** Sub-national GSDP trajectory analysis and econometric forecasting for India's powerhouse states.
- **Key Components (`src/components/decision-support/states-tab.tsx`):**
  - **Interactive India Boundary SVG Map (`src/components/data/india-state-map.tsx`):** Rendered via `d3-geo` and `topojson-client`. Highlights covered states (MH, GJ, KA, TN, UP) with sequential color ramps based on GSDP size or growth rates.
  - **State Comparison Engine:** Side-by-side comparison of annual GSDP growth, constant vs current values, and per-capita indicators.
  - **State Forecast Chart:** 1 to 3-year forward GSDP projections computed using Theil-Sen outlier-robust linear trend modeling.

### 7. Macroeconomic Impact Simulator (`src/app/simulator/page.tsx`)
- **Route:** `/simulator`
- **Purpose:** Scenario builder and policy stress-testing workbench.
- **Key Components (`src/components/decision-support/simulator-tab.tsx`):**
  - **Assumption Parameter Sliders:** Sliders for Real GDP Growth Change ($\pm 5\%$), CPI Inflation Change ($\pm 5\%$), WPI Inflation Change ($\pm 5\%$), IIP Output Change ($\pm 5\%$), and RBI Policy Repo Rate Change ($\pm 200 \text{ bps}$).
  - **Transmission Impact Cards:** Displays transmission outcomes across all macroeconomic indicators with direction arrows, estimated magnitude, and empirical elasticity notes.
  - **Scenario Management:** Save scenarios to database with custom names and types (`optimistic`, `baseline`, `pessimistic`, `custom`), reload saved scenarios, or execute side-by-side scenario comparisons.

### 8. Sectoral Risk Intelligence (`src/app/risk/page.tsx`)
- **Route:** `/risk`
- **Purpose:** Evaluates macroeconomic headwinds across six critical sectors of the Indian economy.
- **Sectors Monitored:** Agriculture, Manufacturing, Infrastructure, Services, Energy, and Banking & Finance.
- **Key Components (`src/components/decision-support/sectors-tab.tsx`, `risks-tab.tsx`):**
  - Vulnerability matrices rating each sector as *Resilient*, *Moderate*, or *Vulnerable*.
  - Supporting indicator breakdown detailing specific driver metrics (e.g., monsoon variability for Agriculture, fuel/input costs for Manufacturing).

### 9. AI Decision Insights (`src/app/insights/page.tsx`)
- **Route:** `/insights`
- **Purpose:** Executive briefings and cross-indicator synthesis.
- **Key Components (`src/components/decision-support/insights-tab.tsx`):**
  - Deterministic insight cards highlighting significant economic developments (e.g., growth-inflation divergences, industrial momentum shifts).
  - Explicit evidence tags showing source datasets, observation periods, and magnitude.

### 10. AI Economic Research Assistant (`src/app/research/page.tsx`)
- **Route:** `/research`
- **Purpose:** Conversational interface grounded strictly in official data and uploaded reports.
- **Key Components (`src/components/research-assistant.tsx`):**
  - **URL Query Pre-fill:** Reads `?q=` parameter to immediately trigger research questions from other dashboard tabs.
  - **Chat Thread & History Sidebar:** Lists past conversations scoped to the user's session cookie.
  - **Grounded Message Renderer:** Renders markdown using `react-markdown` and `remark-gfm`. Interactive `[S1]`, `[S2]` citation badges trigger the slide-over citations drawer.
  - **Evidence Drawer:** Shows the exact document title, source URL, publication date, and verbatim chunk text corresponding to any citation.
  - **Suggested Prompt Chips:** Instant prompts for common queries (e.g., *"Compare industrial sector performance across Mining, Manufacturing, and Electricity"*, *"What is the latest headline retail inflation trend?"*).

### 11. Client Preferences (`src/app/settings/page.tsx`)
- **Route:** `/settings`
- **Purpose:** Client-side personalization stored in browser `localStorage`.
- **Options:**
  - Color Theme: System, Light, Dark.
  - Auto-Refresh Interval: 15 minutes, 1 hour, 6 hours, or Off.
  - Display Density: Comfortable (default) or Compact (denser data tables and smaller card padding).
  - Reduced Motion: Disables Framer Motion animations for accessibility.

---

## 4.3 Component Library Architecture

The project maintains a disciplined component hierarchy:

```
src/components/
├── ui/                     # Primitives (Radix UI wrappers + Tailwind)
│   ├── button.tsx          # Variants: primary, secondary, outline, ghost, destructive
│   ├── card.tsx            # Institutional card surface, header, content, footer
│   ├── dialog.tsx          # Accessible modal dialog with focus trap
│   ├── input.tsx           # Form inputs with focus rings
│   ├── select.tsx          # Dropdown selectors with keyboard navigation
│   ├── tabs.tsx            # Accessible tab lists and content panels
│   ├── tooltip.tsx         # Hover tooltips with collision detection
│   ├── switch.tsx          # Toggle switches
│   └── skeleton.tsx        # Base animated shimmer skeleton
├── data/                   # Data-presentation components
│   ├── kpi-card.tsx        # Metric display with trend arrow, sparkline, and polarity
│   ├── chart-card.tsx      # Standardized chart container with title, controls, status
│   ├── data-table.tsx      # Sortable, accessible table with sticky header
│   ├── status-pill.tsx     # LIVE / UPDATING / STALE / OFFLINE freshness pills
│   ├── source-badge.tsx    # Official / Calculated / Model source provenance badges
│   ├── severity-badge.tsx  # Low / Medium / High anomaly badges
│   └── india-state-map.tsx # D3-Geo SVG map of India
├── charts/                 # Indicator-specific Recharts implementations
│   ├── gdp-chart.tsx       # Quarterly GDP & GVA growth bars
│   ├── cpi-chart.tsx       # CPI inflation line with RBI 4% ± 2% band
│   ├── wpi-chart.tsx       # WPI multi-group lines
│   └── iip-chart.tsx       # IIP sectoral index curves
├── layout/                 # Shell scaffolding
│   ├── app-shell.tsx       # Master two-column shell
│   ├── sidebar.tsx         # Collapsible navigation sidebar
│   └── top-bar.tsx         # Top bar with status, refresh, and theme toggle
├── providers/              # Global React Context providers
│   ├── indicator-data-provider.tsx # Core MoSPI time-series cache & fetcher
│   └── settings-provider.tsx       # Local user preferences
└── decision-support/       # Modular tabs for the decision support system
```

---

## 4.4 State Management Strategy

ArthaSense AI avoids heavy global state management libraries (like Redux or Zustand) in favor of **focused, highly performant native React patterns**:

### 1. Global Macro Data State (`IndicatorDataProvider`)
Located in `src/components/providers/indicator-data-provider.tsx`:
- **State Structure:**
  ```typescript
  interface DashboardData {
    gdp: GDPDataPoint[] | null;
    cpi: CPIDataPoint[] | null;
    wpi: WPIDataPoint[] | null;
    iip: IIPDataPoint[] | null;
    summary: SummaryStats | null;
  }
  ```
- **Lifecycle & Hydration:**
  1. On initial mount, attempts to read cached data from `localStorage` under `STORAGE_KEY = "artha-sense-mospi-dashboard-v3"`. This ensures immediate visual rendering without a blank loading screen.
  2. Simultaneously triggers an asynchronous parallel fetch (`Promise.allSettled`) across `/api/gdp`, `/api/cpi`, `/api/wpi`, `/api/iip`, and `/api/summary`.
  3. Updates state with fresh official observations and writes the updated payload back to `localStorage`.
  4. Automatically sets up an interval timer based on `refreshIntervalMinutes` (default: 360 minutes / 6 hours).

### 2. User Preferences State (`SettingsProvider`)
Located in `src/components/providers/settings-provider.tsx`:
- Synchronizes theme (`light`, `dark`, `system`), density (`comfortable`, `compact`), and reduced motion settings with `localStorage`.

### 3. Isolated Component State
Complex interactive features (e.g., scenario sliders in `SimulatorTab`, model selection in `ForecastDashboard`, chat messages in `ResearchAssistant`) maintain localized `useState` and `useCallback` hooks. This isolates re-renders to the active component tree.

---

## 4.5 Client-to-API Integration & Error Handling

All client API calls are routed through internal relative paths (e.g., `/api/gdp`, `/api/decisions/simulate`) rather than calling external backend ports directly.

### Robust Client Error Handling:
1. **Graceful Degradation:** If an endpoint fails (e.g., 503 Service Unavailable when the Python service is offline), the UI renders an `EmptyState` or `ErrorState` component (`src/components/data/empty-state.tsx`) with a descriptive message and retry button.
2. **Warning Aggregation:** Partial failures (e.g., 3 out of 4 MoSPI datasets succeeded, but WPI timed out) are captured in `datasetWarnings` and displayed in an amber notification banner without breaking the surviving charts.
3. **Freshness Tracking:** The `StatusPill` component inspects the timestamp of the last successful fetch. If data is older than the TTL or fetched from cache during an upstream error, the pill transitions to `STALE` with a clear explanation tooltip.

---

## 4.6 Authentication Flow (Frontend Perspective)

The frontend intentionally has **no public user login or password registration forms**. This design reflects its institutional intelligence dashboard nature:
- **Public Dashboard Tier:** Access to official MoSPI data, charts, and calculations requires zero login.
- **Session-Based Pseudonymous Isolation:** For conversational history in the AI Research Assistant, the client relies on an **HttpOnly session cookie** (`arthasense_research_session`) automatically issued by the Next.js API server. The browser simply includes this cookie in same-origin requests; no tokens are stored in `localStorage` or exposed to JavaScript.
- **Administrative Token Passing:** Ingestion of new data (`/api/intelligence/ingest`) is restricted to server-to-server operations or command-line operators passing a Bearer token.
