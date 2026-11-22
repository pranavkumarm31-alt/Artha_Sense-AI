# ArthaSense AI — UI/UX Redesign Implementation Plan

## 1. Baseline Audit & Ground Truth

### Environment & Toolchain
- **Package Manager:** Bun 1.4.5
- **Runtime:** Node.js v24.11.1
- **Framework:** Next.js 15.1.0 (App Router), React 19.0.0, TypeScript 5.7.2
- **Styling:** Tailwind CSS 3.4.16 (`darkMode: "class"`), Framer Motion 12.33.0, Recharts 2.15.0
- **Linter & Formatter:** Biome 1.9.4 (`bun run lint`)
- **Backend Service:** FastAPI on Python 3.11.9 (`http://127.0.0.1:8000`), PostgreSQL on `127.0.0.1:55432`

### Baseline Verification Results
- **TypeScript (`bunx tsc --noEmit`):** Clean (0 errors).
- **Next.js Production Build (`bun run build`):** Compiled successfully (23 static pages + 25 dynamic API routes in 5.6s).
- **Python Service Test Suite (`pytest python-service/tests/`):** 73 passed, 11 skipped (requiring live test db), 0 failed.
- **Dependencies Installed:**
  - `lucide-react` (icons replacing emojis)
  - `clsx`, `tailwind-merge` (class utility)
  - `sonner` (toasts)
  - `react-markdown`, `remark-gfm` (grounded research rendering)
  - `@radix-ui/react-tooltip`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-select`, `@radix-ui/react-tabs`, `@radix-ui/react-popover`, `@radix-ui/react-switch`, `@radix-ui/react-scroll-area`
  - `d3-geo`, `topojson-client` (lightweight SVG state map)

---

## 2. Navigation Architecture & Route Mapping

| Old Tab (`TabId`) | New App Route | Primary Responsibility | Notes |
|---|---|---|---|
| `overview` | `/` | Executive Dashboard: KPI cards, economic pulse, shared date range, multi-series trend grid, data freshness panel | Core MoSPI data + graceful degradation |
| `gdp` | `/indicators/gdp` | Quarterly GDP Growth & sectoral GVA breakdown, YoY table, methodology notes | MoSPI National Accounts |
| `cpi` | `/indicators/cpi` | Monthly CPI Inflation with RBI target band (4% ± 2%), official vs calculated badge | MoSPI Price Statistics (Base 2024) |
| `wpi` | `/indicators/wpi` | Monthly WPI Index and inflation across major groups (Primary, Fuel, Mfg) | Office of Economic Adviser |
| `iip` | `/indicators/iip` | Monthly Industrial Production with sector breakdown and radar chart | MoSPI Industrial Statistics (Base 2011-12) |
| `analysis` | `/analysis` | Economic Trend Analysis + Decision Support `trends` section | Growth, volatility, correlation & co-movement |
| `forecasts` | `/forecasting` | Statistical & ML Forecasting + Decision Support `predictive` section | Horizon, model comparison, historical vs forecast |
| `anomalies` | `/anomalies` | Statistical Anomaly Detection: Z-Score, Rolling, Isolation Forest, Seasonal | Severity counts, timeline scatter, detail drawer |
| `decisions` (`states`) | `/states` | State Intelligence: Official India boundary SVG map (GJ, KA, MH, TN, UP), ranking, comparison | Real official GSDP coverage only; neutral style for others |
| `decisions` (`simulator`) | `/simulator` | Impact Simulator & Scenario Builder: Parameter sliders, baseline vs scenario, sensitivity | Save/delete/compare scenarios, confirm dialogs |
| `decisions` (`risks`/`sectors`) | `/risk` | Sector & Macroeconomic Risk Intelligence: Severity badges, vulnerability matrices | Resilient / Moderate / Vulnerable ratings |
| `decisions` (`insights`/`overview`)| `/insights` | AI Decision Insights: Cross-indicator synthesis, policy recommendations, executive briefings | Deterministic & grounded insights |
| `research` | `/research` | AI Research Assistant: History sidebar, grounded evidence chat, citations drawer | Accepts `?q=` pre-fill; grounded mode |
| *(new)* | `/settings` | Client-Side Preferences: Theme, refresh interval, density, sidebar state, reduced motion | Stored in `localStorage`; no backend needed |

---

## 3. Design System & Tokens

### Color Tokens (`globals.css` + `tailwind.config.ts`)
- **Theme:** Institutional, calm, data-first (Bloomberg / Linear / Stripe aesthetic). Zero glow, zero glassmorphism, zero decorative gradients.
- **Surfaces:**
  - Dark: `bg` (`#0B0F17`), `surface-1` (`#111622`), `surface-2` (`#182030`), `surface-3` (`#202B40`), `border` (`rgba(255,255,255,0.08)`), `border-strong` (`rgba(255,255,255,0.16)`).
  - Light: `bg` (`#F8FAFC`), `surface-1` (`#FFFFFF`), `surface-2` (`#F1F5F9`), `surface-3` (`#E2E8F0`), `border` (`#E2E8F0`), `border-strong` (`#CBD5E1`).
- **Brand Saffron:** `#E67E22` / `#FF9933` used strictly for logo, primary buttons, and focus rings. Never used as an anomaly/warning signal.
- **Semantic Polarity:**
  - Positive: `#10B981` (Emerald green).
  - Negative: `#EF4444` (Ruby red).
  - Warning/Anomaly: `#F59E0B` (Amber).
  - Info/Neutral: `#0EA5E9` (Sky blue) / `#64748B` (Slate).
  - Forecast: `#8B5CF6` (Violet).
