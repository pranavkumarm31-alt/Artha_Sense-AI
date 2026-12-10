# Section 6: Database Analysis — ArthaSense AI

The persistent data storage layer of ArthaSense AI is built on **PostgreSQL 18**. This section details the complete relational schema, table structures, column definitions, keys, constraints, indexing strategies, migration mechanics, and an accurate Entity-Relationship (ER) diagram based strictly on the implemented database migrations.

---

## 6.1 Architecture Note: psycopg3 vs. SQLAlchemy

A critical finding of this codebase audit is that **ArthaSense AI does NOT use SQLAlchemy or any other Python Object-Relational Mapper (ORM)**. 

### Why Native psycopg3 Was Chosen Over SQLAlchemy:
1. **Zero ORM Serialization Overhead:** High-throughput time-series calculations and sliding-window anomaly evaluations require rapid extraction of numeric arrays. psycopg3's native C-extension (`psycopg[binary]`) maps database tuples directly to Python dictionaries (`row_factory=dict_row`) or NumPy arrays with minimal memory overhead.
2. **First-Class PostgreSQL JSONB Integration:** Key tables (`economic_observations`, `research_document_chunks`, `economic_scenarios`) store semi-structured metadata, model parameters, and vector embeddings in native `JSONB` columns. psycopg3 handles Python `dict` and `list` serialization to PostgreSQL `JSONB` natively via `psycopg.types.json.Jsonb`.
3. **Explicit Connection & Transaction Boundaries:** Crucial operations (such as migration execution, bulk observation upserts, and multi-table scenario commits) require deterministic transaction blocks (`with connection.transaction():`). psycopg3 provides explicit, transparent transaction control without the hidden state or session complexities of SQLAlchemy's Unit-of-Work pattern.
4. **Schema Migrations via Versioned SQL Scripts:** Database schema evolution is handled through a custom, deterministic migration engine (`python-service/app/migrate.py`) that reads raw SQL migration files, rather than relying on Alembic auto-generation.

---

## 6.2 Database Migration History

Migrations are located in `python-service/app/migrations/` and tracked in the `schema_migrations` table:

| Migration File | Migration Name | Primary Changes / Added Entities |
|---|---|---|
| `001_initial_schema.sql` | Initial Schema | `data_sources`, `economic_indicators`, `economic_observations`, `data_ingestion_logs`, `model_registry`, `model_training_runs`, `forecast_metrics`, `forecasts` |
| `002_forecast_integrity.sql` | Forecast Integrity | Added `model_name` column to `forecasts`, check constraints on bounds (`lower_bound <= upper_bound`), unique constraint `(indicator_id, model_name, observation_period)` |
| `003_analysis_results.sql` | Analysis Results | `trend_analysis_results`, `growth_series`, `volatility_series`, `correlation_results`, `economic_insights` |
| `004_anomaly_detection.sql` | Anomaly Detection | `anomaly_detection_runs`, `anomaly_detections` |
| `005_research_assistant.sql` | Research Assistant | `research_documents`, `research_document_chunks`, `research_conversations`, `research_messages` |
| `006_decision_support.sql` | Decision Support | `economic_scenarios`, `scenario_comparisons` |
| `007_state_economic_data.sql` | State Economic Data | `state_economic_observations`, `state_forecasts` |
| `008_state_observation_refinements.sql` | State Taxonomy | Added `observation_type` to `state_economic_observations` and `interval_type` to `state_forecasts` |

---

## 6.3 Detailed Schema & Table Definitions

### 1. `data_sources`
Tracks upstream government and official statistical authorities.
- **Columns:**
  - `id` (BIGSERIAL, PRIMARY KEY)
  - `source_key` (TEXT, UNIQUE, NOT NULL): Unique identifier (e.g., `'nas'`, `'cpi'`, `'wpi'`, `'iip'`).
  - `name` (TEXT, NOT NULL): Official authority name (e.g., `'Ministry of Statistics and Programme Implementation'`).
  - `url` (TEXT, NOT NULL): Official portal URL (`'https://mospi.gov.in/'`).
  - `dataset` (TEXT): Dataset label (`'NAS'`, `'CPI'`, `'WPI'`, `'IIP'`).
  - `metadata` (JSONB, NOT NULL, DEFAULT `'{}'`): Additional provenance attributes.
  - `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `now()`)
  - `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `now()`)

