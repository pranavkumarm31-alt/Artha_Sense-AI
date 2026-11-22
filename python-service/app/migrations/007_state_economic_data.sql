CREATE TABLE IF NOT EXISTS state_economic_observations (
    id BIGSERIAL PRIMARY KEY,
    state_code TEXT NOT NULL,
    state_name TEXT NOT NULL,
    financial_year TEXT NOT NULL,
    year_start_date DATE NOT NULL,
    gsdp_constant_crore NUMERIC NOT NULL,
    gsdp_current_crore NUMERIC NOT NULL,
    gsdp_growth_rate NUMERIC NOT NULL,
    base_year TEXT NOT NULL DEFAULT '2011-12',
    currency_unit TEXT NOT NULL DEFAULT 'INR Crore',
    source_name TEXT NOT NULL DEFAULT 'Ministry of Statistics and Programme Implementation (MoSPI) / RBI Handbook of Statistics on Indian States',
    source_url TEXT NOT NULL DEFAULT 'https://rbi.org.in/',
    publication_date DATE NOT NULL DEFAULT '2024-03-31',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (state_code, financial_year)
);

CREATE INDEX IF NOT EXISTS idx_state_observations_code_year
    ON state_economic_observations (state_code, financial_year DESC);

CREATE INDEX IF NOT EXISTS idx_state_observations_year
    ON state_economic_observations (financial_year);

CREATE TABLE IF NOT EXISTS state_forecasts (
    id BIGSERIAL PRIMARY KEY,
    state_code TEXT NOT NULL,
    indicator_code TEXT NOT NULL,
    model_name TEXT NOT NULL,
    forecast_financial_year TEXT NOT NULL,
    forecast_value NUMERIC NOT NULL,
    lower_bound NUMERIC,
    upper_bound NUMERIC,
    confidence_level NUMERIC DEFAULT 0.95,
    training_observations INTEGER NOT NULL,
    mape NUMERIC,
    rmse NUMERIC,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (state_code, indicator_code, model_name, forecast_financial_year)
);

CREATE INDEX IF NOT EXISTS idx_state_forecasts_lookup
    ON state_forecasts (state_code, indicator_code, forecast_financial_year);