- **Polarity Matrix:**
  - `gdpGrowth`: higher is better (positive).
  - `cpiInflation`: evaluated against RBI 4% ± 2% target band. Inside band (2%–6%) is normal/neutral; >6% is negative/warning; <2% is deflationary risk.
  - `wpiInflation`: lower is better / stable is neutral.
  - `iipGrowth`: higher is better (positive).
- **Typography:**
  - Geist for body & UI headings.
  - Geist Mono with `tabular-nums` for all numeric values, percentages, dates, and tables.
- **Theme Flashing Prevention:**
  - Blocking script injected in `<head>` in `src/app/layout.tsx` to read `localStorage.getItem('theme')` before first paint.

---

## 4. File-by-File Implementation Plan

### Phase 1: Tokens, Utilities & Base Components
1. `src/app/globals.css`: Replace `.glass-card` and `.mesh-gradient` with institutional surface, border, and text tokens.
2. `tailwind.config.ts`: Map CSS variable tokens (`surface-1`, `surface-2`, `surface-3`, `brand`, `positive`, `negative`, `warning`, `forecast`, etc.).
3. `src/lib/chart-theme.ts`: Centralized chart color tokens, Recharts theme helpers, categorical and sequential color ramps.
4. `src/components/theme-provider.tsx`: Cleaned provider synchronizing with head blocking script.
5. `src/components/providers/settings-provider.tsx`: Density (comfortable/compact), reduced motion, refresh interval settings.
6. `src/components/providers/indicator-data-provider.tsx`: Single global data fetcher/cache for MoSPI indicators with local storage snapshot and auto-refresh intervals.
7. `src/components/ui/*`:
   - `button.tsx`, `input.tsx`, `select.tsx`, `badge.tsx`, `dialog.tsx`, `tooltip.tsx`, `dropdown-menu.tsx`, `popover.tsx`, `tabs.tsx`, `switch.tsx`, `scroll-area.tsx`, `skeleton.tsx`.
8. `src/components/data/*`:
   - `kpi-card.tsx`: Polarity-aware KPI display with trend arrow, period, sparkline, and source badge.
   - `chart-card.tsx`: Standardized card with title, controls, status pill, legend, and accessibility toggle.
   - `data-table.tsx`: Sortable, accessible table with sticky header and tabular numbers.
   - `status-pill.tsx`: `LIVE`, `STALE`, `UPDATING`, `OFFLINE` indicators with fetch-time tooltip.
   - `source-badge.tsx`: Official / Calculated / Model / State badges.
   - `empty-state.tsx` & `error-state.tsx`: 503 service unavailable and empty observation states.

### Phase 2: App Shell & Routing Structure
1. `src/components/layout/sidebar.tsx`: Collapsible navigation with persisted state, Lucide icons, tooltips, and mobile drawer.
2. `src/components/layout/top-bar.tsx`: Breadcrumbs, status pill, refresh controls, Python health dot, research shortcut, theme toggle.
3. `src/components/layout/app-shell.tsx`: Shared wrapper organizing sidebar, top bar, and main content area.
4. `src/app/(app)/layout.tsx`: Root shell layout with `IndicatorDataProvider` and `SettingsProvider`.
5. `src/app/(app)/page.tsx`: Redesigned Executive Dashboard.
6. `src/app/(app)/indicators/[indicator]/page.tsx`: Dedicated indicator pages (`gdp`, `cpi`, `wpi`, `iip`).
7. `src/app/(app)/analysis/page.tsx`: Trend analysis & co-movement.
8. `src/app/(app)/forecasting/page.tsx`: Forecasting suite.
9. `src/app/(app)/anomalies/page.tsx`: Anomaly detection timeline & drawer.
10. `src/app/(app)/states/page.tsx`: State economic intelligence.
11. `src/app/(app)/simulator/page.tsx`: Macroeconomic scenario simulator.
12. `src/app/(app)/risk/page.tsx`: Sectoral risk assessment.
13. `src/app/(app)/insights/page.tsx`: Decision support insights.
14. `src/app/(app)/research/page.tsx`: Research assistant interface.
15. `src/app/(app)/settings/page.tsx`: Client preferences interface.

### Phase 3: Split of `decision-support-dashboard.tsx`
Break down the 2,560-line monolithic component into modular files under `src/components/decision-support/`:
- `overview-tab.tsx`
- `trends-tab.tsx`
- `risks-tab.tsx`
- `predictive-tab.tsx`
- `sectors-tab.tsx`
- `states-tab.tsx` (with official India TopoJSON boundary rendering for GJ, KA, MH, TN, UP)
- `insights-tab.tsx`
- `simulator-tab.tsx`
- `types.ts` & `index.ts`

### Phase 4: State Map & India TopoJSON
- Render verified Survey of India boundaries using `d3-geo` / SVG.
- GJ, KA, MH, TN, UP highlighted with sequential color ramp.
- Other states styled in subtle neutral unselected color with informative legend.

### Phase 5: Research Assistant Interface
- Clean chat layout with history sidebar, sticky composer (auto-resizing), and prompt chips.
- Markdown rendering via `react-markdown` + `remark-gfm` with syntax-highlighted code and copy button.
- Slide-over citations drawer displaying source title, observation period, and excerpt.
- Prefill query support from URL (`/research?q=...`).

### Phase 6: Accessibility, Responsive Polish & Verification
- Mobile bottom navigation bar and responsive drawers.
- Skip-to-content landmark and visible focus rings.
- End-to-end testing with `bun run build`, `bunx tsc --noEmit`, `bun run lint`, and `pytest`.