### 2. `economic_indicators`
Catalogs official economic metrics.
- **Columns:**
  - `id` (BIGSERIAL, PRIMARY KEY)
  - `metric_code` (TEXT, UNIQUE, NOT NULL): Standardized indicator code (`'gdp_real_growth'`, `'cpi_inflation'`, `'wpi_inflation'`, `'iip_growth'`).
  - `name` (TEXT, NOT NULL): Full indicator title.
  - `frequency` (TEXT, NOT NULL): CHECK constraint `frequency IN ('monthly', 'quarterly')`.
  - `unit` (TEXT, NOT NULL): Measurement unit (`'% YoY'`, `'Index'`, `'INR Crore'`).
  - `base_year` (TEXT): Base revision year (`'2011-12'`, `'2024'`).
  - `source_id` (BIGINT, NOT NULL, FOREIGN KEY $\rightarrow$ `data_sources(id)`).
  - `created_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `now()`)
  - `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `now()`)

### 3. `economic_observations`
Stores validated historical time-series observations.
- **Columns:**
  - `id` (BIGSERIAL, PRIMARY KEY)
  - `indicator_id` (BIGINT, NOT NULL, FOREIGN KEY $\rightarrow$ `economic_indicators(id)`).
  - `observation_period` (TEXT, NOT NULL): Formatted period (e.g., `'Q2 FY 2025-26'`, `'Oct 2026'`).
  - `observation_start` (DATE, NOT NULL): First calendar day of the observation period.
  - `fiscal_year` (TEXT): Indian financial year (`'2025-26'`).
  - `quarter` (TEXT): CHECK constraint `quarter IS NULL OR quarter IN ('Q1', 'Q2', 'Q3', 'Q4')`.
  - `month` (SMALLINT): CHECK constraint `month IS NULL OR month BETWEEN 1 AND 12`.
  - `value` (NUMERIC, NOT NULL): The actual numerical measurement.
  - `value_type` (TEXT, NOT NULL): CHECK constraint `value_type IN ('official', 'calculated', 'forecast', 'scenario')`.
  - `unit` (TEXT, NOT NULL): Measurement unit.
  - `base_year` (TEXT): Base series year.
  - `source_id` (BIGINT, NOT NULL, FOREIGN KEY $\rightarrow$ `data_sources(id)`).
  - `source_status` (TEXT, NOT NULL): CHECK constraint `source_status IN ('LIVE', 'STALE')`.
  - `last_fetched_at` (TIMESTAMPTZ, NOT NULL): Exact timestamp when upstream MoSPI API was queried.
  - `publication_date` (DATE): Official government publication date.
  - `source_metadata` (JSONB, NOT NULL, DEFAULT `'{}'`).
  - `ingested_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `now()`)
  - `updated_at` (TIMESTAMPTZ, NOT NULL, DEFAULT `now()`)
- **Constraints & Indexes:**
  - UNIQUE: `(indicator_id, observation_period)` $\rightarrow$ guarantees idempotent upserts.
  - INDEX: `idx_economic_observations_period (indicator_id, observation_start DESC)`
  - INDEX: `idx_economic_observations_fiscal_year (fiscal_year, quarter)`
  - INDEX: `idx_economic_observations_source (source_id, last_fetched_at DESC)`

### 4. `data_ingestion_logs`
Audit log recording every data ingestion run.
- **Columns:** `id` (BIGSERIAL, PK), `source_id` (BIGINT, FK $\rightarrow$ `data_sources(id)`), `started_at` (TIMESTAMPTZ), `completed_at` (TIMESTAMPTZ), `status` (CHECK `status IN ('running', 'success', 'partial', 'failed')`), `observations_read` (INT $\ge 0$), `observations_upserted` (INT $\ge 0$), `error` (TEXT), `details` (JSONB).
- **Index:** `idx_ingestion_logs_source_time (source_id, started_at DESC)`.

### 5. `model_registry`
Registers forecasting algorithms and versions.
- **Columns:** `id` (BIGSERIAL, PK), `model_key` (TEXT, UNIQUE), `model_name` (TEXT), `version` (TEXT), `algorithm` (TEXT), `parameters` (JSONB), `artifact_path` (TEXT), `status` (CHECK `status IN ('candidate', 'active', 'retired', 'failed')`), `created_at`, `updated_at`.

### 6. `model_training_runs`
Records chronological walk-forward training runs.
- **Columns:** `id` (BIGSERIAL, PK), `model_id` (BIGINT, FK $\rightarrow$ `model_registry(id)`), `indicator_id` (BIGINT, FK $\rightarrow$ `economic_indicators(id)`), `started_at`, `completed_at`, `status` (CHECK `status IN ('running', 'success', 'insufficient_data', 'failed')`), `observations_used` (INT), `training_period_start` (DATE), `training_period_end` (DATE), `validation_method` (TEXT), `warnings` (JSONB), `error` (TEXT).
- **Index:** `idx_training_runs_indicator_time (indicator_id, started_at DESC)`.

### 7. `forecast_metrics`
Persists out-of-sample backtest evaluation scores.
- **Columns:** `id` (BIGSERIAL, PK), `training_run_id` (BIGINT, FK $\rightarrow$ `model_training_runs(id)`), `model_id` (BIGINT, FK $\rightarrow$ `model_registry(id)`), `indicator_id` (BIGINT, FK $\rightarrow$ `economic_indicators(id)`), `metric_name` (TEXT - `'mae'`, `'rmse'`, `'smape'`, `'directional_accuracy'`), `metric_value` (NUMERIC), `test_period_start` (DATE), `test_period_end` (DATE), `test_observations` (INT), `baseline_model` (TEXT), `baseline_value` (NUMERIC), `created_at`.
- **Constraints & Indexes:** UNIQUE `(training_run_id, metric_name)`. INDEX `idx_forecast_metrics_indicator (indicator_id, created_at DESC)`.

### 8. `forecasts`
Stores forward-looking projected indicator values.
- **Columns:** `id` (BIGSERIAL, PK), `training_run_id` (BIGINT, FK $\rightarrow$ `model_training_runs(id)`), `model_id` (BIGINT, FK $\rightarrow$ `model_registry(id)`), `model_name` (TEXT), `indicator_id` (BIGINT, FK $\rightarrow$ `economic_indicators(id)`), `observation_period` (TEXT), `observation_start` (DATE), `horizon` (INT CHECK $\ge 1$), `forecast_value` (NUMERIC), `lower_bound` (NUMERIC), `upper_bound` (NUMERIC), `confidence_level` (NUMERIC DEFAULT 0.80), `created_at`.
- **Constraints & Indexes:** 
  - CHECK: `lower_bound IS NULL OR upper_bound IS NULL OR lower_bound <= upper_bound`.
  - UNIQUE: `(indicator_id, model_name, observation_period)`.
  - INDEX: `idx_forecasts_lookup (indicator_id, observation_start, horizon)`.

### 9. `anomaly_detection_runs` & `anomaly_detections`
Persists statistical and ML anomaly records.
- **`anomaly_detection_runs`:** `id` (BIGSERIAL, PK), `indicator_id` (BIGINT, FK), `detection_method` (CHECK `IN ('zscore', 'rolling', 'isolation_forest', 'seasonal_residual')`), `threshold` (NUMERIC), `parameters` (JSONB), `observations_analyzed` (INT), `anomalies_detected` (INT), `started_at`, `completed_at`, `status`.
- **`anomaly_detections`:** `id` (BIGSERIAL, PK), `run_id` (BIGINT, FK), `indicator_id` (BIGINT, FK), `observation_id` (BIGINT, FK $\rightarrow$ `economic_observations(id)`), `observation_period` (TEXT), `observation_start` (DATE), `actual_value` (NUMERIC), `expected_value` (NUMERIC), `expected_lower` (NUMERIC), `expected_upper` (NUMERIC), `absolute_deviation` (NUMERIC), `percentage_deviation` (NUMERIC), `anomaly_score` (NUMERIC), `severity` (CHECK `IN ('low', 'medium', 'high')`), `detection_method` (TEXT), `model_version` (TEXT), `explanation` (TEXT), `created_at`.
- **Constraints & Indexes:** UNIQUE `(run_id, observation_id)`. INDEX `idx_anomalies_indicator_time (indicator_id, observation_start DESC)`.

### 10. `research_documents`, `chunks`, `conversations`, `messages`
Underpins the grounded RAG research assistant.
- **`research_documents`:** `id` (UUID, PK), `title` (TEXT), `source_name` (TEXT), `source_url` (TEXT CHECK `url ~* '^https://[a-zA-Z0-9.-]+\\.(gov\\.in\\|nic\\.in\\|rbi\\.org\\.in)(/.*)?$'`), `version` (TEXT), `publication_date` (DATE), `content_sha256` (TEXT, 64-char hex), `file_bytes` (INT), `total_chunks` (INT), `metadata` (JSONB), `created_at`. UNIQUE `(content_sha256, version)`.
- **`research_document_chunks`:** `id` (BIGSERIAL, PK), `document_id` (UUID, FK $\rightarrow$ `research_documents(id)` ON DELETE CASCADE), `chunk_index` (INT), `content` (TEXT), `embedding` (JSONB), `metadata` (JSONB). UNIQUE `(document_id, chunk_index)`.
- **`research_conversations`:** `id` (UUID, PK), `owner_id` (UUID, NOT NULL), `title` (TEXT), `created_at`, `updated_at`. INDEX `idx_research_conversations_owner (owner_id, updated_at DESC)`.
- **`research_messages`:** `id` (BIGSERIAL, PK), `conversation_id` (UUID, FK $\rightarrow$ `research_conversations(id)` ON DELETE CASCADE), `role` (CHECK `IN ('user', 'assistant')`), `content` (TEXT), `citations` (JSONB DEFAULT `'[]'`), `created_at`.

### 11. `economic_scenarios` & `scenario_comparisons`
Stores policy stress-testing scenarios.
- **`economic_scenarios`:** `id` (UUID, PK), `owner_id` (UUID), `name` (TEXT), `scenario_type` (CHECK `IN ('optimistic', 'baseline', 'pessimistic', 'custom')`), `assumptions` (JSONB), `results` (JSONB), `description` (TEXT), `created_at`, `updated_at`.
- **`scenario_comparisons`:** `id` (UUID, PK), `owner_id` (UUID), `name` (TEXT), `scenario_ids` (UUID[]), `comparison_results` (JSONB), `created_at`.

### 12. `state_economic_observations` & `state_forecasts`
Stores disaggregated state-level economic intelligence.
- **`state_economic_observations`:** `id` (BIGSERIAL, PK), `state_code` (TEXT - `'MH'`, `'GJ'`, `'KA'`, `'TN'`, `'UP'`), `state_name` (TEXT), `financial_year` (TEXT), `year_start_date` (DATE), `gsdp_constant_crore` (NUMERIC), `gsdp_current_crore` (NUMERIC), `gsdp_growth_rate` (NUMERIC), `base_year` (TEXT DEFAULT `'2011-12'`), `observation_type` (TEXT DEFAULT `'official_actual'`), `source_name`, `source_url`, `publication_date`, `created_at`. UNIQUE `(state_code, financial_year)`.
- **`state_forecasts`:** `id` (BIGSERIAL, PK), `state_code` (TEXT), `indicator_code` (TEXT), `model_name` (TEXT), `forecast_financial_year` (TEXT), `forecast_value` (NUMERIC), `lower_bound` (NUMERIC), `upper_bound` (NUMERIC), `confidence_level` (NUMERIC DEFAULT 0.95), `interval_type` (TEXT DEFAULT `'confidence_interval'`), `training_observations` (INT), `mape` (NUMERIC), `rmse` (NUMERIC). UNIQUE `(state_code, indicator_code, model_name, forecast_financial_year)`.

---

## 6.4 Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    data_sources ||--o{ economic_indicators : provides
    data_sources ||--o{ economic_observations : sources
    data_sources ||--o{ data_ingestion_logs : tracks

    economic_indicators ||--o{ economic_observations : contains
    economic_indicators ||--o{ model_training_runs : trains
    economic_indicators ||--o{ forecast_metrics : evaluates
    economic_indicators ||--o{ forecasts : projects
    economic_indicators ||--o{ anomaly_detection_runs : evaluates
    economic_indicators ||--o{ anomaly_detections : flags

    model_registry ||--o{ model_training_runs : registers
    model_registry ||--o{ forecast_metrics : scores
    model_registry ||--o{ forecasts : generates

    model_training_runs ||--o{ forecast_metrics : produces
    model_training_runs ||--o{ forecasts : generates

    economic_observations ||--o{ anomaly_detections : targets
    anomaly_detection_runs ||--o{ anomaly_detections : groups

    research_documents ||--o{ research_document_chunks : chunks
    research_conversations ||--o{ research_messages : logs

    data_sources {
        bigserial id PK
        text source_key UK
        text name
        text url
        text dataset
        jsonb metadata
    }

    economic_indicators {
        bigserial id PK
        text metric_code UK
        text name
        text frequency
        text unit
        text base_year
        bigint source_id FK
    }

    economic_observations {
        bigserial id PK
        bigint indicator_id FK
        text observation_period
        date observation_start
        text fiscal_year
        numeric value
        text value_type
        bigint source_id FK
        text source_status
        timestamptz last_fetched_at
    }

    model_registry {
        bigserial id PK
        text model_key UK
        text model_name
        text algorithm
        jsonb parameters
        text status
    }

    model_training_runs {
        bigserial id PK
        bigint model_id FK
        bigint indicator_id FK
        text status
        int observations_used
        text validation_method
    }

    forecast_metrics {
        bigserial id PK
        bigint training_run_id FK
        bigint model_id FK
        bigint indicator_id FK
        text metric_name
        numeric metric_value
    }

    forecasts {
        bigserial id PK
        bigint training_run_id FK
        bigint model_id FK
        bigint indicator_id FK
        text model_name
        text observation_period
        int horizon
        numeric forecast_value
        numeric lower_bound
        numeric upper_bound
    }

    research_documents {
        uuid id PK
        text title
        text source_name
        text source_url
        text version
        text content_sha256 UK
    }

    research_document_chunks {
        bigserial id PK
        uuid document_id FK
        int chunk_index
        text content
        jsonb embedding
    }

    research_conversations {
        uuid id PK
        uuid owner_id
        text title
    }

    research_messages {
        bigserial id PK
        uuid conversation_id FK
        text role
        text content
        jsonb citations
    }

    economic_scenarios {
        uuid id PK
        uuid owner_id
        text name
        text scenario_type
        jsonb assumptions
        jsonb results
    }

    state_economic_observations {
        bigserial id PK
        text state_code
        text financial_year
        numeric gsdp_constant_crore
        numeric gsdp_current_crore
        numeric gsdp_growth_rate
        text observation_type
    }

    state_forecasts {
        bigserial id PK
        text state_code
        text indicator_code
        text model_name
        text forecast_financial_year
        numeric forecast_value
        numeric lower_bound
        numeric upper_bound
    }
```
